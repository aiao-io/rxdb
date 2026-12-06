import { expect } from 'playwright/test';

const FILE = 'Touch menu sample.txt';
const FIXTURE = { name: FILE, mimeType: 'text/plain', buffer: Buffer.from('Touch context menu') };

async function point(locator, align = 0.5) {
  await locator.scrollIntoViewIfNeeded();
  await expect(locator).toBeInViewport();
  const box = await locator.boundingBox();
  if (!box) throw new Error('Missing long-press target');
  return { x: box.x + box.width * align, y: box.y + box.height * align };
}

function blankDesktopPoint(desktop) {
  return desktop.evaluate(node => {
    const { left, top, right, bottom } = node.getBoundingClientRect();
    for (let y = top + 20; y < bottom - 20; y += 24) {
      for (let x = left + 20; x < right - 20; x += 24) {
        if (document.elementFromPoint(x, y) === node) return { x, y };
      }
    }
    throw new Error('No uncovered desktop background');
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
    'mobileContextMenus.shell'
  ],
  async run(session) {
    const { page, context, helpers } = session;
    await session.openDesktop();
    const cdp = await context.newCDPSession(page);
    const send = (type, touchPoints = []) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
    const sheet = page.locator('.touch-menu-sheet:not(.out)');
    const hold = async (location, name) => {
      await send('touchStart', [await location]);
      await expect(sheet).toHaveAccessibleName(name);
      await expect(sheet).toBeVisible();
      await send('touchEnd');
      await expect(sheet).toHaveCount(1);
    };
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
    await hold(blankDesktopPoint(desktop), 'Desktop');
    await expect(sheet.getByRole('menuitem', { name: 'New Folder', exact: true })).toBeVisible();
    await dismiss('桌面空白处');
    await hold(point(page.locator('#dock .di[data-app="finder"]')), 'Finder');
    await expect(finder).toHaveCount(0);
    await sheet.getByRole('menuitem', { name: 'New Window', exact: true }).tap();
    await expect(finder).toBeVisible();
    await expect(sheet).toHaveCount(0);
    await cdp.detach();

    return { mobileContextMenus: { finderViews: true, fileActions: true, drag: true, shell: true } };
  }
};
