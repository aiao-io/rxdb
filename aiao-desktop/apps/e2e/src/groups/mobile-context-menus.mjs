import { expect } from 'playwright/test';

const FILE = 'Touch menu sample.txt';
const FIXTURE = { name: FILE, mimeType: 'text/plain', buffer: Buffer.from('Touch context menu') };

async function point(locator, align = 0.5) {
  await expect(locator).toBeVisible();
  await locator.scrollIntoViewIfNeeded();
  await expect(locator).toBeInViewport();
  const box = await locator.boundingBox();
  if (!box) throw new Error('Missing long-press target');
  return { x: box.x + box.width * align, y: box.y + box.height * align };
}

function surfacePoint(surface) {
  return surface.evaluate(node => {
    const { left, top, right, bottom } = node.getBoundingClientRect();
    for (let y = Math.max(top, 0) + 3; y < Math.min(bottom, innerHeight) - 3; y += 7) {
      for (let x = Math.max(left, 0) + 3; x < Math.min(right, innerWidth) - 3; x += 7) {
        if (document.elementFromPoint(x, y) === node) return { x, y };
      }
    }
    throw new Error(`No uncovered point on ${node.id}`);
  });
}

export const mobileContextMenus = {
  name: 'mobile-context-menus',
  description: '触屏长按与移动操作菜单：Finder、桌面和 Dock',
  context: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' },
  keys: [
    'mobileContextMenus.finderViews',
    'mobileContextMenus.fileActions',
    'mobileContextMenus.drag',
    'mobileContextMenus.shell',
    'mobileContextMenus.shellSurfaces',
    'mobileContextMenus.appMenus',
    'mobileContextMenus.github'
  ],
  async run(session) {
    const { page, context, helpers } = session;
    await session.openDesktop();
    const cdp = await context.newCDPSession(page);
    const send = (type, touchPoints = []) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
    const sheet = page.locator('.touch-menu-sheet:not(.out)');
    const hold = async (location, name, menu = sheet) => {
      await send('touchStart', [await location]);
      await expect(menu).toBeVisible();
      if (name) await expect(menu).toHaveAccessibleName(name);
      await send('touchEnd');
      await expect(menu).toHaveCount(1);
    };
    const command = id => sheet.locator(`[data-act="${id}"]`);
    const dismiss = async label => {
      await page.keyboard.press('Escape');
      await expect(sheet, `Esc 关闭 ${label} 的操作菜单`).toHaveCount(0);
    };

    const finder = helpers.win('finder');
    await finder.locator('input[type=file]').setInputFiles(FIXTURE);
    const file = finder.locator(`[role="option"][data-name="${FILE}"]`);
    const fileActions = finder.getByRole('button', { name: 'File Actions', exact: true });
    const view = finder.getByRole('combobox', { name: 'View', exact: true });
    const switchView = async (mode, content) => {
      await view.selectOption(mode);
      await expect(finder.locator(content).first()).toBeVisible();
    };
    await switchView('icon', '.fv-icon');
    await file.tap();
    await expect(fileActions).toBeVisible();
    await expect(sheet).toHaveCount(0);

    for (const [mode, content] of [
      ['icon', '.fv-icon'],
      ['list', '.fv-list'],
      ['column', '.fv-col'],
      ['gallery', '.fv-gal']
    ]) {
      await switchView(mode, content);
      await hold(point(file), FILE);
      await expect(sheet.getByRole('menuitem', { name: 'Open', exact: true })).toBeFocused();
      await expect(page.locator('.win[data-app="textedit"]')).toHaveCount(0);
      await dismiss(mode);
    }
    await switchView('icon', '.fv-icon');
    await hold(point(file), FILE);
    await sheet.getByRole('menuitem', { name: 'Open With', exact: true }).tap();
    await expect(sheet.getByRole('menu', { name: 'Open With', exact: true })).toBeVisible();
    await sheet.getByRole('menuitem', { name: 'Back', exact: true }).tap();
    await expect(sheet.getByRole('menu', { name: 'Open With', exact: true })).toHaveCount(0);
    await expect(sheet.getByRole('menuitem', { name: 'Open With', exact: true })).toBeFocused();
    const commandIds = await sheet
      .locator('.mi[data-act]')
      .evaluateAll(commands => commands.map(item => item.dataset.act));
    await dismiss('返回上一级后的文件');
    await fileActions.tap();
    await expect(sheet).toHaveAccessibleName(FILE);
    await expect(fileActions).toHaveAttribute('aria-expanded', 'true');
    await dismiss('文件操作按钮');
    await expect(fileActions).toBeFocused();
    await file.click({ button: 'right' });
    const mouseMenu = page.locator('app-menu-list.pop:not(.out, .touch-menu-sheet)');
    await expect(mouseMenu).toBeVisible();
    expect(
      await mouseMenu.locator('.mi[data-act]').evaluateAll(commands => commands.map(item => item.dataset.act))
    ).toEqual(commandIds);
    await page.keyboard.press('Escape');
    await expect(mouseMenu).toHaveCount(0);
    await fileActions.tap();
    await sheet.getByRole('menuitem', { name: 'Get Info', exact: true }).tap();
    await expect(page.locator('app-info-panel [data-info-panel]')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('app-info-panel [data-info-panel]')).toHaveCount(0);
    await hold(point(finder.locator('.fx-body'), 0.95), await finder.locator('[data-title]').textContent());
    await expect(sheet.getByRole('menuitem', { name: 'New Folder', exact: true })).toBeVisible();
    await dismiss('Finder 空白处');

    const drag = await point(file);
    await send('touchStart', [drag]);
    await send('touchMove', [{ x: drag.x + 5, y: drag.y }]);
    await send('touchMove', [{ x: drag.x + 38, y: drag.y + 26 }]);
    await page.waitForTimeout(550);
    await expect(sheet).toHaveCount(0);
    await send('touchEnd');
    await expect(sheet).toHaveCount(0);

    await helpers.closeAll();
    const desktop = page.locator('#desktop');
    await desktop.drop({ files: FIXTURE });
    await hold(point(desktop.locator(`[data-id="file:${FILE}"]`)), FILE);
    await expect(sheet.getByRole('menuitem', { name: 'Open', exact: true })).toBeVisible();
    await dismiss('桌面图标');
    await hold(surfacePoint(desktop), 'Desktop');
    await expect(sheet.getByRole('menuitem', { name: 'New Folder', exact: true })).toBeVisible();
    await dismiss('桌面空白处');
    await hold(point(page.locator('#dock .di[data-app="finder"]')), 'Finder');
    await expect(finder).toHaveCount(0);
    await sheet.getByRole('menuitem', { name: 'New Window', exact: true }).tap();
    await expect(finder).toBeVisible();
    await expect(sheet).toHaveCount(0);

    await helpers.closeAll();
    await hold(surfacePoint(page.locator('#menubar')), 'Menu bar');
    await expect(command('a')).toBeVisible();
    await dismiss('菜单栏');
    await hold(surfacePoint(page.locator('#dock')), 'Dock actions');
    await expect(command('pos')).toBeVisible();
    await dismiss('Dock 空白处');
    const widget = desktop.locator('[data-widget="calendar"]');
    await hold(point(widget), 'Calendar');
    await expect(command('ew')).toBeVisible();
    await dismiss('桌面小组件');
    await page.locator('#dock .di[data-app="launchpad"]').tap();
    const launchpad = page.locator('#lpad:not(.out)');
    await launchpad.locator('[data-lq]').fill('Notes');
    await hold(point(launchpad.locator('[data-app="notes"]')), 'Notes');
    await expect(sheet.locator('.mi').first()).toBeVisible();
    await expect(helpers.win('notes')).toHaveCount(0);
    await dismiss('启动台应用');
    await page.keyboard.press('Escape');
    await expect(launchpad).toHaveCount(0);

    const appMenu = async (name, app, selector, action, prepare) => {
      await helpers.closeAll();
      await helpers.launch(name);
      const window = helpers.win(app);
      if (prepare) await prepare(window);
      await hold(point(window.locator(selector).first()));
      await expect(command(action), `${name} 的菜单项 ${action}`).toBeVisible();
      await dismiss(name);
      return window;
    };

    await appMenu('Notes', 'notes', '[data-id][data-touch-context-menu]', 'p');
    await appMenu('Mail', 'mail', '[data-mail-id]', 'r');
    await appMenu('Messages', 'messages', '[data-touch-context-menu]', 'd');
    await appMenu('Contacts', 'contacts', '.sbar [data-touch-context-menu]', 'd');
    const contacts = helpers.win('contacts');
    await hold(point(contacts.locator('[data-cbody2]')));
    await expect(command('d')).toBeVisible();
    await dismiss('联系人卡片');
    await appMenu('Stocks', 'stocks', '.si', 'sel');
    await appMenu('Reminders', 'reminders', '[data-ri]', 'x');
    await appMenu('Music', 'music', '.mu-song', 'p', window => window.locator('[data-mv="Songs"]').tap());
    await appMenu('Photos', 'photos', '[data-pi]', 'f');
    await helpers.closeAll();
    await helpers.launch('Maps');
    const mapWindow = helpers.win('maps');
    const map = mapWindow.locator('[data-map]');
    await expect(map).toBeVisible();
    await expect(mapWindow).not.toHaveClass(/\bopening\b/);
    const mapPoint = await surfacePoint(map);
    await hold(mapPoint, 'Map actions');
    await expect(command('pin')).toBeVisible();
    await dismiss('地图');
    await send('touchStart', [mapPoint]);
    await send('touchMove', [{ x: mapPoint.x + 16, y: mapPoint.y }]);
    await page.waitForTimeout(550);
    await expect(sheet).toHaveCount(0);
    await send('touchEnd');
    const safari = await appMenu('Safari', 'safari', '.sf-tab', 'nt', window =>
      window.getByRole('button', { name: 'New Tab', exact: true }).tap()
    );
    const address = safari.getByRole('combobox', { name: 'Search or enter website name' });
    await send('touchStart', [await point(address)]);
    await page.waitForTimeout(550);
    await expect(sheet).toHaveCount(0);
    await send('touchEnd');

    await helpers.closeAll();
    await helpers.openTerminal();
    const terminal = helpers.win('terminal');
    await hold(point(terminal.locator('.tm-tab').first()));
    await expect(command('rn')).toBeVisible();
    await dismiss('终端标签页');
    await hold(point(terminal.locator('.xterm-screen').first()));
    await expect(command('c')).toBeVisible();
    await dismiss('终端内容');

    const setup =
      'mkdir -p menu-repo && cd menu-repo && git init && echo start > note.txt && git add note.txt && git commit -m initial && echo changed >> note.txt && open -a "GitHub Desktop" .';
    expect(await helpers.runInShell(setup, /\[main [0-9a-f]+\] initial/)).toBe(true);
    const github = helpers.win('github');
    const changedFile = github.locator('[data-file-path="note.txt"]');
    const githubSheet = page.getByRole('dialog', { name: 'note.txt', exact: true });
    await hold(point(changedFile), 'note.txt', githubSheet);
    await expect(githubSheet.getByRole('button', { name: 'Copy path', exact: true })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(githubSheet).toHaveCount(0);
    await expect(changedFile).toBeFocused();
    await github.locator('[data-github-branch-menu]').tap();
    const branch = github.locator('.gh-branch-row button[data-touch-context-menu]').filter({ hasText: 'main' });
    const branchSheet = page.getByRole('dialog', { name: 'main', exact: true });
    await hold(point(branch), 'main', branchSheet);
    await expect(branchSheet.getByRole('button', { name: 'Copy branch name', exact: true })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(branchSheet).toHaveCount(0);
    await expect(branch).toBeFocused();
    await github.getByRole('button', { name: 'Close branch menu', exact: true }).press('Escape');
    await expect(github.locator('[data-github-branch-menu-popup]')).toHaveCount(0);
    await github.getByRole('tab', { name: 'History' }).tap();
    await hold(point(github.locator('.gh-commit-row').first()));
    await expect(command('copy-sha')).toBeVisible();
    await dismiss('GitHub 提交');
    await cdp.detach();

    return {
      mobileContextMenus: {
        finderViews: true,
        fileActions: true,
        drag: true,
        shell: true,
        shellSurfaces: true,
        appMenus: true,
        github: true
      }
    };
  }
};
