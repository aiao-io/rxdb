import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { roleFixture } from '../fixtures.js';
import {
  bilingual,
  createRecord,
  createTask,
  enterWorkbench,
  login,
  presetPreferences,
  switchByKeyboard,
  t,
  uiLanguage
} from '../support/index.js';

/**
 * 底部状态栏（根 US-545）在三个模板应用里的几何、布局与无障碍，以及分支芯片与状态标识改挂状态栏（ADMIN-US-249 AC#26 的
 * 浏览器部分）。三个 Playwright 项目跑同一份，中文与英文各一遍。
 */

const statusBar = (page: Page) => page.getByTestId('admin-status-bar');
/** 平台外壳的状态栏地标名（外壳自己的词条，不在协作与应用的目录里）。 */
const statusBarName = () => (uiLanguage() === 'zh' ? '状态栏' : 'Status bar');

/** 四种布局模式（平台偏好 `app.layout`）。 */
const layouts = ['sidebar-nav', 'header-sidebar-nav', 'header-nav', 'full-content'] as const;

/** 状态栏的几何：贴住窗口底边，左侧内容靠左、右侧内容靠右，页面没有横向滚动。 */
async function expectDocked(page: Page, label: string) {
  const bar = statusBar(page);
  await expect(bar, label).toBeVisible();
  const viewport = page.viewportSize()!;
  const box = (await bar.boundingBox())!;
  expect(Math.abs(box.y + box.height - viewport.height), `${label}：状态栏没有贴住底边`).toBeLessThanOrEqual(1);
  // 状态标识随同步状态（在线、同步中）重绘、节点会被替换；量到的瞬间节点恰好被换掉时 boundingBox 为 null，所以重试到量得出来
  const rightEdge = async (testid: string) => {
    const box = await bar.getByTestId(testid).boundingBox();
    return box ? box.x + box.width : Number.NaN;
  };
  const leftEdge = async (testid: string) => {
    const box = await bar.getByTestId(testid).boundingBox();
    return box ? box.x : Number.NaN;
  };
  await expect
    .poll(() => leftEdge('branch-chip'), { message: `${label}：分支芯片不在左侧` })
    .toBeLessThan(viewport.width / 2);
  await expect
    .poll(() => rightEdge('sync-status'), { message: `${label}：状态标识不在右侧` })
    .toBeGreaterThan(viewport.width / 2);
  const scrollable = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  expect(scrollable, `${label}：出现了横向滚动`).toBe(false);
}

/** 编辑者进入工作台、新建分支并保存一条记录，等分支芯片与状态标识出现在状态栏里。 */
async function editorInWorkbench(page: Page) {
  const fixture = await roleFixture(page.request);
  await login(page, fixture.accounts.editor);
  await enterWorkbench(page);
  await createTask(page, '状态栏');
  await createRecord(page, '资产分类', { 分类名: '状态栏的分类' });
  await expect(statusBar(page).getByTestId('branch-chip')).toBeVisible();
  await expect(statusBar(page).getByTestId('sync-status')).toBeVisible();
  return fixture;
}

test(
  '状态栏贴住窗口底边：左侧是分支芯片，右侧是状态标识与上次检查时间；顶栏没有芯片与状态标识；四种布局与窄屏都显示，内容区不被遮住、没有横向滚动（根 US-545 AC#1、AC#2，ADMIN-US-249 AC#26）',
  bilingual,
  async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await editorInWorkbench(page);
    await expect(page.getByRole('region', { name: statusBarName() })).toBeVisible();
    await expect(page.getByRole('banner').getByTestId('branch-chip')).toHaveCount(0);
    await expect(page.getByRole('banner').getByTestId('sync-status')).toHaveCount(0);
    await expect(statusBar(page).getByTestId('sync-status')).toHaveText(t('在线'));
    await expectDocked(page, '默认布局');
    // 内容区高度扣除状态栏：主区域的底边不低于状态栏的顶边
    const main = (await page.getByRole('main').boundingBox())!;
    const bar = (await statusBar(page).boundingBox())!;
    expect(main.y + main.height).toBeLessThanOrEqual(bar.y + 1);

    for (const layout of layouts) {
      await presetPreferences(page, { app: { layout } });
      await page.reload();
      await enterWorkbench(page);
      await expectDocked(page, layout);
    }

    // 窄屏（外壳的移动端判定）：状态栏照样显示，单行收起、不横向滚动
    await presetPreferences(page, {});
    await page.setViewportSize({ width: 760, height: 900 });
    await page.reload();
    await enterWorkbench(page);
    await expectDocked(page, '760 像素');
  }
);

test(
  '内容最大化与页脚：最大化之后状态栏仍在；页脚开启时页脚在内容之后、状态栏在页脚之下贴住底边，两者不重叠（根 US-545 AC#2、AC#3）',
  bilingual,
  async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await presetPreferences(page, { footer: { enable: true } });
    await editorInWorkbench(page);
    const footer = page.getByTestId('admin-footer');
    await expect(footer).toBeVisible();
    const footerBox = (await footer.boundingBox())!;
    const barBox = (await statusBar(page).boundingBox())!;
    expect(footerBox.y + footerBox.height).toBeLessThanOrEqual(barBox.y + 1);
    await expectDocked(page, '页脚开启');

    // 页签的右键菜单里「内容最大化」：页脚随之隐藏，状态栏仍在
    await page
      .getByRole('navigation', { name: uiLanguage() === 'zh' ? '页签' : 'Tabs' })
      .getByRole('link')
      .first()
      .click({
        button: 'right'
      });
    await page.getByRole('menuitem', { name: uiLanguage() === 'zh' ? '内容最大化' : 'Maximize content' }).click();
    await expect(page.getByTestId('admin-shell')).toHaveAttribute('data-maximized', 'true');
    await expect(footer).toBeHidden();
    await expectDocked(page, '内容最大化');
  }
);

test(
  '键盘与读屏：状态栏是带名字的地标，芯片与状态标识用 Tab 依次可达、没有正 tabindex；状态栏的 axe 扫描零违规（根 US-545 AC#4）',
  bilingual,
  async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await editorInWorkbench(page);
    const region = page.getByRole('region', { name: statusBarName() });
    await expect(region).toBeVisible();
    const positive = await page.evaluate(
      () =>
        [...document.querySelectorAll<HTMLElement>('[data-testid="admin-status-bar"] [tabindex]')].filter(
          node => Number(node.getAttribute('tabindex')) > 0
        ).length
    );
    expect(positive).toBe(0);
    // 从页面主体往后 Tab：先到状态栏左侧的芯片（芯片之后才是右侧，右侧的状态标识不可聚焦）
    const chip = region.getByTestId('branch-chip');
    await page
      .getByRole('main')
      .focus()
      .catch(() => undefined);
    for (let step = 0; step < 120 && !(await chip.evaluate(node => node === document.activeElement)); step++)
      await page.keyboard.press('Tab');
    await expect(chip).toBeFocused();
    const results = await new AxeBuilder({ page }).include('[data-testid="admin-status-bar"]').analyze();
    expect(results.violations.map(violation => violation.id)).toEqual([]);
  }
);

test(
  '状态栏里的分支芯片（分支「调价」有 2 项未推送修改）：只用键盘在状态栏的下拉里切到「主干」再切回「调价」，焦点回到芯片、结果与在顶栏时相同；760 像素时芯片只显示名称，可访问名称是完整描述（ADMIN-US-249 AC#26 的芯片部分）',
  bilingual,
  async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    const fixture = await roleFixture(page.request);
    await login(page, fixture.accounts.editor);
    await enterWorkbench(page);
    await createTask(page, '调价');
    await createRecord(page, '资产分类', { 分类名: '改一' });
    await createRecord(page, '资产分类', { 分类名: '改二' });
    const chip = statusBar(page).getByTestId('branch-chip');
    const local = [t('分支：{v0}', { v0: '调价' }), t('仅在此设备'), t('未推送 {v0}', { v0: 2 })].join(' · ');
    await expect(chip).toHaveText(local);
    await switchByKeyboard(page, null);
    await expect(chip).toHaveAttribute('data-branch-state', 'trunk');
    await expect(chip).toBeFocused();
    await switchByKeyboard(page, '调价');
    await expect(chip).toHaveText(local);
    await expect(chip).toBeFocused();
    // 窄屏：只显示名称，其余信息在可访问名称里
    await page.setViewportSize({ width: 760, height: 900 });
    await page.reload();
    await enterWorkbench(page);
    await expect(chip).toHaveText(t('分支：{v0}', { v0: '调价' }), { useInnerText: true });
    await expect(chip).toHaveAttribute(
      'aria-label',
      [t('分支：{v0}', { v0: '调价' }), t('仅在此设备'), t('未推送 {v0} 条记录', { v0: 2 })].join(' · ')
    );
  }
);
