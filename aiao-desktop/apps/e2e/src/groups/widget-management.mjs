import { expect as playwrightExpect } from 'playwright/test';

import { traced } from '../harness/host-calls.mjs';

const expect = playwrightExpect.configure({ timeout: 15_000 });

/** 桌面小组件管理（ADESK-US-216）：右键移除、编辑模式、小组件库、拖拽换序与持久化。 */
export const widgetManagement = {
  name: 'widget-management',
  description: '桌面小组件右键移除、编辑小组件模式、小组件库加回与拖拽换序',
  keys: [
    'widgetManagement.initialOrder',
    'widgetManagement.desktopGlass',
    'widgetManagement.removeViaContextMenu',
    'widgetManagement.editModeOpens',
    'widgetManagement.galleryLayout',
    'widgetManagement.galleryFindsWidgets',
    'widgetManagement.galleryAddsBack',
    'widgetManagement.galleryDragsToDesktop',
    'widgetManagement.dragReorders',
    'widgetManagement.doneExitsEditMode',
    'widgetManagement.reloadKeepsOrder'
  ],
  async run(session) {
    const { page, helpers } = session;
    const result = traced('widget-management', { widgetManagement: {} });
    const checks = result.widgetManagement;
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await session.openDesktop();
    await helpers.closeAll();
    const desktop = page.locator('#desktop');
    const slots = desktop.locator('.wgt-slot');
    const gallery = page.getByRole('region', { name: 'Edit Widgets…' });
    const openGallery = async () => {
      await desktop.click({ button: 'right', position: { x: 420, y: 180 } });
      await page.getByRole('menuitem', { name: 'Edit Widgets…', exact: true }).click();
      await expect(gallery).toBeVisible();
    };
    const order = () => slots.evaluateAll(items => items.map(slot => slot.dataset.widget));

    await expect(slots).toHaveCount(3);
    checks.initialOrder = (await order()).join(',') === 'calendar,weather,stocks';
    checks.desktopGlass = await slots.locator('.wgt').evaluateAll(cards => {
      const root = document.documentElement;
      const initialTheme = root.dataset.theme;
      const hasGlass = (theme, tint) => {
        root.dataset.theme = theme;
        return (
          cards.length === 3 &&
          cards.every(card => {
            const { backgroundColor, backdropFilter } = getComputedStyle(card);
            return backgroundColor === tint && backdropFilter.includes('blur(');
          })
        );
      };
      try {
        return hasGlass('light', 'rgba(255, 255, 255, 0.54)') && hasGlass('dark', 'rgba(30, 30, 32, 0.6)');
      } finally {
        root.dataset.theme = initialTheme;
      }
    });

    /* 右键小组件 → Remove Widget：该小组件消失，其余顺序不变。 */
    await page.locator('#dwidgets [data-widget="stocks"]').click({ button: 'right' });
    await page.getByRole('menuitem', { name: 'Remove Widget', exact: true }).click();
    await expect(slots).toHaveCount(2);
    checks.removeViaContextMenu = (await order()).join(',') === 'calendar,weather';

    await openGallery();
    await expect(desktop.locator('.wgt-remove')).toHaveCount(2);
    await expect(desktop.locator('.wgt-slot.editing')).toHaveCount(2);
    await expect(page.locator('#dockwrap')).toBeHidden();
    checks.editModeOpens = true;

    await expect(gallery.getByRole('button', { name: 'All Widgets' })).toHaveAttribute('aria-pressed', 'true');
    const results = gallery.locator('.wg-results');
    const suggestions = results.locator('.wg-suggestions');
    await expect(suggestions.locator('[data-preview]')).toHaveCount(3);
    const geometry = await gallery.evaluate(panel => {
      const bounds = panel.getBoundingClientRect();
      const sidebar = panel.querySelector('.wg-sidebar').getBoundingClientRect();
      const scroller = panel.querySelector('.wg-results');
      const results = scroller.getBoundingClientRect();
      const suggestions = scroller.querySelector('.wg-suggestions');
      const rightInset = () => results.right - suggestions.getBoundingClientRect().right;
      const nativeInset = rightInset();
      scroller.style.scrollbarGutter = 'stable';
      const classicInset = rightInset();
      scroller.style.removeProperty('scrollbar-gutter');
      const desktopWidgets = document.querySelector('#dwidgets').getBoundingClientRect();
      return {
        bottom: window.innerHeight - bounds.bottom,
        width: bounds.width,
        columns: sidebar.right <= results.left && sidebar.top === results.top,
        uncovered: bounds.left > desktopWidgets.right,
        backdrop: getComputedStyle(panel).backdropFilter,
        padding: Number.parseFloat(getComputedStyle(panel).getPropertyValue('--wg-padding')),
        nativeInset,
        classicInset
      };
    });
    expect(geometry.bottom).toBeCloseTo(0);
    expect(geometry.width).toBeGreaterThan(920);
    expect(geometry.columns && geometry.uncovered).toBe(true);
    expect(geometry.backdrop).toContain('blur(');
    expect(geometry.nativeInset).toBeCloseTo(geometry.padding, 0);
    expect(geometry.classicInset).toBeCloseTo(geometry.padding, 0);
    await results.hover();
    await page.mouse.wheel(0, 240);
    await expect.poll(() => results.evaluate(scroller => scroller.scrollTop)).toBeGreaterThan(0);
    checks.galleryLayout = true;

    const search = gallery.getByRole('searchbox', { name: 'Search Widgets' });
    await expect(search).toBeFocused();
    await search.fill('  STOCK  ');
    await expect(gallery.getByRole('button', { name: 'Calendar', exact: true })).toHaveCount(0);
    const stocksCard = gallery.getByRole('button', { name: 'Add Stocks widget' });
    await expect(stocksCard).toBeVisible();
    await search.fill('nothing matches');
    await expect(gallery.getByRole('status')).toHaveText('No widgets found');
    await gallery.getByRole('button', { name: 'Clear Search' }).click();
    const stocksCategory = gallery.getByRole('button', { name: 'Stocks', exact: true });
    await stocksCategory.click();
    await expect(stocksCategory).toHaveAttribute('aria-pressed', 'true');
    await expect(gallery.locator('[data-preview]')).toHaveCount(1);
    checks.galleryFindsWidgets = true;

    await stocksCard.click();
    await expect(slots).toHaveCount(3);
    await expect(gallery.getByRole('button', { name: 'Stocks widget added' })).toBeDisabled();
    checks.galleryAddsBack = (await order()).join(',') === 'calendar,weather,stocks';

    await desktop.getByRole('button', { name: 'Remove Stocks widget' }).click();
    await expect(slots).toHaveCount(2);
    await stocksCard.dragTo(desktop, { targetPosition: { x: 450, y: 180 } });
    await expect(slots).toHaveCount(3);
    checks.galleryDragsToDesktop = (await order()).join(',') === 'calendar,weather,stocks';

    /* 拖拽 weather 越过 stocks 中点换到末尾。 */
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    const veil = page.locator('#dwidgets [data-widget="weather"] .wgt-veil');
    const box = await veil.boundingBox();
    if (!box) throw new Error('weather veil 没有可测量的位置');
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2 + 320, { steps: 12 });
    await page.mouse.up();
    checks.dragReorders = (await order()).join(',') === 'calendar,stocks,weather';

    /* 退出编辑模式的三条路径：Done 按钮、Esc、点桌面空白。 */
    await gallery.getByRole('button', { name: 'Done' }).click();
    await expect(gallery).toHaveCount(0);
    await expect(page.locator('#dwidgets .wgt-remove')).toHaveCount(0);
    await expect(page.locator('#dockwrap')).toBeVisible();
    const doneExited = (await page.locator('#dwidgets .wgt-slot.editing').count()) === 0;

    await openGallery();
    await page.keyboard.press('Escape');
    await expect(gallery).toHaveCount(0);
    const escExited = true;

    await openGallery();
    await desktop.click({ position: { x: 640, y: 180 } });
    await expect(gallery).toHaveCount(0);
    checks.doneExitsEditMode = doneExited && escExited;

    /* 刷新后可见性与顺序保留（AiaoRx 异步恢复，poll 到落定）。 */
    await page.reload();
    await expect(page.locator('#desktop')).toBeVisible();
    await expect(slots).toHaveCount(3);
    await expect.poll(async () => (await order()).join(',')).toBe('calendar,stocks,weather');
    checks.reloadKeepsOrder = true;
    return result;
  }
};
