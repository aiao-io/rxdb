import { execFile } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { chromium, expect } from 'playwright/test';
import { startDesktopServer } from '../../apps/e2e/src/desktop-server.mjs';
import { createHelpers } from '../../apps/e2e/src/harness/helpers.mjs';
import { operatorGateway } from '../operator.mjs';
import { sampleGatewayClock } from '../test-support/clock-calibration.mjs';
import { forkGateway } from '../test-support/fork-gateway.mjs';
import { loopbackCertificate } from '../test-support/loopback-certificate.mjs';

const run = promisify(execFile);

async function restartableGateway(t, origin, root, tls) {
  const cwd = await mkdtemp(join(tmpdir(), 'adesk-overlay-restart-'));
  t.after(() => rm(cwd, { recursive: true, force: true }));
  const options = { cwd, overlayRoot: root, tls };
  const first = await forkGateway(t, origin, options);
  const port = Number(new URL(first.url).port);
  return {
    url: first.url,
    pid: first.pid,
    issue: () => first.code,
    stop: first.kill,
    restart: () => forkGateway(t, origin, { ...options, tls: { ...tls, port } })
  };
}

async function seedWorktree(root, git, branch) {
  await git('init', '-b', branch);
  await git('remote', 'add', 'origin', 'git@github.com:Example/Notebook.git');
  await writeFile(join(root, 'edit.txt'), 'original');
  await writeFile(join(root, 'delete.txt'), 'original');
  await git('add', '.');
  await git(
    '-c',
    'user.name=Fixture',
    '-c',
    'user.email=test@example.invalid',
    '-c',
    'commit.gpgsign=false',
    'commit',
    '--allow-empty',
    '-m',
    'base'
  );
}

export async function pairedOverlay(
  t,
  {
    restartable = false,
    seedRepository = true,
    seedLocal = true,
    browserArgs = [],
    taskBranch = 'main',
    taskModel,
    taskPairingCode,
    taskTls = false
  } = {}
) {
  const root = await mkdtemp(join(tmpdir(), 'adesk-overlay-match-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const git = (...args) => run('git', args, { cwd: root });
  if (seedRepository) await seedWorktree(root, git, taskBranch);
  const certificate = (restartable || taskTls) && (await loopbackCertificate(t));
  const desktop = await startDesktopServer({ tls: restartable ? certificate.server : undefined });
  t.after(() => desktop.close());
  const desktopOrigin = taskTls ? 'https://desktop.aiao.io' : desktop.origin;
  const gateway =
    restartable ?
      await restartableGateway(t, desktop.origin, root, certificate.tls)
    : await operatorGateway(
        desktopOrigin,
        'fixture-not-a-credential',
        taskModel ?
          { codingRoot: root, baseUrl: taskModel, pairingCode: taskPairingCode, tls: certificate?.tls }
        : { overlayRoot: root }
      );
  if (!restartable) t.after(() => gateway.close());
  const args = ['--disable-gpu', ...browserArgs];
  if (certificate) args.push(`--ignore-certificate-errors-spki-list=${certificate.publicKeyHash}`);
  if (taskTls) args.push('--disable-features=LocalNetworkAccessChecks');
  const browser = await chromium.launch({ args });
  t.after(() => browser.close());
  const page = await browser.newPage({ locale: 'en-US', serviceWorkers: 'block' });
  const external = [];
  await page.route('**/*', async route => {
    const { origin, hostname, pathname, search } = new URL(route.request().url());
    if (taskTls && origin === desktopOrigin) {
      const response = await route.fetch({ url: `${desktop.origin}${pathname}${search}` });
      return route.fulfill({ response });
    }
    if ([desktop.origin, gateway.url].includes(origin)) return route.continue();
    if (hostname === 'github.com' || hostname.endsWith('.github.com')) external.push(origin);
    return route.abort();
  });
  const { launch, win, openTerminal, runInShell, xtermText } = createHelpers(page);
  await page.goto(desktopOrigin + '/?boot=0');
  await win('finder').waitFor();
  if (seedLocal) {
    await launch('GitHub Desktop');
    const app = win('github');
    await app.locator('[data-github-repository-menu]').click();
    const menu = app.locator('[data-github-repository-menu-popup]');
    await menu.getByRole('button', { name: 'Add', exact: true }).click();
    await menu.getByRole('menuitem', { name: 'Create New Repository…' }).click();
    await app.locator('[data-github-new-repository]').fill('Overlay Local');
    await app.locator('[data-github-create]').click();
    await expect(app.locator('[data-github-repository-name]')).toHaveText('Overlay Local');
    await expect(app.locator('[data-github-sync-action]')).toBeEnabled();
    await page.getByRole('menuitem', { name: 'Repository', exact: true }).click();
    await page.getByRole('menuitem', { name: 'Repository Settings…', exact: true }).click();
    const origin = app.getByRole('textbox', { name: 'Primary Remote Repository (origin) URL' });
    await origin.fill('https://github.com/example/notebook.git');
    await origin.press('Enter');
    await expect(origin).toHaveCount(0);
  }
  await launch('Settings');
  await win('settings').locator('[data-sec="remote-targets"]').click();
  const pane = win('settings').getByRole('region', { name: 'Remote targets' });
  await pane.getByRole('button', { name: 'Add target', exact: true }).click();
  await pane.getByLabel('Target name').fill('Fixture');
  await pane.getByLabel('Operating system').fill('Linux');
  await pane.getByLabel('Gateway address').fill(gateway.url);
  await pane.getByRole('checkbox', { name: 'Coding', exact: true }).check();
  if (!taskModel) await pane.locator('input[value="overlay"]').check();
  await pane.getByLabel('I authorize this target and the selected capabilities').check();
  await pane.getByRole('button', { name: 'Register target' }).click();
  const row = pane.locator('[data-target-id]');
  const targetId = await row.getAttribute('data-target-id');
  const code = gateway.issue();
  if (taskPairingCode) expect(code).toBe(taskPairingCode);
  await row.getByRole('button', { name: 'Pair…', exact: true }).click();
  await row.getByLabel('Pairing code').fill(code);
  const exchange = page.waitForResponse(
    response => response.url() === `${gateway.url}/pair` && response.request().method() === 'POST'
  );
  await row.getByRole('button', { name: 'Connect', exact: true }).click();
  await expect(row).toContainText('Connected');
  const paired = await exchange;
  const sampleClock = async () => {
    const { token } = await paired.json();
    return sampleGatewayClock(page, gateway.url, token);
  };
  await launch('cladue');
  const coding = win('coding');
  const workspace = coding.getByRole('button', { name: 'Workspace', exact: true });
  await workspace.waitFor();
  if ((await workspace.getAttribute('aria-expanded')) === 'false') await workspace.click();
  const inspect = coding.getByRole('button', { name: 'Check repository pairing' });
  if (!taskModel) await inspect.click();
  if (seedRepository && seedLocal && taskBranch === 'main')
    await expect(
      coding.getByRole('complementary', { name: 'Workspace', exact: true }).getByRole('listitem')
    ).toContainText('Overlay Local');
  return {
    root,
    git,
    gateway,
    page,
    external,
    launch,
    win,
    openTerminal,
    runInShell,
    xtermText,
    targetId,
    coding,
    inspect,
    sampleClock
  };
}
