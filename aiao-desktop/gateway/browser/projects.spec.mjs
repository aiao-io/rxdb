import { execFileSync } from 'node:child_process';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { chromium, expect } from 'playwright/test';
import { startDesktopServer } from '../../apps/e2e/src/desktop-server.mjs';
import { createHelpers } from '../../apps/e2e/src/harness/helpers.mjs';
import { operatorGateway } from '../operator.mjs';
import { modelFixture, textReply, toolReply } from '../test-support/model-fixture.mjs';

async function project(root, name) {
  const path = join(root, name);
  await mkdir(path, { recursive: true });
  const git = (...args) => execFileSync('git', ['-C', path, ...args], { stdio: 'pipe' });
  git('init', '-qb', 'main');
  await writeFile(join(path, 'file.txt'), name);
  git('add', 'file.txt');
  git('-c', 'user.name=fixture', '-c', 'user.email=fixture@example.com', 'commit', '-qm', 'fixture');
}

test('Code 新会话在输入区选文件夹，按文件夹保留草稿与历史并支持刷新找回', { timeout: 60_000 }, async t => {
  await using resources = new AsyncDisposableStack();
  const projectsRoot = await mkdtemp(join(tmpdir(), 'adesk-projects-browser-'));
  resources.defer(() => rm(projectsRoot, { recursive: true, force: true }));
  await project(projectsRoot, 'alpha');
  execFileSync('git', [
    '-C',
    join(projectsRoot, 'alpha'),
    'remote',
    'add',
    'origin',
    'https://github.com/example/alpha'
  ]);
  await project(projectsRoot, 'team/beta');
  const desktop = await startDesktopServer();
  resources.defer(() => desktop.close());
  const model = 'deepseek-v4-pro';
  const prompt = '这个项目有什么文件';
  const fixture = await modelFixture(
    t,
    (body, res) => {
      const listed = body.messages.flatMap(message => message.content).some(block => block.type === 'tool_result');
      if (!listed) return toolReply(body, res, 'mcp__workspace__list_files', {}, 'toolu_list');
      return textReply(body, res, true, false, ['## 项目文件\n\n- `file.txt` — 示例文件']);
    },
    {
      listModels: (_req, res) =>
        res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify({ data: [{ id: model }] }))
    }
  );
  const gateway = await operatorGateway(desktop.origin, fixture.env.ANTHROPIC_API_KEY, {
    baseUrl: fixture.env.ANTHROPIC_BASE_URL,
    pairingCode: 'fixture-cladue-projects',
    projectsRoot
  });
  resources.defer(() => gateway.close());
  const browser = await chromium.launch();
  resources.defer(() => browser.close());
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    locale: 'en-US',
    serviceWorkers: 'block'
  });
  await page.route('**/*', route =>
    [desktop.origin, gateway.url].includes(new URL(route.request().url()).origin) ? route.continue() : route.abort()
  );
  const { launch, win } = createHelpers(page);
  await page.goto(desktop.origin + '/?boot=0');
  await win('finder').waitFor();
  await launch('cladue');
  const app = win('coding');
  await app.getByLabel('Gateway port').fill(new URL(gateway.url).port);
  await app.getByLabel('Pairing code').fill(gateway.issue());
  await app.getByRole('button', { name: 'Connect', exact: true }).click();
  const folder = app.getByRole('button', { name: /^Working folder: /u });
  const menu = page.getByRole('menu', { name: 'Working folders', exact: true });
  async function chooseFolder(name) {
    await expect(folder).toBeEnabled();
    await folder.press('Enter');
    const choice = menu.getByRole('menuitemcheckbox', { name, exact: true });
    await expect(choice).toBeVisible();
    await choice.press('Enter');
    await expect(folder).toHaveText(name);
  }
  const message = app.getByRole('textbox', { name: 'Message' });
  await expect(app.getByRole('heading', { name: 'New session', exact: true })).toBeVisible();
  await expect(folder).toHaveText('Choose folder');
  await expect(message).toBeDisabled();
  await chooseFolder('alpha');
  await expect(message).toBeFocused();
  const workspace = app.locator('.composer-footer').getByRole('button', { name: 'Workspace', exact: true });
  const workspaceDialog = app.getByRole('dialog', { name: 'Workspace', exact: true });
  await expect(workspace).toHaveAttribute('aria-expanded', 'false');
  await expect(app.locator('.chrome').getByRole('button', { name: 'Workspace', exact: true })).toHaveCount(0);
  await message.fill('alpha draft');
  await chooseFolder('team/beta');
  await expect(message).toBeEnabled();
  await expect(message).toHaveValue('');
  await message.fill('beta draft');
  await expect(folder).toBeEnabled();
  await folder.press('Enter');
  await expect(menu.getByText('Recent folders', { exact: true })).toBeVisible();
  await menu.getByRole('menuitemcheckbox', { name: 'alpha', exact: true }).press('Enter');
  await expect(message).toHaveValue('alpha draft');

  const row = scope => scope.getByRole('button', { name: prompt, exact: true });
  await message.fill(prompt);
  await app.getByRole('button', { name: 'Send', exact: true }).click();
  const reply = app.locator('[data-reply]');
  const activity = app.locator('[data-tool]');
  await expect(activity.locator('summary')).toHaveText('Project files listed', { timeout: 20_000 });
  await expect(activity.locator('dl')).toBeHidden();
  await expect(reply.getByRole('heading', { name: '项目文件' })).toBeVisible();
  await expect(reply.getByRole('listitem').locator('code')).toHaveText('file.txt');
  const rail = app.getByRole('region', { name: 'Session details' });
  await expect(rail.getByText('main', { exact: true })).toBeVisible();
  const transcriptBox = await app.locator('.transcript').boundingBox();
  await workspace.press('Enter');
  await expect(workspaceDialog.getByRole('link', { name: 'https://github.com/example/alpha' })).toBeVisible();
  expect(await app.locator('.transcript').boundingBox()).toEqual(transcriptBox);
  await page.keyboard.press('Escape');
  await expect(workspaceDialog).toHaveCount(0);
  await expect(workspace).toBeFocused();
  await expect(rail).toBeVisible();
  await expect(message).toHaveValue('');
  await workspace.click();
  await expect(workspaceDialog).toBeVisible();
  await app.locator('.workspace-backdrop').click({ position: { x: 40, y: 64 }, timeout: 5000 });
  await expect(workspaceDialog).toHaveCount(0);
  await expect(workspace).toBeFocused();
  await expect(row(app)).toBeVisible();
  await chooseFolder('team/beta');
  await expect(row(app)).toHaveCount(0);
  await expect(message).toHaveValue('beta draft');
  await chooseFolder('alpha');
  await expect(row(app)).toBeVisible();

  const dialog = app.getByRole('dialog', { name: 'Search sessions' });
  const search = dialog.getByRole('searchbox', { name: 'Search session titles' });
  const searchButton = app.getByRole('button', { name: 'Search', exact: true });
  await searchButton.press('Enter');
  await expect(search).toBeFocused();
  await expect(dialog.getByText('Recent sessions', { exact: true })).toBeVisible();
  await expect(dialog.locator('time[datetime]').first()).toBeVisible();
  await search.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(searchButton).toBeFocused();

  await page.reload();
  await win('finder').waitFor();
  await launch('cladue');
  await expect(folder).toHaveText('alpha');
  await expect(row(app)).toBeVisible();
  await message.press('Control+k');
  await search.fill('项目有什么文件');
  await row(dialog).waitFor();
  await search.press('Enter');
  await expect(dialog).toHaveCount(0);
  const replay = app.getByRole('region', { name: 'Conversation history' });
  await expect(replay.locator('.user-message')).toHaveText(prompt);
  await expect(replay.locator('[data-history-tool] summary')).toHaveText('Project files listed');
  await expect(replay.getByRole('listitem').locator('code')).toHaveText('file.txt');
  await app.getByRole('button', { name: 'New', exact: true }).click();
  await expect(message).toBeFocused();
  await expect(message).toHaveValue('');
  await expect(row(app)).toBeVisible();
});
