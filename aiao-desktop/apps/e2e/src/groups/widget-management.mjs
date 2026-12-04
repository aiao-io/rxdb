import { expect as playwrightExpect } from 'playwright/test';

import { traced } from '../harness/host-calls.mjs';

const expect = playwrightExpect.configure({ timeout: 15_000 });

/** 桌面小组件管理（ADESK-US-216）：右键移除、编辑模式、小组件库、拖拽换序与持久化。 */
export const widgetManagement = {
  name: 'widget-management',
  description: '桌面小组件右键移除、编辑小组件模式、小组件库加回与拖拽换序',
  keys: [
    'widgetManagement.initialOrder',
    'widgetManagement.removeViaContextMenu',
    'widgetManagement.editModeOpens',
    'widgetManagement.galleryAddsBack',
    'widgetManagement.dragReorders',
    'widgetManagement.doneExitsEditMode',
    'widgetManagement.reloadKeepsOrder'
  ],
  async run(session) {
    const { page, helpers } = session;
    const result = traced('widget-management', { widgetManagement: {} });
    const checks = result.widgetManagement;
    await session.openDesktop();
    await helpers.closeAll();
    const desktop = page.locator('#desktop');
    const order = () =>
      page.locator('#dwidgets .wgt-slot').evaluateAll(slots => slots.map(slot => slot.dataset.widget));

    await expect(page.locator('#dwidgets .wgt-slot')).toHaveCount(3);
    checks.initialOrder = (await order()).join(',') === 'calendar,weather,stocks';

    /* 右键小组件 → Remove Widget：该小组件消失，其余顺序不变。 */
    await page.locator('#dwidgets [data-widget="stocks"]').click({ button: 'right' });
    await page.getByRole('menuitem', { name: 'Remove Widget', exact: true }).click();
    await expect(page.locator('#dwidgets .wgt-slot')).toHaveCount(2);
    checks.removeViaContextMenu = (await order()).join(',') === 'calendar,weather';

    /* 桌面右键 → Edit Widgets…：抖动（editing 类）、移除按钮与小组件库出现。 */
    await desktop.click({ button: 'right', position: { x: 420, y: 420 } });
    await page.getByRole('menuitem', { name: 'Edit Widgets…', exact: true }).click();
    await expect(page.locator('#dwidgets .wgt-remove')).toHaveCount(2);
    await expect(page.locator('#dwidgets .wgt-slot.editing')).toHaveCount(2);
    await expect(page.locator('.wg-gallery')).toBeVisible();
    checks.editModeOpens = true;

    /* 库中加回 stocks：追加到末尾，卡片按钮变「已添加」并禁用。 */
    const stocksCard = page.locator('.wg-gallery .wg-card', { hasText: 'Stocks' });
    await expect(stocksCard.locator('.wg-add')).toBeEnabled();
    await stocksCard.locator('.wg-add').click();
    await expect(page.locator('#dwidgets .wgt-slot')).toHaveCount(3);
    checks.galleryAddsBack = (await order()).join(',') === 'calendar,weather,stocks';
    await expect(stocksCard.locator('.wg-add')).toBeDisabled();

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
    await page.locator('.wg-gallery .wg-done').click();
    await expect(page.locator('.wg-gallery')).toHaveCount(0);
    await expect(page.locator('#dwidgets .wgt-remove')).toHaveCount(0);
    const doneExited = (await page.locator('#dwidgets .wgt-slot.editing').count()) === 0;

    await desktop.click({ button: 'right', position: { x: 420, y: 420 } });
    await page.getByRole('menuitem', { name: 'Edit Widgets…', exact: true }).click();
    await expect(page.locator('.wg-gallery')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('.wg-gallery')).toHaveCount(0);
    const escExited = true;

    await desktop.click({ button: 'right', position: { x: 420, y: 420 } });
    await page.getByRole('menuitem', { name: 'Edit Widgets…', exact: true }).click();
    await expect(page.locator('.wg-gallery')).toBeVisible();
    await desktop.click({ position: { x: 640, y: 380 } });
    await expect(page.locator('.wg-gallery')).toHaveCount(0);
    checks.doneExitsEditMode = doneExited && escExited;

    /* 刷新后可见性与顺序保留（RxDB 异步恢复，poll 到落定）。 */
    await page.reload();
    await expect(page.locator('#desktop')).toBeVisible();
    await expect(page.locator('#dwidgets .wgt-slot')).toHaveCount(3);
    await expect.poll(async () => (await order()).join(',')).toBe('calendar,stocks,weather');
    checks.reloadKeepsOrder = true;
    return result;
  }
};
