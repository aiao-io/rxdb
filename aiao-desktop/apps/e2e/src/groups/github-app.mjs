import { execFileSync } from 'node:child_process';
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect as playwrightExpect } from 'playwright/test';

import { installGitHubOAuth } from '../fixtures/github-oauth.mjs';
import { diskRow, traced } from '../harness/host-calls.mjs';

const OAUTH_ORIGIN = 'https://vscode.aiao.io';
const TOKEN = 'test-oauth-token';
const PAT_TOKEN = 'pat-token';
const PUBLIC_OWNER = 'octo';
const PUBLIC_REPO = 'public';
const PRIVATE_REPO = 'private';
const MAIN_BRANCH = 'main';
const PUBLIC_HEAD = 'a'.repeat(40);
const PUBLIC_TREE = 'b'.repeat(40);
const PRIVATE_HEAD = 'c'.repeat(40);
const PRIVATE_TREE = 'd'.repeat(40);

const bytes = value => Buffer.from(value);
const expect = playwrightExpect.configure({ timeout: 20_000 });

async function openAppSettings(page, view) {
  await page.getByRole('menuitem', { name: 'GitHub Desktop', exact: true }).click();
  await page
    .getByRole('menu', { name: 'GitHub Desktop', exact: true })
    .getByRole('menuitem', { name: 'Settings…', exact: true })
    .click();
  const settings = view.getByRole('dialog', { name: 'Settings', exact: true });
  await expect(settings).toBeVisible();
  return settings;
}

async function verifyAppearance(page, view) {
  const app = view.locator('[data-github-app]');
  const systemTheme = await page.locator('html').getAttribute('data-theme');
  const chosenTheme = systemTheme === 'dark' ? 'light' : 'dark';
  const settings = await openAppSettings(page, view);
  await expect(settings.getByRole('button', { name: 'Sign Into GitHub.com' })).toBeFocused();
  await settings.getByRole('tab', { name: 'Appearance' }).click();
  await settings.getByRole('radio', { name: chosenTheme, exact: true }).check();
  await settings.getByRole('combobox', { name: 'Diff Tab Size' }).selectOption('8');
  await expect(app).toHaveAttribute('data-github-theme', chosenTheme);
  await expect(app).toHaveCSS('--gh-diff-tab-size', '8');
  await expect(page.locator('html')).toHaveAttribute('data-theme', systemTheme);
  // 语言即时预览：草稿切到简体中文，取消后回到已保存的桌面语言
  await settings.getByRole('radio', { name: '简体中文' }).check();
  const zhSettingsPreview = view.getByRole('dialog', { name: '设置', exact: true });
  await expect(zhSettingsPreview).toBeVisible();
  await zhSettingsPreview.getByRole('button', { name: '取消', exact: true }).click();
  await expect(settings).toHaveCount(0);
  await expect(app).toHaveAttribute('data-github-theme', systemTheme);
  await expect(app).toHaveCSS('--gh-diff-tab-size', '4');

  await page.keyboard.press('Meta+,');
  await expect(settings).toBeVisible();
  await settings.getByRole('tab', { name: 'Appearance' }).click();
  await expect(settings.getByRole('radio', { name: 'Use desktop language' })).toBeChecked();
  await settings.getByRole('radio', { name: chosenTheme, exact: true }).check();
  await settings.getByRole('combobox', { name: 'Diff Tab Size' }).selectOption('8');
  await settings.getByRole('combobox', { name: 'Date Format' }).selectOption('yyyy-MM-dd');
  await settings.getByRole('combobox', { name: 'Time Format' }).selectOption('HH:mm:ss');
  await settings.getByRole('combobox', { name: 'Number Format' }).selectOption('.|,');
  await settings.getByRole('checkbox', { name: 'Prefer absolute dates over relative' }).check();
  await settings.getByRole('checkbox', { name: 'Always show worktree list' }).check();
  await settings.getByRole('button', { name: 'Save' }).click();
  await expect(settings).toHaveCount(0);
  await expect(app).toHaveAttribute('data-github-theme', chosenTheme);
  await expect(page.locator('html')).toHaveAttribute('data-theme', systemTheme);
  await expect(page.locator('[data-app="settings"].win')).toHaveCount(0);

  // 应用独立语言：保存后应用窗口与菜单栏切到简体中文，桌面其余应用保持英文
  await page.keyboard.press('Meta+,');
  await expect(settings).toBeVisible();
  await settings.getByRole('tab', { name: 'Appearance' }).click();
  await settings.getByRole('radio', { name: '简体中文' }).check();
  const zhSettings = view.getByRole('dialog', { name: '设置', exact: true });
  await expect(zhSettings).toBeVisible();
  await zhSettings.getByRole('button', { name: '存储', exact: true }).click();
  await expect(zhSettings).toHaveCount(0);
  await expect(page.getByRole('menuitem', { name: '仓库', exact: true })).toBeVisible();
  await expect(page.getByRole('menuitem', { name: 'File', exact: true })).toHaveCount(0);
  await page.locator('#dock .di[data-app="finder"]').click();
  await expect(page.getByRole('menuitem', { name: 'File', exact: true })).toBeVisible();
  // 应用菜单已是中文：经它重开设置并恢复跟随桌面
  await view.locator('.gh-titlebar').click({ position: { x: 110, y: 10 } });
  await page.getByRole('menuitem', { name: 'GitHub Desktop', exact: true }).click();
  await page
    .getByRole('menu', { name: 'GitHub Desktop', exact: true })
    .getByRole('menuitem', { name: '设置…', exact: true })
    .click();
  await expect(zhSettings).toBeVisible();
  await zhSettings.getByRole('tab', { name: '外观', exact: true }).click();
  await zhSettings.getByRole('radio', { name: '跟随桌面' }).check();
  /* 语言草稿即时预览：勾选「跟随桌面」后对话框立即以桌面语言（本组为英文）重渲染，保存按钮变回 Save。 */
  await view
    .getByRole('dialog', { name: 'Settings', exact: true })
    .getByRole('button', { name: 'Save', exact: true })
    .click();
  await expect(page.getByRole('menuitem', { name: 'Repository', exact: true })).toBeVisible();
  await expect(page.getByRole('menuitem', { name: '仓库', exact: true })).toHaveCount(0);
}

function repositoryFixture({ privateRepository, head, tree }) {
  const files = new Map([
    ['README.md', bytes(`# ${privateRepository ? 'Private' : 'Public'} fixture\\n`)],
    ['src/main.ts', bytes('export const value = 1;\\n')],
    ['asset.bin', Buffer.from([0, 255, 1, 2])]
  ]);
  const blobs = new Map([
    ['blob-readme', files.get('README.md')],
    ['blob-main', files.get('src/main.ts')],
    ['blob-asset', files.get('asset.bin')]
  ]);
  const entries = [
    { path: 'README.md', sha: 'blob-readme', mode: '100644' },
    { path: 'src/main.ts', sha: 'blob-main', mode: '100644' },
    { path: 'asset.bin', sha: 'blob-asset', mode: '100644' }
  ];
  return { privateRepository, head, tree, blobs, entries, branches: new Map(), commits: new Map(), trees: new Map() };
}

function storeBlob(fixture, content) {
  const sha = `blob-${fixture.blobs.size}`;
  fixture.blobs.set(sha, content);
  return sha;
}

function treeAt(fixture, sha) {
  return sha === fixture.tree ? fixture.entries : fixture.trees.get(sha);
}

function storeTree(fixture, { base_tree: base, tree }) {
  const previous = base === undefined ? [] : treeAt(fixture, base);
  if (!previous) return null;
  const entries = new Map(previous.map(entry => [entry.path, entry]));
  for (const { path, mode, type, sha, content } of tree) {
    if (sha === null) {
      entries.delete(path);
      continue;
    }
    const blob = sha ?? storeBlob(fixture, Buffer.from(content));
    if (type !== 'blob' || mode !== '100644' || !fixture.blobs.has(blob)) return null;
    entries.set(path, { path, mode, sha: blob });
  }
  const sha = `tree-${fixture.trees.size}`;
  fixture.trees.set(sha, [...entries.values()]);
  return sha;
}

async function readRemoteFiles(page, repository, ref = MAIN_BRANCH) {
  return page.evaluate(
    async ([name, ref]) => {
      const base = `https://api.github.com/repos/${name}`;
      const read = async path => {
        const response = await fetch(`${base}/${path}`, { cache: 'no-store' });
        if (!response.ok) throw new Error(`GET ${path} returned ${response.status}`);
        return response.json();
      };
      const branch = await read(`branches/${encodeURIComponent(ref)}`);
      const { commit } = await read(`commits/${branch.commit.sha}`);
      const { tree } = await read(`git/trees/${commit.tree.sha}?recursive=1`);
      const files = await Promise.all(
        tree.map(async ({ path, sha }) => [path, (await read(`git/blobs/${sha}`)).content])
      );
      return Object.fromEntries(files);
    },
    [repository, ref]
  );
}

function responseHeaders(origin) {
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Headers': 'authorization, accept, x-github-api-version, content-type',
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, OPTIONS',
    'Content-Type': 'application/json'
  };
}

async function fulfillJson(route, origin, body, status = 200, extraHeaders = {}) {
  await route.fulfill({
    status,
    headers: { ...responseHeaders(origin), ...extraHeaders },
    body: JSON.stringify(body)
  });
}

function bearer(request) {
  return request.headers().authorization?.replace(/^Bearer\s+/i, '') ?? null;
}

async function openRepositoryMenu(view, panel = 'list') {
  const popup = view.locator('[data-github-repository-menu-popup]');
  const dialog = view.locator('[data-github-repository-dialog]');
  const labels = { clone: 'Clone a Repository', new: 'Create a New Repository', local: 'Add Local Repository' };
  if (panel !== 'list' && (await dialog.getByRole('heading', { name: labels[panel], exact: true }).count())) return;
  if (await dialog.count()) await dialog.getByRole('button', { name: /^(Close repository dialog|Cancel)$/ }).click();
  if (!(await popup.count())) await view.locator('[data-github-repository-menu]').click();
  await expect(popup).toBeVisible();
  if (panel === 'list') return;
  const actions = { clone: 'Clone Repository…', new: 'Create New Repository…', local: 'Add Existing Repository…' };
  await popup.getByRole('button', { name: 'Add', exact: true }).click();
  await popup.getByRole('menuitem', { name: actions[panel], exact: true }).click();
  await expect(dialog.getByRole('heading', { name: labels[panel], exact: true })).toBeVisible();
}

async function verifyToolbar(view) {
  const app = view.locator('[data-github-app]');
  const titlebar = view.locator('.gh-titlebar');
  const toolbar = view.locator('.gh-toolbar');
  await expect(titlebar).toHaveCSS('height', '32px');
  await expect(toolbar).toHaveCSS('height', '50px');
  const controls = await titlebar.getByRole('button').all();
  expect(await Promise.all(controls.map(button => button.getAttribute('aria-label')))).toEqual([
    'Close',
    'Minimize',
    'Zoom'
  ]);
  const boxes = await Promise.all(controls.map(button => button.boundingBox()));
  expect(boxes[0].x).toBeLessThan(boxes[1].x);
  expect(boxes[1].x).toBeLessThan(boxes[2].x);
  expect(boxes[0].y).toBe(boxes[2].y);
  const refresh = view.locator('[data-github-sync-action]');
  const [icon, label] = await Promise.all([
    refresh.locator('svg').boundingBox(),
    refresh.locator('small').boundingBox()
  ]);
  expect(icon.x).toBeLessThan(label.x);
  for (const kind of ['repository', 'worktree', 'branch']) {
    const trigger = view.locator(`[data-github-${kind}-menu]`);
    await trigger.click();
    const popup = view.locator(`[data-github-${kind}-menu-popup]`);
    await expect(popup).toBeVisible();
    await expect(popup.getByRole('searchbox')).toBeFocused();
    await expect(popup).toHaveCSS('width', kind === 'repository' ? '250px' : '365px');
    const [appBox, toolbarBox, popupBox] = await Promise.all([
      app.boundingBox(),
      toolbar.boundingBox(),
      popup.boundingBox()
    ]);
    expect(Math.abs(popupBox.y - (toolbarBox.y + toolbarBox.height))).toBeLessThan(1);
    expect(Math.abs(popupBox.y + popupBox.height - (appBox.y + appBox.height))).toBeLessThan(1);
    await trigger.click();
    await expect(popup).toHaveCount(0);
  }
}

function openedNotice(view) {
  return view.locator('[data-github-notice]').filter({ hasText: /^Opened / });
}

async function showRepositoryFiles(view) {
  const button = view.getByRole('button', {
    name: 'Open in Aiao Code',
    exact: true
  });
  if ((await button.count()) > 0) {
    await button.click();
    await view.locator('[data-file-path]').first().waitFor();
    await expect(openedNotice(view)).toHaveCount(0);
    const windowLayer = view.locator('xpath=..');
    const externalWindow = windowLayer.locator('.win[data-app="vscode"]:not(.closing)').last();
    const closeButton = externalWindow.locator('.tl .c');
    /* vscode 集成窗口就绪后透明外框隐藏、没有关闭按钮；加载期外框在但被 webapp-status 盖住。
       能点就穿透点掉（清理），点不掉或没有按钮就退回前台切换：点 github 的 dock 图标拿回前台，
       后续步骤不受背景窗口的命中遮蔽与惰性影响。 */
    if ((await closeButton.count()) > 0)
      await closeButton.click({ force: true, timeout: 15_000 }).catch(() => undefined);
    await view.page().locator('#dock .di[data-app="github"]').click();
  }
}

function changedFileRow(view, path) {
  return view.locator(`.gd-row:has([data-file-path="${path}"])`);
}

function changedFileCheckbox(view, path) {
  return changedFileRow(view, path).locator('.gh-file-checkbox');
}

async function stageChangedFile(view, path) {
  const checkbox = changedFileCheckbox(view, path);
  await expect(checkbox).toHaveCount(1);
  await expect(checkbox).toBeEnabled();
  await checkbox.check();
  await expect(checkbox).toHaveAccessibleName('Unstage file');
  await expect(checkbox).toBeChecked();
  await expect(checkbox).toBeEnabled();
}

async function unstageChangedFile(view, path) {
  const checkbox = changedFileCheckbox(view, path);
  await checkbox.uncheck();
  await expect(checkbox).toHaveAccessibleName('Stage file');
  await expect(checkbox).not.toBeChecked();
  await expect(checkbox).toBeEnabled();
}

async function discardChangedFile(view, path) {
  await changedFileRow(view, path).locator('[data-file-path]').click({ button: 'right' });
  await view.getByRole('button', { name: 'Discard changes', exact: true }).click();
}

function terminalOutput(session) {
  const { runInShell, xtermText } = session.helpers;
  let sequence = 0;
  return async command => {
    const token = `D${++sequence}`;
    const finished = await runInShell(
      `echo ${token}'BEGIN'; ${command}; echo ${token}'END'`,
      new RegExp(`${token}END.*\\$\\s*$`)
    );
    const rows = (await xtermText()).replaceAll('\u00a0', ' ');
    if (!finished || !rows.includes(`${token}BEGIN`)) throw new Error(`Terminal did not finish ${command}\n${rows}`);
    return rows.split(`${token}BEGIN`).at(-1).split(`${token}END`)[0].trim();
  };
}

async function verifyRepositorySettings(session, view) {
  const { page } = session;
  const menu = page.getByRole('menuitem', { name: 'Repository', exact: true });
  const dialog = view.getByRole('dialog', { name: 'Repository Settings', exact: true });
  const input = dialog.getByRole('textbox', { name: 'Primary Remote Repository (origin) URL' });
  const save = dialog.getByRole('button', { name: 'Save', exact: true });
  const first = 'https://github.com/octo/settings-first.git';
  const second = 'https://github.com/octo/settings-second.git';
  const open = async () => {
    await menu.click();
    await page.getByRole('menuitem', { name: 'Repository Settings…', exact: true }).click();
    await expect(input).toBeFocused();
  };

  await open();
  await expect(input).toHaveValue('');
  await expect(save).toBeDisabled();
  await input.fill('https://example.invalid/octo/repo.git');
  await save.click();
  await expect(dialog.getByRole('alert')).toContainText('GitHub HTTPS');
  await input.fill(first);
  await input.press('Enter');
  await expect(dialog).toHaveCount(0);
  await expect(view.locator('[data-github-sync-action]')).toContainText('Fetch origin');

  await open();
  await expect(input).toHaveValue(first);
  await input.fill('octo/unsaved');
  await dialog.getByRole('button', { name: 'Cancel', exact: true }).click();
  await open();
  await expect(input).toHaveValue(first);
  await input.fill(`  ${second}  `);
  await save.click();
  await expect(dialog).toHaveCount(0);

  await menu.click();
  await page.getByRole('menuitem', { name: 'Open in Terminal', exact: true }).click();
  const terminal = session.helpers.win('terminal').last();
  const output = terminalOutput(session);
  expect(await output('git config remote.origin.url')).toBe(second);
  expect(await output('git remote -v')).toContain(second);
  await terminal.locator('.tl .c').click();

  await open();
  await expect(input).toHaveValue(second);
  await dialog.getByRole('button', { name: 'Remove origin', exact: true }).click();
  await expect(input).toHaveValue('');
  await save.click();
  await expect(dialog).toHaveCount(0);
  await expect(view.locator('[data-github-sync-action]')).toContainText('Refresh status');
  await open();
  await expect(input).toHaveValue('');
  await input.press('Escape');
  await expect(dialog).toHaveCount(0);
  return true;
}

async function droppedRepository(session, view) {
  const temporary = await mkdtemp(join(tmpdir(), 'aiao-github-drop-'));
  const folder = join(temporary, 'drop-fixture');
  const plain = join(temporary, 'plain-folder');
  const bulk = join(temporary, 'bulk-fixture');
  const client = await session.page.context().newCDPSession(session.page);
  try {
    await mkdir(folder);
    await mkdir(plain);
    const git = (...args) =>
      execFileSync(
        'git',
        [
          '-c',
          'user.name=Fixture',
          '-c',
          'user.email=fixture@example.invalid',
          '-c',
          'commit.gpgsign=false',
          '-C',
          folder,
          ...args
        ],
        { encoding: 'utf8', env: { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1' } }
      ).trim();
    git('init', '-q', '--template=', '-b', 'main');
    await writeFile(join(folder, 'tracked.txt'), 'committed\n');
    git('add', 'tracked.txt');
    git('commit', '-qm', 'original commit');
    git('checkout', '-qb', 'topic');
    git('remote', 'add', 'origin', 'https://github.com/octo/drop-fixture.git');
    await writeFile(join(folder, 'tracked.txt'), 'staged\n');
    git('add', 'tracked.txt');
    await writeFile(join(folder, 'tracked.txt'), 'working\n');
    const head = git('rev-parse', 'HEAD');
    await cp(folder, bulk, { recursive: true });
    const bounds = await view.locator('[data-github-app]').boundingBox();
    const drop = async files => {
      const event = {
        x: bounds.x + bounds.width / 2,
        y: bounds.y + bounds.height / 2,
        data: { items: [], files, dragOperationsMask: 1 }
      };
      for (const type of ['dragEnter', 'dragOver', 'drop'])
        await client.send('Input.dispatchDragEvent', { ...event, type });
    };
    const dialog = view.getByRole('dialog', { name: 'Add Local Repository', exact: true });
    const path = dialog.getByRole('textbox', { name: 'Local Path', exact: true });
    const add = dialog.getByRole('button', { name: 'Add Repository', exact: true });
    const cancel = dialog.getByRole('button', { name: 'Cancel', exact: true });
    const current = view.locator('[data-github-repository-name]');
    const previous = await current.textContent();
    await drop([folder]);
    await expect(path).toHaveValue('drop-fixture');
    await expect(dialog).toContainText('~/Documents/GitHub/drop-fixture');
    await expect(path).toBeFocused();
    await expect(current).toHaveText(previous);
    await session.page.keyboard.press('Shift+Tab');
    await expect(add).toBeFocused();
    await session.page.keyboard.press('Tab');
    await expect(path).toBeFocused();
    await drop([bulk]);
    await expect(path).toHaveValue('drop-fixture');
    await session.page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(current).toHaveText(previous);

    await drop([folder]);
    await add.click();
    await expect(dialog).toHaveCount(0);
    await expect(view.locator('[data-github-notice]')).toContainText('/Documents/GitHub/drop-fixture');
    await expect(view.locator('[data-github-branch-select]')).toHaveValue('topic');
    await drop([plain, bulk]);
    await expect(view.locator('[data-github-notice]')).toContainText('/Documents/GitHub/bulk-fixture');
    await expect(view.locator('[data-github-error]')).toContainText('plain-folder');
    await expect(dialog).toHaveCount(0);
    await drop([folder]);
    await add.click();
    await expect(dialog.getByRole('alert')).toContainText('目标目录已存在');
    await cancel.click();
    await session.helpers.openTerminal();
    const outputOf = terminalOutput(session);
    expect(await outputOf('cd ~/Documents/GitHub/drop-fixture && git rev-parse HEAD')).toBe(head);
    expect(await outputOf('git status --short')).toBe('MM tracked.txt');
    expect(await outputOf('git diff --cached')).toContain('+staged');
    expect(await outputOf('git diff')).toContain('+working');
    expect(await outputOf('cat tracked.txt')).toBe('working');
    expect(await outputOf('git remote -v')).toContain('https://github.com/octo/drop-fixture.git');
    await outputOf('git remote remove origin');
    expect(await outputOf('git remote -v')).toBe('');
    expect(await outputOf('mkdir -p ../finder-candidate && echo keep > ../finder-candidate/note.txt')).toBe('');
    expect(await outputOf('open -R .')).toBe('');
    const finder = session.helpers.win('finder').and(session.page.locator('[aria-label="GitHub"]'));
    const source = finder.locator('[data-name="drop-fixture"]');
    await expect(source, 'open -R . should select the repository in Finder').toHaveAttribute('aria-selected', 'true');
    const layout = await session.page.addStyleTag({
      content: `.win[data-app="github"] {left: 5px!important; top: 45px!important; width: 48vw!important;} .win[data-app="finder"] {left: 50vw!important; top: 45px!important; width: 47vw!important;} .win[data-app="terminal"]{visibility:hidden}`
    });
    try {
      const target = view.locator('[data-github-app]');
      const drag = folder => folder.dragTo(target, { targetPosition: { x: 80, y: 150 } });
      await drag(source);
      await expect(current).toHaveText('drop-fixture');
      await expect(view.locator('[data-github-sync-action]')).toBeEnabled();
      await expect(openedNotice(view)).toHaveCount(0);
      await expect(dialog).toHaveCount(0);
      await openRepositoryMenu(view);
      await expect(view.locator('[data-project-id]').filter({ hasText: 'drop-fixture' })).toHaveCount(1);
      await openRepositoryMenu(view, 'local');
      await expect(dialog.getByRole('textbox', { name: /Remote Repository/ })).toHaveCount(0);
      await path.fill('~/Documents/GitHub/drop-fixture');
      await path.press('Enter');
      await expect(view.locator('[data-github-repository-dialog]')).toHaveCount(0);
      await expect(view.locator('[data-github-branch-select]')).toHaveValue('topic');
      await expect(openedNotice(view)).toHaveCount(0);

      const candidate = finder.locator('[data-name="finder-candidate"]');
      await drag(candidate);
      await expect(path).toHaveValue(/\/Documents\/GitHub\/finder-candidate$/);
      await cancel.click();
      await expect(dialog).toHaveCount(0);
      await expect(current).toHaveText('drop-fixture');
      await drag(candidate);
      await add.click();
      await expect(dialog.getByRole('alert')).toContainText('目录尚未初始化');
      await dialog.getByRole('button', { name: 'Create Repository Here', exact: true }).click();
      await expect(dialog).toHaveCount(0);
      await expect(current).toHaveText('finder-candidate');
    } finally {
      await layout.evaluate(element => element.remove());
    }
    expect(await outputOf('cd ../finder-candidate && git status --short')).toBe('?? note.txt');
    expect(await outputOf('cat note.txt')).toBe('keep');
  } finally {
    await client.detach();
    await rm(temporary, { recursive: true, force: true });
  }
}

async function terminalRoundTrip(session) {
  const { page } = session;
  const { win, closeAll, openTerminal, runInShell } = session.helpers;
  await closeAll();
  await openTerminal();
  const originalTerminal = win('terminal').first();
  const setup =
    'mkdir -p "$HOME/Documents/Git Demo" && cd "$HOME/Documents/Git Demo" && git init && echo start > note.txt && git add note.txt && git commit -m initial && open -a "GitHub Desktop" .';
  expect(await runInShell(setup, /\[main [0-9a-f]+\] initial/)).toBe(true);
  const github = win('github');
  await expect(github.locator('[data-github-repository-name]')).toHaveText('Git Demo');
  await expect(github.locator('[data-github-sync-action]')).toBeEnabled();
  await page.getByRole('menuitem', { name: 'Repository', exact: true }).click();
  await page.getByRole('menuitem', { name: 'Open in Terminal', exact: true }).click();
  await expect(win('terminal')).toHaveCount(2);
  await originalTerminal.locator('.tl .c').dispatchEvent('click');
  await expect(win('terminal')).toHaveCount(1);
  expect(await runInShell('pwd', /\/Users\/[^/]+\/Documents\/Git Demo/)).toBe(true);

  expect(await runInShell('echo shell > note.txt && git add note.txt && git status --short', /M\s+note\.txt/)).toBe(
    true
  );
  await expect(changedFileCheckbox(github, 'note.txt')).toBeChecked();
  expect(await runInShell('git commit -m "Terminal commit"', /\[main [0-9a-f]+\] Terminal commit/)).toBe(true);
  await expect(changedFileCheckbox(github, 'note.txt')).toHaveCount(0);
  expect(await runInShell('git checkout -b terminal-topic', /Switched to branch 'terminal-topic'/)).toBe(true);
  await expect(github.locator('[data-github-branch-select]')).toHaveValue('terminal-topic');

  const layout = await page.addStyleTag({
    content:
      '.win[data-app="github"] { left: 10px !important; } .win[data-app="terminal"] { left: 73vw !important; width: 26vw !important; }'
  });
  try {
    const activateGithub = () => github.locator('.gh-titlebar').click({ position: { x: 110, y: 10 } });
    await activateGithub();
    await github.getByRole('tab', { name: 'History' }).click();
    await expect(github.locator('.gh-commit-row').first()).toContainText('Terminal commit');
    expect(
      await runInShell(
        'echo topic > note.txt && git add note.txt && git commit -m "Topic commit"',
        /\[terminal-topic [0-9a-f]+\] Topic commit/
      )
    ).toBe(true);
    await expect(github.locator('.gh-commit-row').first()).toContainText('Topic commit');
    await activateGithub();
    await github.locator('[data-github-branch-menu]').click();
    await github
      .getByRole('dialog', { name: 'Branch list' })
      .getByRole('button', { name: 'main', exact: true })
      .click();
    await expect(github.locator('[data-github-branch-select]')).toHaveValue('main');
    expect(await runInShell('git status', /On branch main/)).toBe(true);
    await activateGithub();
    await github.getByRole('combobox', { name: 'Select Branch to Compare' }).selectOption('terminal-topic');
    await expect(github.getByRole('button', { name: 'Behind 1' })).toHaveAttribute('aria-pressed', 'true');
    await expect(github.locator('.gh-commit-row').first()).toContainText('Topic commit');
    await expect(github.locator('[data-history-unified] code')).toHaveText(['shell', 'topic']);
    await github.getByRole('button', { name: 'Clear branch comparison' }).click();
    await expect(github.locator('.gh-commit-row').first()).toContainText('Terminal commit');

    const outputOf = terminalOutput(session);
    expect(await outputOf('echo before-draft > note.txt && git status --short')).toMatch(/M\s+note\.txt/);
    await activateGithub();
    await github.getByRole('tab', { name: 'Changes' }).click();
    await expect(changedFileCheckbox(github, 'note.txt')).toBeVisible();
    await changedFileRow(github, 'note.txt').locator('[data-file-path]').click({ button: 'right' });
    await github.getByRole('button', { name: 'Open note.txt', exact: true }).click();
    const editor = github.locator('[data-github-editor]');
    await expect(editor).toHaveValue('before-draft\n');
    await editor.click();
    await expect(editor).toHaveCSS('outline-style', 'none');
    await editor.fill('not yet saved\n');
    expect(await outputOf('echo terminal-write > note.txt && git status --short')).toMatch(/M\s+note\.txt/);
    await expect(changedFileCheckbox(github, 'note.txt')).toBeVisible();
    await activateGithub();
    const refresh = github.locator('[data-github-sync-action]');
    await refresh.click();
    await expect(refresh).toBeEnabled();
    await expect(editor).toHaveValue('not yet saved\n');
    await github.locator('[data-github-save]').click();
    await expect(github.locator('[data-github-error]')).toContainText(/Expected revision \d+, current revision is \d+/);
    await expect(editor).toHaveValue('not yet saved\n');
    const terminal = win('terminal');
    await terminal.locator('.xterm-screen').click();
    await expect(terminal.locator('.xterm-helper-textarea')).toBeFocused();
    expect(await outputOf('cat note.txt')).toBe('terminal-write');
  } finally {
    await layout.evaluate(element => element.remove());
  }
}

/** GitHub 应用正式构建冒烟，网络请求全部由受控 fixture 提供。 */
export const githubApp = {
  name: 'github-app',
  description: 'GitHub Desktop 应用入口、系统菜单、OPFS Git 工作流、分支与冲突、OAuth 边界、公开/私有远端和失败恢复',
  keys: [
    'github.applicationsOpens',
    'github.launchpadOpens',
    'github.spotlightOpens',
    'github.applicationMenu',
    'github.applicationAppMenu',
    'github.applicationSettingsAppearance',
    'github.applicationSettingsAccounts',
    'github.repositoryMenu',
    'github.branchMenu',
    'github.menuActions',
    'github.emptyState',
    'github.localRepositoryCreated',
    'github.repositorySettings',
    'github.editorSaveAndStage',
    'github.diffPanel',
    'github.unstageAndDiscard',
    'github.commitAndHistory',
    'github.historyDetails',
    'github.toolbarLayout',
    'github.diffModes',
    'github.clonedRepositoryInTerminal',
    'github.historyContextMenu',
    'github.branchAndDirtyCheckout',
    'github.repositorySurvivesReload',
    'github.archiveRoundTrip',
    'github.droppedRepository',
    'github.missingRepository',
    'github.publicRepositoryOpens',
    'github.syncToolbar',
    'github.remotePullClean',
    'github.repositorySearch',
    'github.remoteBranchSelection',
    'github.privateRepositoryRequiresAuth',
    'github.oauthCancel',
    'github.oauthCancelFromSettings',
    'github.oauthSuccess',
    'github.oauthExchangeFailure',
    'github.patInvalid',
    'github.patSuccess',
    'github.remotePush',
    'github.remoteConflict',
    'github.networkFailure',
    'github.sessionExpired',
    'github.workerFailureCoveredByUnitTests',
    'github.keyboardPath',
    'github.terminalRoundTrip'
  ],
  async run(session) {
    const { page, context } = session;
    const { win, closeAll, launch, spotlight, appears } = session.helpers;
    const result = traced('github-app');
    let exchangeFailure = false;
    let apiOffline = false;
    let remoteConflict = false;
    let sessionRevoked = false;
    const repositories = new Map([
      [
        `${PUBLIC_OWNER}/${PUBLIC_REPO}`,
        repositoryFixture({ privateRepository: false, head: PUBLIC_HEAD, tree: PUBLIC_TREE })
      ],
      [
        `${PUBLIC_OWNER}/${PRIVATE_REPO}`,
        repositoryFixture({ privateRepository: true, head: PRIVATE_HEAD, tree: PRIVATE_TREE })
      ]
    ]);

    await installGitHubOAuth(context, OAUTH_ORIGIN, session.origin);
    await context.route(`${OAUTH_ORIGIN}/api/github-token`, async route => {
      if (exchangeFailure && route.request().method() === 'POST') {
        await fulfillJson(route, session.origin, { error: 'exchange_failed' }, 400);
        return;
      }
      await route.fallback();
    });
    await context.route('https://api.github.com/**', async route => {
      const request = route.request();
      const url = new URL(request.url());
      const method = request.method();
      const token = bearer(request);
      if (method === 'OPTIONS') {
        await route.fulfill({ status: 204, headers: responseHeaders(session.origin) });
        return;
      }
      if (sessionRevoked) {
        await fulfillJson(route, session.origin, { message: 'Bad credentials' }, 401);
        return;
      }
      if (apiOffline) {
        await route.abort('internetdisconnected');
        return;
      }
      if (url.pathname === '/user' && method === 'GET') {
        if (token !== TOKEN && token !== PAT_TOKEN) {
          await fulfillJson(route, session.origin, { message: 'Bad credentials' }, 401);
          return;
        }
        await fulfillJson(route, session.origin, { login: 'desktop-octo', name: 'Desktop Octo', avatar_url: null });
        return;
      }
      if (url.pathname === '/search/repositories' && method === 'GET') {
        await fulfillJson(route, session.origin, {
          items: [...repositories.entries()].map(([fullName, fixture]) => ({
            full_name: fullName,
            description: `${fullName} fixture`,
            stargazers_count: fixture.privateRepository ? 2 : 10,
            clone_url: `https://github.com/${fullName}.git`,
            private: fixture.privateRepository
          }))
        });
        return;
      }
      const match = url.pathname.match(/^\/repos\/([^/]+)\/([^/]+)(?:\/(.*))?$/);
      if (!match) {
        await fulfillJson(route, session.origin, { message: 'Not found' }, 404);
        return;
      }
      const owner = decodeURIComponent(match[1]);
      const repo = decodeURIComponent(match[2]);
      const suffix = match[3] ?? '';
      const fixture = repositories.get(`${owner}/${repo}`);
      if (!fixture) {
        await fulfillJson(route, session.origin, { message: 'Not found' }, 404);
        return;
      }
      if (fixture.privateRepository && token !== TOKEN && token !== PAT_TOKEN) {
        await fulfillJson(route, session.origin, { message: 'Not Found' }, 404);
        return;
      }
      if (suffix === '' && method === 'GET') {
        await fulfillJson(route, session.origin, {
          owner: { login: owner },
          default_branch: MAIN_BRANCH,
          private: fixture.privateRepository
        });
        return;
      }
      if (suffix === 'branches' && method === 'GET') {
        await fulfillJson(route, session.origin, [
          { name: MAIN_BRANCH, commit: { sha: fixture.head } },
          { name: 'feature', commit: { sha: fixture.head } },
          ...Array.from(fixture.branches, ([name, sha]) => ({ name, commit: { sha } }))
        ]);
        return;
      }
      const branchMatch = suffix.match(/^branches\/(.+)$/);
      if (branchMatch && method === 'GET') {
        const name = decodeURIComponent(branchMatch[1]);
        const head = [MAIN_BRANCH, 'feature'].includes(name) ? fixture.head : fixture.branches.get(name);
        await fulfillJson(
          route,
          session.origin,
          { name, commit: { sha: remoteConflict ? 'e'.repeat(40) : head } },
          head ? 200 : 404
        );
        return;
      }
      const commitMatch = suffix.match(/^commits\/([^/]+)$/);
      if (commitMatch && method === 'GET') {
        const head = decodeURIComponent(commitMatch[1]);
        const commit =
          fixture.commits.get(head) ??
          (head === fixture.head ? { tree: fixture.tree, message: 'Fixture commit', parents: [] } : null);
        if (!commit) return fulfillJson(route, session.origin, { message: 'Unknown commit' }, 404);
        await fulfillJson(route, session.origin, {
          sha: head,
          commit: { tree: { sha: commit.tree }, message: commit.message },
          parents: commit.parents.map(sha => ({ sha }))
        });
        return;
      }
      const treeMatch = suffix.match(/^git\/trees\/([^/]+)$/);
      if (treeMatch && method === 'GET') {
        const sha = decodeURIComponent(treeMatch[1]);
        const entries = treeAt(fixture, sha);
        if (!entries) return fulfillJson(route, session.origin, { message: 'Unknown tree' }, 404);
        await fulfillJson(route, session.origin, {
          sha,
          truncated: false,
          tree: entries.map(entry => ({ ...entry, type: 'blob' }))
        });
        return;
      }
      const blobMatch = suffix.match(/^git\/blobs\/([^/]+)$/);
      if (blobMatch && method === 'GET') {
        const value = fixture.blobs.get(decodeURIComponent(blobMatch[1]));
        if (!value) {
          await fulfillJson(route, session.origin, { message: 'Not found' }, 404);
          return;
        }
        await fulfillJson(route, session.origin, {
          sha: decodeURIComponent(blobMatch[1]),
          encoding: 'base64',
          content: value.toString('base64')
        });
        return;
      }
      if (suffix === 'git/blobs' && method === 'POST') {
        const body = request.postDataJSON();
        const sha = storeBlob(fixture, Buffer.from(body.content, 'base64'));
        await fulfillJson(route, session.origin, { sha }, 201);
        return;
      }
      if (suffix === 'git/trees' && method === 'POST') {
        const sha = storeTree(fixture, request.postDataJSON());
        await fulfillJson(route, session.origin, { sha }, sha ? 201 : 422);
        return;
      }
      if (suffix === 'git/commits' && method === 'POST') {
        const commit = request.postDataJSON();
        if (!fixture.trees.has(commit.tree))
          return fulfillJson(route, session.origin, { message: 'Unknown tree' }, 422);
        const sha = `commit-${fixture.commits.size}`;
        fixture.commits.set(sha, commit);
        await fulfillJson(route, session.origin, { sha }, 201);
        return;
      }
      if (suffix === 'git/refs' && method === 'POST') {
        const { ref, sha } = request.postDataJSON();
        const name = ref.replace(/^refs\/heads\//, '');
        if (
          name === ref ||
          [MAIN_BRANCH, 'feature'].includes(name) ||
          fixture.branches.has(name) ||
          !fixture.commits.has(sha)
        )
          return fulfillJson(route, session.origin, { message: 'Cannot create reference' }, 422);
        fixture.branches.set(name, sha);
        return fulfillJson(route, session.origin, { ref, object: { sha } }, 201);
      }
      if (suffix === `git/refs/heads/${MAIN_BRANCH}` && method === 'PATCH') {
        if (remoteConflict) {
          await fulfillJson(route, session.origin, { message: 'Reference update failed' }, 409);
          return;
        }
        const { sha, force } = request.postDataJSON();
        if (force || !fixture.commits.get(sha)?.parents.includes(fixture.head))
          return fulfillJson(route, session.origin, { message: 'Non-fast-forward' }, 422);
        fixture.head = sha;
        await fulfillJson(route, session.origin, { ref: `refs/heads/${MAIN_BRANCH}`, object: { sha: fixture.head } });
        return;
      }
      await fulfillJson(route, session.origin, { message: 'Not found' }, 404);
    });

    await session.openDesktop();
    await closeAll();

    const githubStyles = page.locator('link[rel="stylesheet"][href$="/github.css"]');
    await expect(githubStyles).toHaveCount(0);
    await launch('GitHub Desktop');
    const github = win('github');
    await github.waitFor();
    result.launchpadOpens = await appears(github.locator('[data-github-app]'));
    await expect(githubStyles).toHaveCount(1);
    result.emptyState =
      (await github.locator('[data-github-empty]').textContent())?.includes('GitHub workbench') === true;
    await expect(github.locator('[data-github-system-icon]').first()).toHaveAttribute(
      'src',
      'icons/desktop/app-github.webp'
    );
    await expect(github.locator('.gh-app')).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');

    await closeAll();
    await page.locator('#dock .di[data-app="finder"]').click();
    const finder = win('finder').last();
    await finder.waitFor();
    await finder.locator('[data-place="Applications"]').click();
    await finder.locator('.fitem[data-name="GitHub Desktop.app"]').dblclick();
    result.applicationsOpens = await appears(win('github').locator('[data-github-app]'));

    await closeAll();
    await spotlight('GitHub Desktop');
    await page.keyboard.press('Enter');
    result.spotlightOpens = await appears(win('github').locator('[data-github-app]'));
    const githubWindow = win('github');
    const menuTitles = (await page.locator('#menubar #mb-titles .mb-item').allTextContents()).map(title =>
      title.trim()
    );
    result.applicationMenu =
      JSON.stringify(menuTitles) ===
      JSON.stringify(['GitHub Desktop', 'File', 'Edit', 'View', 'Repository', 'Branch', 'Window', 'Help']);

    await page.getByRole('menuitem', { name: 'GitHub Desktop', exact: true }).click();
    const applicationMenu = page.getByRole('menu', { name: 'GitHub Desktop', exact: true });
    await applicationMenu.waitFor();
    result.applicationAppMenu =
      (await applicationMenu.getByRole('menuitem', { name: 'About GitHub Desktop', exact: true }).count()) === 1 &&
      (await applicationMenu
        .getByRole('menuitem', { name: 'Install Command Line Tool', exact: true })
        .getAttribute('aria-disabled')) === 'true' &&
      (await applicationMenu.getByRole('menuitem', { name: 'Services', exact: true }).getAttribute('aria-disabled')) ===
        'true';
    await page.keyboard.press('Escape');
    await verifyAppearance(page, githubWindow);

    await page.getByRole('menuitem', { name: 'Repository', exact: true }).click();
    const repositoryMenu = page.getByRole('menu', { name: 'Repository', exact: true });
    await repositoryMenu.waitFor();
    result.repositoryMenu = (await repositoryMenu.getByRole('menuitem').count()) > 0;

    await page.getByRole('menuitem', { name: 'Branch', exact: true }).click();
    const branchMenu = page.getByRole('menu', { name: 'Branch', exact: true });
    await branchMenu.waitFor();
    result.branchMenu = (await branchMenu.getByRole('menuitem').count()) > 0;

    await page.getByRole('menuitem', { name: 'File', exact: true }).click();
    await page
      .getByRole('menu', { name: 'File', exact: true })
      .getByRole('menuitem', { name: 'New Repository…', exact: true })
      .click();
    await expect(githubWindow.locator('[data-github-new-repository]')).toBeFocused();
    await page.getByRole('menuitem', { name: 'File', exact: true }).click();
    await page
      .getByRole('menu', { name: 'File', exact: true })
      .getByRole('menuitem', { name: 'Add Local Repository…', exact: true })
      .press('Enter');
    const localDialog = githubWindow.getByRole('dialog', { name: 'Add Local Repository', exact: true });
    const localPath = localDialog.getByRole('textbox', { name: 'Local Path', exact: true });
    const choose = localDialog.getByRole('button', { name: 'Choose…', exact: true });
    await expect(localPath).toBeFocused();
    await page.evaluate(() => {
      const original = window.showDirectoryPicker;
      window.showDirectoryPicker = async () => {
        window.showDirectoryPicker = original;
        throw new DOMException('Selection cancelled', 'AbortError');
      };
    });
    await localPath.press('Tab');
    await expect(choose).toBeFocused();
    await choose.press('Enter');
    await expect(githubWindow.locator('[data-github-error]')).toHaveCount(0);
    result.menuActions = true;

    await openRepositoryMenu(githubWindow, 'new');
    await githubWindow.locator('[data-github-new-repository]').fill('Local Fixture');
    await githubWindow.locator('[data-github-create]').click();
    await githubWindow.locator('[data-github-repository-name]').filter({ hasText: 'Local Fixture' }).waitFor();
    await expect(githubWindow.locator('[data-github-repository-dialog]')).toHaveCount(0);
    await verifyToolbar(githubWindow);
    result.toolbarLayout = true;
    await githubWindow.getByRole('button', { name: 'Show in Finder', exact: true }).click();
    await expect(finder.locator('[data-name="README.md"]')).toBeVisible();
    await expect(openedNotice(githubWindow)).toHaveCount(0);
    await finder.locator('.tl .c').click();
    await expect(githubWindow.getByRole('button', { name: 'Open in Aiao Code', exact: true })).toBeEnabled();
    await showRepositoryFiles(githubWindow);
    result.localRepositoryCreated =
      (await githubWindow.locator('[data-file-path="README.md"]').count()) === 1 &&
      (await githubWindow.locator('.gh-empty').count()) === 0;
    await expect(githubWindow.locator('.gh-sidebar')).toBeVisible();
    await expect(githubWindow.locator('.gh-workspace')).toHaveCSS('grid-template-columns', /^250px [\d.]+px$/);
    result.repositorySettings = await verifyRepositorySettings(session, githubWindow);

    await page.getByRole('menuitem', { name: 'View', exact: true }).click();
    const viewMenu = page.getByRole('menu', { name: 'View', exact: true });
    const changesFilter = viewMenu.getByRole('menuitem', { name: 'Show Changes Filter', exact: true });
    await expect(changesFilter).toBeEnabled();
    await changesFilter.click();
    await expect(githubWindow.locator('input[aria-label="Filter changes"]')).toBeFocused();

    const editor = githubWindow.locator('[data-github-editor]');
    await githubWindow.locator('[data-file-path="README.md"]').click();
    await editor.fill('# Local Fixture\\nchanged\\n');
    await githubWindow.locator('[data-github-save]').click();
    await githubWindow.getByRole('status').filter({ hasText: 'Saved to OPFS' }).waitFor();
    await stageChangedFile(githubWindow, 'README.md');
    await expect(changedFileCheckbox(githubWindow, 'README.md')).toBeChecked();
    await githubWindow.locator('[data-file-path="README.md"]').click();
    await githubWindow.locator('[data-github-diff]').waitFor({ state: 'attached' });
    result.editorSaveAndStage = await changedFileCheckbox(githubWindow, 'README.md').isChecked();
    result.diffPanel = (await githubWindow.locator('[data-github-diff]').textContent())?.includes('changed') === true;

    await unstageChangedFile(githubWindow, 'README.md');
    await discardChangedFile(githubWindow, 'README.md');
    await githubWindow.locator('[data-github-notice]').filter({ hasText: 'Discarded README.md' }).waitFor();
    result.unstageAndDiscard = (await changedFileCheckbox(githubWindow, 'README.md').count()) === 0;
    await showRepositoryFiles(githubWindow);

    await githubWindow.locator('[data-github-editor]').fill('# committed\n');
    await githubWindow.locator('[data-github-save]').click();
    await githubWindow.getByRole('status').filter({ hasText: 'Saved to OPFS' }).waitFor();
    await stageChangedFile(githubWindow, 'README.md');
    await githubWindow.locator('[data-github-commit-message]').fill('Fixture commit');
    await githubWindow.getByRole('textbox', { name: 'Commit description' }).fill('First release notes');
    await githubWindow.locator('[data-github-commit]').click();
    await githubWindow.locator('[data-github-notice]').filter({ hasText: 'Committed' }).waitFor();
    await showRepositoryFiles(githubWindow);
    await githubWindow.locator('[data-github-tab="history"]').click();
    const historyRows = githubWindow.locator('.gh-commit-row');
    await historyRows.nth(1).waitFor();
    result.commitAndHistory = (await historyRows.count()) >= 2;
    await expect(githubWindow.locator('[data-history-file-path="README.md"]')).toHaveClass(
      /gh-history-file-row-selected/
    );
    await expect(githubWindow.locator('[data-history-file-path="README.md"]').getByRole('img')).toHaveAccessibleName(
      'Modified'
    );
    await expect(githubWindow.locator('[data-github-commit-sha]')).toHaveText(/^[a-f0-9]{7}$/);
    await expect(githubWindow.locator('.gh-detail-header')).toContainText('Browser Workbench');
    await expect(githubWindow.locator('.gh-commit-body')).toHaveText('First release notes');
    const unified = githubWindow.locator('[data-history-unified]');
    await expect(unified.locator('mark')).toHaveText(['Local Fixture', 'committed']);
    const settings = githubWindow.getByRole('button', { name: 'Diff Settings' });
    await settings.click();
    await githubWindow.getByRole('button', { name: 'Split Diff', exact: true }).click();
    const paired = githubWindow.locator('[data-history-split]').filter({ hasText: '# Local Fixture' });
    await expect(paired.locator('code')).toHaveText(['# Local Fixture', '# committed']);
    await expect(paired.locator('mark')).toHaveText(['Local Fixture', 'committed']);
    await settings.click();
    await githubWindow.getByRole('button', { name: 'Unified Diff', exact: true }).click();
    result.diffModes = true;
    result.historyDetails =
      (await githubWindow.locator('.gh-history-detail').count()) === 1 &&
      (await githubWindow.locator('[data-github-history-diff]').count()) === 1;
    await expect(historyRows.first().locator('.gh-context-trigger')).toHaveCount(0);
    const commitRow = historyRows.first().locator('.gh-history-select');
    const commitMenu = page.getByRole('menu', { name: 'Commit actions', exact: true });
    const copyCommit = commitMenu.getByRole('menuitem', { name: 'Copy SHA', exact: true });
    await commitRow.click({ button: 'right' });
    await expect(copyCommit).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(commitMenu).toHaveCount(0);
    await expect(commitRow).toBeFocused();
    await commitRow.press('Shift+F10');
    await expect(copyCommit).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(commitMenu.getByRole('menuitem', { name: 'Restore this commit', exact: true })).toBeFocused();
    await page.keyboard.press('ArrowUp');
    await expect(copyCommit).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(commitMenu).toHaveCount(0);
    await expect(commitRow).toBeFocused();
    result.historyContextMenu = true;
    await githubWindow.locator('[data-github-tab="changes"]').click();

    await githubWindow.locator('[data-github-branch-menu]').click();
    await githubWindow.getByRole('button', { name: 'New Branch', exact: true }).click();
    await githubWindow.locator('[data-github-new-branch]').fill('feature');
    await githubWindow.locator('[data-github-create-branch]').click();
    await githubWindow.locator('[data-github-notice]').filter({ hasText: 'Created branch feature' }).waitFor();
    await githubWindow.locator('[data-github-branch-select]').selectOption('feature');
    await githubWindow.locator('[data-github-notice]').filter({ hasText: 'Switched to feature' }).waitFor();
    await githubWindow.locator('[data-github-editor]').fill('# dirty branch\\n');
    await githubWindow.locator('[data-github-save]').click();
    await githubWindow.locator('[data-github-notice]').filter({ hasText: 'Saved to OPFS' }).waitFor();
    await githubWindow.locator('[data-github-branch-select]').selectOption('main');
    await githubWindow
      .getByRole('alert')
      .filter({ hasText: 'Uncommitted changes prevent switching branches' })
      .waitFor();
    await githubWindow.getByRole('button', { name: 'Discard and switch' }).click();
    await githubWindow.locator('[data-github-notice]').filter({ hasText: 'Switched to main' }).waitFor();
    result.branchAndDirtyCheckout = (await githubWindow.locator('[data-github-branch-select]').inputValue()) === 'main';

    await session.reloadDesktop();
    await launch('GitHub Desktop');
    const restoredGithub = win('github');
    await restoredGithub.waitFor();
    const restoredSettings = await openAppSettings(page, restoredGithub);
    await restoredSettings.getByRole('tab', { name: 'Appearance' }).click();
    for (const [name, value] of [
      ['Diff Tab Size', '8'],
      ['Date Format', 'yyyy-MM-dd'],
      ['Time Format', 'HH:mm:ss'],
      ['Number Format', '.|,']
    ])
      await expect(restoredSettings.getByRole('combobox', { name })).toHaveValue(value);
    await expect(restoredSettings.getByRole('checkbox', { name: 'Always show worktree list' })).toBeChecked();
    await expect(restoredSettings.getByRole('checkbox', { name: 'Prefer absolute dates over relative' })).toBeChecked();
    await restoredSettings.getByRole('button', { name: 'Cancel' }).click();
    result.applicationSettingsAppearance = true;
    await openRepositoryMenu(restoredGithub);
    result.repositorySurvivesReload = await appears(restoredGithub.locator('[data-project-id^="local-"]'));

    await openRepositoryMenu(restoredGithub, 'local');
    const downloadEvent = page.waitForEvent('download');
    await restoredGithub.locator('[data-github-export]').click();
    const download = await downloadEvent;
    const archive = await readFile(await download.path());
    await restoredGithub.locator('[data-github-import]').setInputFiles({
      name: 'local-roundtrip.zip',
      mimeType: 'application/zip',
      buffer: archive
    });
    await restoredGithub.locator('[data-github-notice]').filter({ hasText: 'Imported local-roundtrip' }).waitFor();
    await openRepositoryMenu(restoredGithub);
    await expect(restoredGithub.locator('[data-project-id^="local-"]')).toHaveCount(2);
    result.archiveRoundTrip = (await restoredGithub.locator('[data-project-id^="local-"]').count()) >= 2;

    await restoredGithub.locator('[data-github-repository-menu]').click();
    await droppedRepository(session, restoredGithub);
    result.droppedRepository = true;

    /* 原文件夹被移走/删除：缺失视图、再次检查、定位与移除（对齐 GitHub Desktop 的 MissingRepository）。 */
    const missingOutput = terminalOutput(session);
    const chooseRepository = async (view, name) => {
      await view.locator('[data-github-repository-menu]').click();
      await view.locator('.gh-repository-menu-row').filter({ hasText: name }).click();
    };
    await chooseRepository(restoredGithub, 'Local Fixture');
    await expect(restoredGithub.locator('[data-github-repository-name]')).toHaveText('Local Fixture');
    /* Vivari 的 sh 词法器不认识反斜杠转义（空格必分词），带空格的路径用双引号 + $HOME。 */
    expect(await missingOutput('mv "$HOME/Documents/GitHub/Local Fixture" "$HOME/Desktop/Local Fixture"')).toBe('');
    await expect.poll(async () => (await diskRow(session, 'Local Fixture'))?.folder).toBe('Desktop');
    await session.reloadDesktop();
    await launch('GitHub Desktop');
    const missingGithub = win('github');
    await missingGithub.waitFor();
    await chooseRepository(missingGithub, 'Local Fixture');
    const missingView = missingGithub.locator('[data-github-missing]');
    await missingView.waitFor();
    await expect(missingView).toContainText('Can\'t find "Local Fixture"');
    await expect(missingView).toContainText('/Documents/GitHub/Local Fixture');
    await expect(missingGithub.locator('[data-github-error]')).toHaveCount(0);
    await missingView.getByRole('button', { name: 'Check again.' }).click();
    await expect(missingView).toBeVisible();
    await missingView.getByRole('button', { name: 'Locate…' }).click();
    const locateDialog = missingGithub.getByRole('dialog', { name: 'Locate Repository', exact: true });
    await locateDialog.getByRole('textbox', { name: 'Local Path', exact: true }).fill('~/Desktop/Local Fixture');
    await locateDialog.getByRole('button', { name: 'Locate', exact: true }).click();
    await expect(locateDialog).toHaveCount(0);
    await expect(missingGithub.locator('[data-github-missing]')).toHaveCount(0);
    await expect(missingGithub.locator('[data-github-repository-name]')).toHaveText('Local Fixture');
    await expect(missingGithub.locator('[data-file-path="README.md"]')).toBeVisible();
    await session.helpers.openTerminal();
    expect(await missingOutput('rm -rf "$HOME/Desktop/Local Fixture"')).toBe('');
    await expect.poll(async () => (await diskRow(session, 'Local Fixture')) === undefined).toBe(true);
    await session.reloadDesktop();
    await launch('GitHub Desktop');
    const goneGithub = win('github');
    await goneGithub.waitFor();
    await chooseRepository(goneGithub, 'Local Fixture');
    await goneGithub.locator('[data-github-missing]').waitFor();
    await expect(goneGithub.locator('[data-github-error]')).toHaveCount(0);
    await goneGithub.locator('[data-github-missing]').getByRole('button', { name: 'Remove', exact: true }).click();
    const removeDialog = goneGithub.getByRole('dialog', { name: 'Remove Repository', exact: true });
    await removeDialog.getByRole('button', { name: 'Remove', exact: true }).click();
    await expect(goneGithub.locator('[data-github-missing]')).toHaveCount(0);
    /* 移除后回到无仓库视图（对齐原版 GitHub Desktop），不自动打开别的仓库。 */
    await expect(goneGithub.locator('[data-github-empty]')).toBeVisible();
    await goneGithub.locator('[data-github-repository-menu]').click();
    await expect(goneGithub.locator('.gh-repository-menu-row').filter({ hasText: 'Local Fixture' })).toHaveCount(0);
    await expect(goneGithub.locator('[data-github-error]')).toHaveCount(0);
    result.missingRepository = true;

    await closeAll();
    await launch('GitHub Desktop');
    const remoteGithub = win('github');
    await openRepositoryMenu(remoteGithub, 'clone');
    await remoteGithub.locator('[data-github-search]').fill(PUBLIC_OWNER);
    await remoteGithub.locator('[data-github-search-submit]').click();
    await remoteGithub.locator(`[data-github-search-result="${PUBLIC_OWNER}/${PUBLIC_REPO}"]`).waitFor();
    result.repositorySearch = (await remoteGithub.locator('[data-github-search-result]').count()) >= 2;
    await remoteGithub.locator(`[data-github-search-result="${PUBLIC_OWNER}/${PUBLIC_REPO}"]`).click();
    await remoteGithub.locator('[data-github-remote-branch]').waitFor();
    await remoteGithub.locator('[data-github-remote-branch]').click();
    await expect(remoteGithub.locator('.gh-branch-select-menu [role="option"]')).toHaveCount(2);
    result.remoteBranchSelection = true;
    await page.keyboard.press('Escape');
    await openRepositoryMenu(remoteGithub, 'clone');
    await remoteGithub.locator('[data-github-repository]').fill(`${PUBLIC_OWNER}/${PUBLIC_REPO}`);
    await remoteGithub.locator('[data-github-open-remote]').click();
    await expect(remoteGithub.locator('[data-github-repository-name]')).toHaveText(`${PUBLIC_OWNER}/${PUBLIC_REPO}`);
    await expect(remoteGithub.getByRole('button', { name: 'Open in Aiao Code', exact: true })).toBeEnabled();
    await page.getByRole('menuitem', { name: 'Repository', exact: true }).click();
    await page.getByRole('menuitem', { name: 'Show in Finder', exact: true }).click();
    const cloneFinder = page.locator('.win[data-app="finder"]:not(.closing)').filter({
      has: page.locator('[data-name="README.md"]')
    });
    await expect(cloneFinder.locator('[data-path] .fx-crumb').last()).toHaveText(PUBLIC_REPO);
    await expect(cloneFinder.locator('[data-path] .fx-crumb').filter({ hasText: /^GitHub$/u })).toHaveCount(1);
    await cloneFinder.getByRole('button', { name: 'Close', exact: true }).click();
    await launch('GitHub Desktop');
    await showRepositoryFiles(remoteGithub);
    await expect(remoteGithub.locator('[data-file-path="src/main.ts"]')).toHaveCount(1);
    result.publicRepositoryOpens = true;

    const sync = remoteGithub.locator('[data-github-sync-action]');
    const syncOptions = remoteGithub.locator('[data-github-sync-options]');
    const expectSync = async (action, label, hasOptions = false) => {
      await expect(sync).toHaveAttribute('data-github-sync-action', action);
      await expect(sync).toHaveAccessibleName(label);
      await expect(sync).toBeEnabled();
      await expect(syncOptions).toHaveCount(hasOptions ? 1 : 0);
    };
    const fetchOption = page
      .getByRole('menu', { name: 'Sync options' })
      .getByRole('menuitem', { name: 'Fetch origin' });
    await expectSync('fetch', 'Fetch origin');
    const publicFixture = repositories.get(`${PUBLIC_OWNER}/${PUBLIC_REPO}`);
    const originalMain = publicFixture.blobs.get('blob-main').toString('utf8');
    const pulledFile = remoteGithub.locator('[data-file-path="src/main.ts"]');
    await pulledFile.click();
    await expect(remoteGithub.locator('[data-github-editor]')).toHaveValue(originalMain);

    const pulledMain = bytes('export const value = 2;\n');
    publicFixture.blobs.set('blob-main-pulled', pulledMain);
    publicFixture.entries.splice(
      0,
      publicFixture.entries.length,
      { path: 'README.md', sha: 'blob-readme', mode: '100644' },
      { path: 'src/main.ts', sha: 'blob-main-pulled', mode: '100644' },
      { path: 'asset.bin', sha: 'blob-asset', mode: '100644' }
    );
    publicFixture.head = 'f'.repeat(40);
    publicFixture.tree = 'pull-tree';
    await sync.click();
    await expectSync('pull', 'Pull origin', true);
    await expect(remoteGithub.locator('[data-github-editor]')).toHaveValue(originalMain);
    await syncOptions.press('ArrowDown');
    await expect(syncOptions).toHaveAttribute('aria-expanded', 'true');
    await expect(fetchOption).toBeFocused();
    await fetchOption.press('Escape');
    await expect(syncOptions).toBeFocused();
    await expect(syncOptions).toHaveAttribute('aria-expanded', 'false');
    await syncOptions.click();
    await fetchOption.click();
    await expectSync('pull', 'Pull origin', true);
    await sync.click();
    await remoteGithub
      .locator('[data-github-notice]')
      .filter({ hasText: `Pulled ${PUBLIC_OWNER}/${PUBLIC_REPO}` })
      .waitFor();
    await expectSync('fetch', 'Fetch origin');
    await showRepositoryFiles(remoteGithub);
    await expect(remoteGithub.locator('[data-github-push]')).toBeEnabled();
    await pulledFile.click();
    await expect(pulledFile).toHaveClass(/selected/);
    const pulledValue = await remoteGithub.locator('[data-github-editor]').inputValue();
    result.remotePullClean = pulledValue === 'export const value = 2;\n';

    await openRepositoryMenu(remoteGithub, 'clone');
    await remoteGithub.locator('[data-github-repository]').fill(`${PUBLIC_OWNER}/${PRIVATE_REPO}`);
    await remoteGithub.locator('[data-github-open-remote]').click();
    await remoteGithub.locator('[data-github-error]').waitFor();
    result.privateRepositoryRequiresAuth =
      (await remoteGithub.locator('[data-github-error]').textContent())?.includes('仓库不存在') === true;

    const accountSettings = await openAppSettings(page, remoteGithub);
    const startOAuth = async () => {
      const button = accountSettings.getByRole('button', { name: 'Sign Into GitHub.com' });
      await expect(button).toBeEnabled();
      await button.focus();
      const [popup] = await Promise.all([context.waitForEvent('page'), button.press('Enter')]);
      await popup.getByRole('link', { name: 'Deny' }).waitFor();
      return popup;
    };
    const cancelled = await startOAuth();
    await cancelled.getByRole('link', { name: 'Deny' }).click();
    await expect(accountSettings.getByRole('alert')).toContainText('已取消 GitHub 授权');
    result.oauthCancel = (await accountSettings.locator('[data-github-account]').count()) === 0;

    const closed = await startOAuth();
    await closed.close();
    await accountSettings.getByRole('button', { name: 'Cancel Sign In' }).click();
    await expect(accountSettings.getByRole('button', { name: 'Sign Into GitHub.com' })).toBeEnabled();
    result.oauthCancelFromSettings = true;

    const successPopup = await startOAuth();
    await successPopup.getByRole('link', { name: 'Authorize' }).click();
    await expect(accountSettings.locator('[data-github-account]')).toHaveText('@desktop-octo');
    await expect(accountSettings.getByText('Desktop Octo', { exact: true })).toBeVisible();
    await accountSettings.getByRole('button', { name: 'Save' }).click();
    await openRepositoryMenu(remoteGithub, 'clone');
    await remoteGithub.locator('[data-github-account]').waitFor();
    result.oauthSuccess =
      (await remoteGithub.locator('[data-github-account]').textContent())?.trim() === 'desktop-octo';

    await openAppSettings(page, remoteGithub);
    await accountSettings.getByRole('button', { name: 'Sign Out' }).click();
    await expect(accountSettings.getByRole('button', { name: 'Sign Into GitHub.com' })).toBeEnabled();
    await accountSettings.getByRole('button', { name: 'Use a Token' }).click();
    const settingsToken = accountSettings.getByLabel('Personal access token');
    await settingsToken.fill(PAT_TOKEN);
    await settingsToken.press('Enter');
    await expect(accountSettings.locator('[data-github-account]')).toHaveText('@desktop-octo');
    await accountSettings.getByRole('button', { name: 'Sign Out' }).click();
    await expect(accountSettings.locator('[data-github-account]')).toHaveCount(0);
    await accountSettings.getByRole('button', { name: 'Cancel', exact: true }).click();
    await openRepositoryMenu(remoteGithub, 'clone');
    result.applicationSettingsAccounts = true;
    await remoteGithub.locator('[data-github-oauth-login]').waitFor();
    exchangeFailure = true;
    const failedExchangePromise = context.waitForEvent('page');
    await remoteGithub.locator('[data-github-oauth-login]').click();
    const failedExchangePopup = await failedExchangePromise;
    await failedExchangePopup.getByRole('link', { name: 'Authorize' }).click();
    await remoteGithub.locator('[data-github-error]').filter({ hasText: '登录凭据无效' }).waitFor();
    result.oauthExchangeFailure = (await remoteGithub.locator('[data-github-account]').count()) === 0;
    exchangeFailure = false;

    await remoteGithub.locator('[data-github-pat]').fill('bad');
    await remoteGithub.locator('[data-github-pat-login]').click();
    await remoteGithub.locator('[data-github-error]').waitFor();
    result.patInvalid = (await remoteGithub.locator('[data-github-account]').count()) === 0;
    await remoteGithub.locator('[data-github-pat]').fill(PAT_TOKEN);
    await remoteGithub.locator('[data-github-pat-login]').click();
    await remoteGithub.locator('[data-github-account]').waitFor();
    result.patSuccess = true;

    await openRepositoryMenu(remoteGithub, 'clone');
    await remoteGithub.locator('[data-github-repository]').fill(`${PUBLIC_OWNER}/${PUBLIC_REPO}`);
    await remoteGithub.locator('[data-github-open-remote]').click();
    await expect(remoteGithub.getByRole('button', { name: 'Open in Aiao Code', exact: true })).toBeEnabled();
    await expect(openedNotice(remoteGithub)).toHaveCount(0);
    await showRepositoryFiles(remoteGithub);
    await remoteGithub.locator('[data-file-path="README.md"]').click();
    await remoteGithub.locator('[data-github-editor]').fill('# remote change\n');
    await remoteGithub.locator('[data-github-save]').click();
    await remoteGithub.getByRole('status').filter({ hasText: 'Saved to OPFS' }).waitFor();
    await expectSync('fetch', 'Fetch origin');
    await stageChangedFile(remoteGithub, 'README.md');
    await remoteGithub.locator('[data-github-commit-message]').fill('Remote fixture change');
    await remoteGithub.locator('[data-github-commit]').click();
    await expectSync('push', 'Push origin', true);
    await sync.click();
    await remoteGithub.locator('[data-github-notice]').filter({ hasText: 'Pushed' }).waitFor();
    await expectSync('fetch', 'Fetch origin');
    const pushed = await readRemoteFiles(session.page, `${PUBLIC_OWNER}/${PUBLIC_REPO}`);
    expect(Buffer.from(pushed['README.md'], 'base64').toString('utf8')).toBe('# remote change\n');
    expect(Buffer.from(pushed['asset.bin'], 'base64')).toEqual(Buffer.from([0, 255, 1, 2]));

    remoteConflict = true;
    await remoteGithub.locator('[data-github-push]').click();
    await remoteGithub.locator('[data-github-error]').filter({ hasText: '远端分支已变化' }).waitFor();
    result.remoteConflict = true;
    remoteConflict = false;

    await remoteGithub.locator('[data-github-branch-menu]').click();
    await remoteGithub.getByRole('button', { name: 'New Branch', exact: true }).click();
    await remoteGithub.locator('[data-github-new-branch]').fill('toolbar-topic');
    await remoteGithub.locator('[data-github-create-branch]').click();
    await expect(remoteGithub.locator('[data-github-notice]')).toHaveText('Created branch toolbar-topic');
    const branchSelect = remoteGithub.locator('[data-github-branch-select]');
    await branchSelect.selectOption('toolbar-topic');
    await expectSync('publish', 'Publish branch', true);
    await syncOptions.click();
    await fetchOption.click();
    await expect(remoteGithub.locator('[data-github-notice]')).toHaveText('No remote branch toolbar-topic');
    await expectSync('publish', 'Publish branch', true);
    await sync.click();
    await expect(remoteGithub.locator('[data-github-notice]')).toHaveText('Published branch toolbar-topic');
    await expectSync('fetch', 'Fetch origin');
    expect(await readRemoteFiles(session.page, `${PUBLIC_OWNER}/${PUBLIC_REPO}`, 'toolbar-topic')).toEqual(pushed);
    const publishedRepo = repositories.get(`${PUBLIC_OWNER}/${PUBLIC_REPO}`);
    expect(publishedRepo.commits.get(publishedRepo.branches.get('toolbar-topic'))?.parents).toEqual([
      publishedRepo.head
    ]);
    await branchSelect.selectOption(MAIN_BRANCH);
    await expect(remoteGithub.locator('[data-github-notice]')).toHaveText(`Switched to ${MAIN_BRANCH}`);
    await expectSync('fetch', 'Fetch origin');
    result.syncToolbar = true;

    apiOffline = true;
    await openRepositoryMenu(remoteGithub, 'clone');
    await remoteGithub.locator('[data-github-repository]').fill(`${PUBLIC_OWNER}/${PUBLIC_REPO}`);
    await remoteGithub.locator('[data-github-open-remote]').click();
    await remoteGithub.locator('[data-github-error]').filter({ hasText: '无法连接 GitHub API' }).waitFor();
    result.networkFailure = true;
    apiOffline = false;

    sessionRevoked = true;
    await expectSync('fetch', 'Fetch origin');
    await sync.click();
    await expect(remoteGithub.locator('[data-github-error]')).toContainText('GitHub 登录已失效，请重新登录');
    const expiredSettings = await openAppSettings(page, remoteGithub);
    await expect(expiredSettings.locator('[data-github-account]')).toHaveCount(0);
    await expect(expiredSettings.getByRole('button', { name: 'Sign Into GitHub.com' })).toBeVisible();
    sessionRevoked = false;
    await expiredSettings.getByRole('button', { name: 'Use a Token' }).click();
    const expiredToken = expiredSettings.getByLabel('Personal access token');
    await expiredToken.fill(PAT_TOKEN);
    await expiredToken.press('Enter');
    await expect(expiredSettings.locator('[data-github-account]')).toHaveText('@desktop-octo');
    await expiredSettings.getByRole('button', { name: 'Save' }).click();
    result.sessionExpired = true;

    await openRepositoryMenu(remoteGithub, 'clone');
    await remoteGithub.locator('[data-github-repository]').fill(`${PUBLIC_OWNER}/${PUBLIC_REPO}`);
    await remoteGithub.locator('[data-github-repository]').press('Enter');
    await remoteGithub
      .locator('[data-github-repository-name]')
      .filter({ hasText: `${PUBLIC_OWNER}/${PUBLIC_REPO}` })
      .waitFor();
    await showRepositoryFiles(remoteGithub);
    await remoteGithub.locator('[data-github-tab="history"]').focus();
    await remoteGithub.locator('[data-github-tab="history"]').press('Enter');
    await remoteGithub.locator('.gh-history').waitFor();
    await remoteGithub.locator('[data-github-tab="changes"]').focus();
    await remoteGithub.locator('[data-github-tab="changes"]').press('Enter');
    await remoteGithub.locator('[data-file-path="README.md"]').focus();
    await remoteGithub.locator('[data-file-path="README.md"]').press('Enter');
    await remoteGithub.locator('[data-github-editor]').fill('# keyboard change\n');
    await remoteGithub.locator('[data-github-save]').focus();
    await expect(remoteGithub.locator('[data-github-save]')).toBeEnabled();
    await remoteGithub.locator('[data-github-save]').press('Enter');
    await remoteGithub.locator('[data-github-notice]').filter({ hasText: 'Saved to OPFS' }).waitFor();
    const stageCheckbox = changedFileCheckbox(remoteGithub, 'README.md');
    await expect(stageCheckbox).toBeEnabled();
    await stageCheckbox.focus();
    await stageCheckbox.press('Space');
    await expect(stageCheckbox).toBeChecked();
    await expect(stageCheckbox).toBeEnabled();
    const changedFile = remoteGithub.locator('[data-file-path="README.md"]');
    await expect(changedFile).toBeEnabled();
    await changedFile.focus();
    await changedFile.press('Enter');
    await remoteGithub.locator('[data-github-diff]').waitFor();
    await remoteGithub.locator('[data-github-diff] button[aria-label="Close diff"]').focus();
    await remoteGithub.locator('[data-github-diff] button[aria-label="Close diff"]').press('Enter');
    await remoteGithub.locator('[data-github-commit-message]').fill('Keyboard fixture commit');
    const commitButton = remoteGithub.locator('[data-github-commit]');
    await expect(commitButton).toBeEnabled();
    await commitButton.focus();
    await commitButton.press('Enter');
    await remoteGithub.locator('[data-github-notice]').filter({ hasText: 'Committed' }).waitFor();
    result.keyboardPath = true;

    await page.getByRole('menuitem', { name: 'Repository', exact: true }).click();
    await page.getByRole('menuitem', { name: 'Open in Terminal', exact: true }).click();
    await expect(win('terminal')).toHaveCount(1);
    const outputOf = terminalOutput(session);
    expect(await session.helpers.runInShell('pwd', /\/Documents\/GitHub\/public/)).toBe(true);
    const remotes = await outputOf('git remote -v');
    expect(remotes).toContain('origin');
    expect(remotes).toContain('https://github.com/octo/public.git');
    result.clonedRepositoryInTerminal = true;
    expect(await outputOf('cd ~/Documents/GitHub/drop-fixture')).toBe('');
    expect(await outputOf(`git remote add origin https://github.com/${PUBLIC_OWNER}/${PUBLIC_REPO}.git`)).toBe('');
    expect(await outputOf('git push origin topic')).toBe('Pushed to origin');
    const topic = await readRemoteFiles(session.page, `${PUBLIC_OWNER}/${PUBLIC_REPO}`, 'topic');
    expect(topic).toEqual({ 'tracked.txt': Buffer.from('committed\n').toString('base64') });
    expect(await readRemoteFiles(session.page, `${PUBLIC_OWNER}/${PUBLIC_REPO}`)).toEqual(pushed);
    expect(await session.helpers.runInShell('git status --short', /MM\s+tracked\.txt/)).toBe(true);
    result.remotePush = true;
    result.workerFailureCoveredByUnitTests = true;

    await terminalRoundTrip(session);
    result.terminalRoundTrip = true;
    await closeAll();
    return { github: result };
  }
};
