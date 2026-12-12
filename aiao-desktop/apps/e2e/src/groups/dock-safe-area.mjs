import { expect } from 'playwright/test';

const SAFE_TOP = 59;
const SAFE_BOTTOM = 34;
const DOCK_GAP = 6;

export const dockSafeArea = {
  name: 'dock-safe-area',
  description: '主屏幕启动时的菜单栏与状态栏背景、顶部与底部安全区、启动台分页与窗口缩放',
  engines: ['chromium'],
  context: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' },
  keys: [
    'dockSafeArea.regularGap',
    'dockSafeArea.safeGap',
    'dockSafeArea.launchpadClearsDock',
    'dockSafeArea.zoomClearsDock',
    'dockSafeArea.hidesOffscreen',
    'dockSafeArea.revealsFromSafeEdge',
    'menubarSafeArea.controlsBelowStatusBar',
    'menubarSafeArea.statusBarMatchesMenu',
    'menubarSafeArea.zoomClearsMenu'
  ],
  async run(session) {
    const { context, page, helpers } = session;
    await context.addInitScript(() => Object.defineProperty(navigator, 'standalone', { value: true }));
    const cdp = await context.newCDPSession(page);
    await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: SAFE_TOP } });
    await session.openDesktop();
    const dock = page.locator('#dock');
    const bottomGap = () => dock.evaluate(node => innerHeight - node.getBoundingClientRect().bottom);
    const result = { regularGap: (await bottomGap()) === DOCK_GAP };

    await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: SAFE_TOP, bottom: SAFE_BOTTOM } });
    const menubar = page.locator('#menubar');
    const menuTop = () => menubar.locator('.apple').evaluate(node => node.getBoundingClientRect().top);
    await expect.poll(menuTop, { message: '菜单按钮应位于顶部系统安全区下方' }).toBe(SAFE_TOP);
    const menubarSafeArea = {
      controlsBelowStatusBar: true,
      statusBarMatchesMenu: await menubar.evaluate(node => {
        const background = getComputedStyle(node).backgroundColor;
        return (
          node.getBoundingClientRect().top === 0 &&
          background === 'rgb(16, 27, 50)' &&
          getComputedStyle(document.documentElement).backgroundColor === background
        );
      })
    };
    await expect.poll(bottomGap, { message: 'Dock 应在系统安全区上方留出 6px' }).toBe(SAFE_BOTTOM + DOCK_GAP);
    result.safeGap = true;

    await dock.locator('[data-app="launchpad"]').tap();
    const dots = page.locator('#lpad:not(.out) .dots');
    result.launchpadClearsDock = await dots.evaluate(
      node => node.getBoundingClientRect().bottom <= document.getElementById('dock').getBoundingClientRect().top
    );
    await page.keyboard.press('Escape');

    const finder = helpers.win('finder');
    await finder.locator('.tl .f').click({ modifiers: ['Alt'] });
    await expect(finder).toHaveClass(/\bzoomed\b/);
    const zoom = await finder.evaluate(async node => {
      await Promise.all(node.getAnimations().map(animation => animation.finished));
      const box = node.getBoundingClientRect();
      return {
        clearsDock: box.bottom <= document.getElementById('dock').getBoundingClientRect().top,
        clearsMenu: box.top >= document.getElementById('menubar').getBoundingClientRect().bottom
      };
    });
    result.zoomClearsDock = zoom.clearsDock;
    menubarSafeArea.zoomClearsMenu = zoom.clearsMenu;

    await dock.locator('[data-app="settings"]').click();
    await page.locator('[data-sec="dock"]').click();
    await page.locator('[data-k="autohide"]').click();
    await expect
      .poll(() => dock.evaluate(node => node.getBoundingClientRect().top - innerHeight))
      .toBeGreaterThanOrEqual(0);
    result.hidesOffscreen = true;

    await page.mouse.move(195, 844 - SAFE_BOTTOM - 2);
    await expect.poll(bottomGap).toBe(SAFE_BOTTOM + DOCK_GAP);
    result.revealsFromSafeEdge = true;
    return { dockSafeArea: result, menubarSafeArea };
  }
};
