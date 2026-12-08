import AxeBuilder from '@axe-core/playwright';
import { expect as playwrightExpect } from 'playwright/test';

const expect = playwrightExpect.configure({ timeout: 5_000 });

async function openEnvironmentMenu(page, coding) {
  const row = coding.locator('.endpoint .env');
  await expect(row).toBeVisible();
  await row.click();
  return page.locator('.pop[role="menu"]');
}

export const codingEnvironment = {
  name: 'coding-environment',
  description: 'cladue 侧栏环境行：点开环境列表、最下面新建环境、本地/远程选择与登记远程机器',
  keys: ['codingEnvironment.menuAndNewEnvironment', 'codingEnvironment.registerRemote'],
  async run(session) {
    const { page } = session;
    await session.openDesktop();
    await session.helpers.launch('cladue');
    const coding = session.helpers.win('coding');

    /* 环境行显示本机（This computer）与连接状态，点开是环境列表，最下面是 New environment。 */
    const row = coding.locator('.endpoint .env');
    await expect(row).toContainText('This computer');
    await expect(row.locator('.env-status')).toContainText('Disconnected');
    await expect(row).toHaveAttribute('aria-haspopup', 'menu');
    let menu = await openEnvironmentMenu(page, coding);
    await expect(menu.locator('[data-act="local"]')).toBeVisible();
    await expect(menu.locator('[data-act="local"]')).toHaveClass(/on/);
    await expect(menu.locator('[data-act="new-environment"]')).toBeVisible();

    /* New environment → 选 Use this computer：对话框关闭，留在本机配对表单。 */
    await menu.locator('[data-act="new-environment"]').click();
    const dialog = coding.locator('[role="dialog"][aria-label="New environment"]');
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText('Use this computer');
    await expect(dialog).toContainText('Register a remote machine');
    await dialog.getByRole('button', { name: 'Use this computer' }).click();
    await expect(dialog).toHaveCount(0);

    /* New environment → 登记远程机器：登记后新目标出现在配对目标选项与环境列表里。 */
    menu = await openEnvironmentMenu(page, coding);
    await menu.locator('[data-act="new-environment"]').click();
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: 'Register a remote machine' }).click();
    const form = dialog.locator('form');
    await expect(form).toBeVisible();
    await form.locator('input[name="name"]').fill('E2E Box');
    await form.locator('input[name="system"]').fill('macOS');
    await form.locator('input[name="address"]').fill('https://e2e-box.example');
    await form.locator('input[name="cap"][value="coding"]').check();
    await form.locator('input[name="authorized"]').check();
    await form.getByRole('button', { name: 'Register target' }).click();
    await expect(dialog).toHaveCount(0);
    menu = await openEnvironmentMenu(page, coding);
    const registered = menu.getByRole('menuitemcheckbox', { name: 'E2E Box' });
    await expect(registered).toBeVisible();
    await registered.click();
    const target = coding.getByRole('combobox', { name: 'Target', exact: true });
    await expect(target).toContainText('E2E Box');

    await target.click();
    const options = page.getByRole('listbox');
    await expect(options).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(options).toBeHidden();
    await row.click();
    await expect(registered).toBeVisible();

    return {
      codingEnvironment: {
        menuAndNewEnvironment: true,
        registerRemote: true
      }
    };
  }
};

export async function checkCodingModelsAccessibility({ page, helpers, origin }) {
  const pair = 'http://127.0.0.1:45137/pair';
  const websocket = 'ws://127.0.0.1:45137/chat';
  const choices = { models: ['fixture-model'], efforts: ['high'], model: null, effort: null };
  const project = { id: 'a'.repeat(64), name: 'notebook' };
  const history = { id: 'fixture-session', title: 'Notebook', updatedAt: Date.UTC(2026, 11, 8) };
  let completed = false;
  await page.route(pair, route =>
    route.fulfill({
      headers: { 'access-control-allow-origin': origin, 'access-control-allow-headers': 'authorization' },
      json: { token: 'cladue-model-fixture' }
    })
  );
  await page.routeWebSocket(websocket, socket =>
    socket.onMessage(message => {
      const frame = JSON.parse(String(message));
      if (frame.kind === 'auth') socket.send(JSON.stringify({ kind: 'ready', projectSelection: true }));
      if (frame.kind === 'projects') socket.send(JSON.stringify({ kind: 'projects', rows: [project] }));
      if (frame.kind === 'project_select' && frame.id === project.id) {
        socket.send(
          JSON.stringify({
            kind: 'project_selected',
            id: project.id,
            requestId: frame.requestId,
            taskWorktree: true,
            repositoryInspection: true,
            settings: { ...choices, modelCatalog: 'idle' }
          })
        );
      }
      if (frame.kind === 'repository') {
        socket.send(JSON.stringify({ kind: 'repository', identity: null }));
      }
      if (frame.kind === 'sessions') {
        socket.send(JSON.stringify({ kind: 'sessions', offset: frame.offset, rows: completed ? [history] : [] }));
      }
      if (frame.kind === 'prompt' && completed) {
        const turnId = 'fixture-older-turn';
        socket.send(JSON.stringify({ kind: 'started', turnId, sessionId: history.id }));
        socket.send(
          JSON.stringify({
            kind: 'complete',
            turnId,
            sessionId: history.id,
            text: 'Message from an earlier gateway.',
            usage: { input: 5, output: 4 }
          })
        );
        return;
      }
      if (frame.kind === 'prompt') {
        const turnId = 'fixture-turn';
        socket.send(JSON.stringify({ kind: 'started', turnId, sessionId: history.id }));
        socket.send(
          JSON.stringify({
            kind: 'environment',
            turnId,
            environment: {
              cwd: '/agent/workspace',
              projectPath: '/projects/notebook',
              model: choices.model,
              version: '2.1.333',
              permissionMode: 'default',
              tools: []
            }
          })
        );
        socket.send(
          JSON.stringify({
            kind: 'complete',
            turnId,
            sessionId: history.id,
            text: 'The notebook is violet.',
            usage: { input: 8, output: 3 },
            context: {
              model: choices.model,
              used: 230,
              limit: 100_000,
              categories: [{ name: 'Messages', kind: 'used', tokens: 230 }]
            }
          })
        );
        completed = true;
      }
      if (frame.kind !== 'settings') return;
      if ('model' in frame) choices.model = frame.model;
      if ('effort' in frame) choices.effort = frame.effort;
      socket.send(JSON.stringify({ kind: 'settings_changed', ...choices, modelCatalog: 'ready' }));
    })
  );
  await helpers.launch('cladue');
  const app = helpers.win('coding');
  try {
    await app.getByLabel('Gateway port').fill('45137');
    await app.getByLabel('Pairing code').fill('cladue-model-fixture');
    await app.getByRole('button', { name: 'Connect', exact: true }).click();
    const composer = app.locator('.composer');
    const contextButton = composer.getByRole('button', { name: /^Context (usage|\d+(?:\.\d+)?% used)$/u });
    const rail = app.getByRole('region', { name: 'Session details' });
    const toggleRail = app.getByRole('button', { name: 'Session details' });
    const context = rail.locator('summary').filter({ hasText: /^Context$/u });
    const meter = rail.getByRole('meter', { name: 'Context usage' });
    const message = composer.getByRole('textbox', { name: 'Message' });
    const folder = app.getByRole('button', { name: /^Working folder: /u });
    await expect(folder).toBeEnabled();
    await folder.press('Enter');
    const folderChoice = page
      .getByRole('menu', { name: 'Working folders' })
      .getByRole('menuitemcheckbox', { name: 'notebook' });
    await expect(folderChoice).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(folder).toBeFocused();
    await folder.press('Enter');
    await expect(folderChoice).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(message).toBeFocused();
    await expect(contextButton).toBeVisible();
    await contextButton.press('Enter');
    await expect(context).toBeFocused();
    await expect(rail).toContainText('Send a message to see context usage.');
    await expect(rail.getByText('This computer', { exact: true })).toBeVisible();
    await context.press('Escape');
    await expect(rail).toHaveCount(0);
    await expect(contextButton).toBeFocused();
    const workspace = app.locator('.composer-footer').getByRole('button', { name: 'Workspace', exact: true });
    const workspaceDialog = app.getByRole('dialog', { name: 'Workspace', exact: true });
    const closeWorkspace = workspaceDialog.getByRole('button', { name: 'Close workspace' });
    await folder.focus();
    await page.keyboard.press('Tab');
    await expect(workspace).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(workspaceDialog).toHaveAttribute('aria-modal', 'true');
    await expect(closeWorkspace).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(workspaceDialog.getByRole('button', { name: 'Check repository pairing' })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(closeWorkspace).toBeFocused();
    const workspaceAxe = await new AxeBuilder({ page }).include('#cladue-workspace-dialog').analyze();
    await page.keyboard.press('Escape');
    await expect(workspaceDialog).toHaveCount(0);
    await expect(workspace).toBeFocused();
    const model = composer.getByRole('combobox', { name: /^Model:/u });
    const effort = composer.getByRole('combobox', { name: /^Effort:/u });
    await expect(model).toBeEnabled();
    await composer.getByRole('textbox', { name: 'Message' }).focus();
    await page.keyboard.press('Tab');
    await expect(model).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('listbox')).toBeVisible();
    await expect(page.getByRole('option', { name: 'fixture-model' })).toBeVisible();
    await page.keyboard.press('End');
    await page.keyboard.press('Enter');
    await expect(model).toHaveAccessibleName('Model: fixture-model');
    await expect(model).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(effort).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('option', { name: 'High', exact: true })).toBeVisible();
    await page.keyboard.press('End');
    await page.keyboard.press('Enter');
    await expect(effort).toHaveAccessibleName('Effort: High');
    await expect(effort).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(composer.getByRole('button', { name: 'Refresh model list' })).toBeFocused();
    await message.fill('Notebook');
    await message.press('Enter');
    await expect(contextButton).toHaveText('Context 0.2%');
    await contextButton.press('Enter');
    await expect(context).toBeFocused();
    await expect(rail.getByText('/projects/notebook', { exact: true })).toBeVisible();
    await expect(rail.getByText('/agent/workspace', { exact: true })).toBeHidden();
    const runtime = rail.locator('summary').filter({ hasText: /^Runtime details$/u });
    await runtime.press('Enter');
    await expect(rail.getByText('/agent/workspace', { exact: true })).toBeVisible();
    await runtime.press('Enter');
    await expect(meter).toHaveAttribute('value', '230');
    await context.press('Enter');
    await expect(meter).toBeHidden();
    await context.press('Enter');
    await expect(meter).toBeVisible();
    await toggleRail.press('Enter');
    await expect(rail).toHaveCount(0);
    await toggleRail.press('Enter');
    await expect(toggleRail).toBeFocused();
    await expect(rail).toBeVisible();
    const axe = await new AxeBuilder({ page })
      .include('app-coding-folder-picker')
      .include('app-coding-model-controls')
      .include('.context-trigger')
      .include('#cladue-session-details')
      .analyze();
    const searchButton = app.getByRole('button', { name: 'Search', exact: true });
    await searchButton.press('Enter');
    const dialog = app.getByRole('dialog', { name: 'Search sessions' });
    const search = dialog.getByRole('searchbox', { name: 'Search session titles' });
    await expect(search).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(dialog.getByRole('button', { name: 'Notebook', exact: true })).toBeFocused();
    const historyAxe = await new AxeBuilder({ page }).include('app-coding-history-search').analyze();
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(searchButton).toBeFocused();
    await message.fill('Older gateway');
    await message.press('Enter');
    await expect(app.locator('[data-reply]').last()).toHaveText('Message from an earlier gateway.');
    await expect(contextButton).toHaveText('Context');
    await expect(rail).toContainText('No context snapshot available.');
    await expect(meter).toHaveCount(0);
    return {
      keyboardControls: [],
      noViolations: [...axe.violations, ...historyAxe.violations, ...workspaceAxe.violations].map(item => item.id)
    };
  } finally {
    await page.unroute(pair);
    await app.locator('.tl .c').click();
  }
}
