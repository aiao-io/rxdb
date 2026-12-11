import { expect, test, type Page } from '@playwright/test';
import { roleFixture } from '../fixtures.js';
import { bilingual, enterWorkbench, login } from '../support/index.js';

/**
 * 顶栏右侧的检查更新（同步组）、在线成员与通知铃铛是外壳登记的顶栏部件（D-26 修订，2026-12-10）：
 * 在偏好「布局」页签的「顶栏部件」列表里与平台部件一起排序，都不可隐藏；拖动与页签栏是同一个效果（原位留虚线占位、相邻项滑动让位）。
 * 用例按部件键与 testid 定位，不依赖界面文案，中英文各跑一遍。
 */

/** 顶栏部件区里各部件的键，按页面上的顺序。 */
const headerOrder = (page: Page) =>
  page
    .getByRole('banner')
    .locator('[data-testid="admin-widgets"] > [data-widget]')
    .evaluateAll(nodes => nodes.map(node => (node as HTMLElement).dataset['widget']));

/** 偏好里「顶栏部件」列表（可见部分）的各行，按列表顺序。 */
const listOrder = (page: Page) =>
  page
    .getByTestId('pref-widgets')
    .locator('ul')
    .first()
    .locator('> li')
    .evaluateAll(nodes => nodes.map(node => (node as HTMLElement).dataset['testid']?.replace('pref-widget-', '')));

async function openWidgetList(page: Page) {
  await page.keyboard.press('ControlOrMeta+,');
  const drawer = page.getByTestId('admin-preferences');
  await expect(drawer).toBeVisible();
  await drawer.getByRole('tab').nth(1).click();
  await drawer.getByTestId('pref-widgets').scrollIntoViewIfNeeded();
  return drawer;
}

async function enterAsEditor(page: Page) {
  const fixture = await roleFixture(page.request);
  await login(page, fixture.accounts.editor);
  await enterWorkbench(page);
}

test(
  '顶栏右侧的检查更新、在线成员与通知登记为外壳部件：默认排在搜索与偏好之后，在偏好的顶栏部件列表里都不可隐藏',
  bilingual,
  async ({ page }) => {
    await enterAsEditor(page);
    const header = page.getByRole('banner');
    expect(await headerOrder(page)).toEqual(['search', 'preferences', 'sync', 'presence', 'bell']);
    await expect(header.getByTestId('workbench-sync-group')).toBeVisible();
    // `presence` 这个 testid 在展开的名单面板上（收起时不可见）：顶栏上的在线成员入口是 details 本身
    await expect(header.locator('details[data-disclosure-key="presence"]')).toBeVisible();
    await expect(header.getByTestId('shell-notifications')).toBeVisible();

    const drawer = await openWidgetList(page);
    expect((await listOrder(page)).slice(-3)).toEqual(['sync', 'presence', 'bell']);
    for (const key of ['sync', 'presence', 'bell', 'preferences']) {
      const toggle = drawer.getByTestId(`pref-widget-toggle-${key}`);
      await expect(toggle, `${key} 的隐藏按钮`).toBeDisabled();
      await expect(toggle).toHaveAttribute('title', /\S/);
    }
    await expect(drawer.getByTestId('pref-widget-toggle-search')).toBeEnabled();
    // 旧版本的显隐开关（显示在线成员、显示同步按钮、显示通知铃铛）不再出现在「拓展」页签
    await drawer.getByRole('tab').nth(4).click();
    for (const key of ['showPresence', 'showSync', 'showBell'])
      await expect(drawer.getByTestId(`pref-extension.${key}`)).toHaveCount(0);
    for (const key of ['showAccount', 'showSettings', 'showMenuToggle'])
      await expect(drawer.getByTestId(`pref-extension.${key}`)).toHaveCount(1);
  }
);

test('用上下方向键调整顶栏部件的顺序，顶栏立即跟随，刷新后保留', bilingual, async ({ page }) => {
  await enterAsEditor(page);
  const drawer = await openWidgetList(page);
  const bell = drawer.getByTestId('pref-widget-bell');
  await bell.focus();
  // 焦点跟着被移动的行，可以连续移动：每次按键都等焦点回到那一行
  await page.keyboard.press('ArrowUp');
  await expect(bell).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await expect(bell).toBeFocused();
  expect(await listOrder(page)).toEqual(['search', 'preferences', 'bell', 'sync', 'presence']);
  await expect.poll(() => headerOrder(page)).toEqual(['search', 'preferences', 'bell', 'sync', 'presence']);
  await page.keyboard.press('ArrowUp');
  await expect(bell).toBeFocused();
  await expect.poll(() => headerOrder(page)).toEqual(['search', 'bell', 'preferences', 'sync', 'presence']);
  await page.keyboard.press('Escape');
  await expect(drawer).toBeHidden();

  await page.reload();
  await enterWorkbench(page);
  expect(await headerOrder(page)).toEqual(['search', 'bell', 'preferences', 'sync', 'presence']);
});

test(
  '拖动顶栏部件列表里的一行：与页签栏一样原位留虚线占位、相邻行滑动让位，放下才改顺序',
  bilingual,
  async ({ page }) => {
    await enterAsEditor(page);
    const drawer = await openWidgetList(page);
    const list = drawer.getByTestId('pref-widgets').locator('ul').first();
    const source = drawer.getByTestId('pref-widget-sync');
    const target = drawer.getByTestId('pref-widget-search');
    const from = (await source.boundingBox())!;
    const to = (await target.boundingBox())!;
    await page.mouse.move(from.x + 40, from.y + from.height / 2);
    await page.mouse.down();
    await page.mouse.move(from.x + 40, from.y + from.height / 2 - 12, { steps: 4 });
    await page.mouse.move(to.x + 40, to.y + 4, { steps: 12 });
    // 拖动中：列表进入排序预览，被拖行成了占位，夹在起止之间的行带着让位偏移并有位移过渡
    await expect(list).toHaveAttribute('data-reordering', 'y');
    await expect(source).toHaveAttribute('data-reorder-placeholder', '');
    const neighbour = drawer.getByTestId('pref-widget-preferences');
    await expect(neighbour).not.toHaveCSS('translate', 'none');
    expect(await neighbour.evaluate(node => getComputedStyle(node).transitionProperty)).toContain('translate');
    expect(await listOrder(page), '预览期间不改偏好').toEqual(['search', 'preferences', 'sync', 'presence', 'bell']);
    expect(await headerOrder(page), '预览期间顶栏不变').toEqual(['search', 'preferences', 'sync', 'presence', 'bell']);
    await page.mouse.up();
    await expect(list).not.toHaveAttribute('data-reordering', /.*/);
    expect(await listOrder(page)).toEqual(['sync', 'search', 'preferences', 'presence', 'bell']);
    await expect.poll(() => headerOrder(page)).toEqual(['sync', 'search', 'preferences', 'presence', 'bell']);

    // 拖到最后一行下面、指针落在列表之外（「已隐藏」的说明文字上）再放手，照样提交
    const first = (await drawer.getByTestId('pref-widget-sync').boundingBox())!;
    const last = (await drawer.getByTestId('pref-widget-bell').boundingBox())!;
    await page.mouse.move(first.x + 40, first.y + first.height / 2);
    await page.mouse.down();
    await page.mouse.move(first.x + 40, first.y + first.height / 2 + 12, { steps: 4 });
    await page.mouse.move(last.x + 40, last.y + last.height + 18, { steps: 14 });
    await expect(list).toHaveAttribute('data-reordering', 'y');
    await page.mouse.up();
    expect(await listOrder(page)).toEqual(['search', 'preferences', 'presence', 'bell', 'sync']);
    await expect.poll(() => headerOrder(page)).toEqual(['search', 'preferences', 'presence', 'bell', 'sync']);
  }
);
