import type { Page } from '@playwright/test';
import { createCategory, expect, expectListHasRows, openApp, test } from './app-support.js';

/**
 * 资产工作台 Dashboard 的既有用例，由 `apps/react-e2e/src/dashboard.spec.ts` 搬来（ADMIN-US-267 步骤一）：改跑全栈基座、以工作台为
 * 数据面，断言不变，只换地址与定位——`/local/dashboard` 换成工作台的概览 `/dashboard`（ADMIN-US-247，协作包的原生 DOM 页），侧栏
 * 换成工作台菜单（概览是顶层的 `space-dashboard`，页签、面包屑与标题跟着菜单文案「概览」）。
 *
 * @remarks 按 ADMIN-US-267 AC#9 删去（不在工作台上改写）：首页入口的断言（`/local` 首页不再存在，站点根落到概览）、概览的「最近活动」
 * （工作台的概览不提供，ADMIN-US-247）与备份恢复的步骤（D-29 之后工作台没有从备份恢复，导出由 ADMIN-US-268 承载）。按 2026-12-11 拍板，
 * 概览只保留分支状态：记录数统计卡、记录总数、空态与快捷操作一并删去，相关断言随删。
 */

/** 侧栏里工作台的「概览」。 */
const dashboardLink = (page: Page) => page.getByTestId('space-dashboard').first();

test.describe('资产工作台 Dashboard', () => {
  test('首页保留安全入口，进入 Dashboard 后连接照常，概览只剩分支状态', async ({ page, workbench }) => {
    const wasmRequests: string[] = [];
    page.on('request', request => {
      if (new URL(request.url()).pathname.endsWith('.wasm')) wasmRequests.push(request.url());
    });
    await openApp(page, workbench, '/dashboard');
    const connection = page.getByTestId('admin-status-bar').getByTestId('database-connection-status');
    await expect(connection).toBeVisible();
    await expect(connection).toHaveAttribute('title', '数据库已连接');
    await expect(page.getByTestId('dashboard-connection-status')).toHaveCount(0);
    await expect(page.getByTestId('dashboard-sync-status')).toBeVisible();
    expect(wasmRequests).toHaveLength(1);
    // 2026-12-11 拍板：概览只剩分支状态，不再有统计卡、记录总数、空态、快捷操作与正在打开的提示
    for (const testid of [
      'dashboard-metrics',
      'dashboard-metric-card',
      'dashboard-metrics-scope',
      'dashboard-total',
      'dashboard-empty',
      'dashboard-quick-actions',
      'dashboard-opening'
    ]) {
      await expect(page.getByTestId(testid)).toHaveCount(0);
    }
  });

  test('桌面菜单、页签、面包屑和命令面板共用 Dashboard 路由', async ({ page, workbench }) => {
    await openApp(page, workbench, '/entities/assets/AssetCategory');
    await createCategory(page, '页面扩展保留分类');
    await dashboardLink(page).click();
    await expect(page).toHaveURL(/\/dashboard$/);
    // 概览页不再自带 h1 标题（2026-12-08 用户拍板：外壳页签栏已有「概览」，页内不重复）
    await expect(page.getByTestId('dashboard-page')).toBeVisible();
    await expect(page).toHaveTitle('概览 · 工作台');
    const breadcrumb = page.getByTestId('admin-breadcrumb');
    await expect(breadcrumb).toContainText('概览');
    await expect(breadcrumb.locator('[aria-current="page"]')).toHaveText('概览');
    const tabs = page.getByTestId('admin-tabbar');
    const dashboardTab = tabs.getByRole('link', { name: '概览', exact: true });
    await expect(dashboardTab).toHaveAttribute('aria-current', 'page');

    await page.keyboard.press('ControlOrMeta+k');
    await page.getByTestId('admin-palette-input').fill('概览');
    await page.getByTestId('admin-palette-option').filter({ hasText: '概览' }).click();
    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page.getByTestId('admin-palette')).toBeHidden();
    await expect(dashboardTab).toHaveAttribute('aria-current', 'page');
    await expect(breadcrumb.locator('[aria-current="page"]')).toHaveText('概览');
    await tabs.getByRole('link', { name: '资产分类', exact: true }).click();
    await expectListHasRows(page, { name: '页面扩展保留分类' });
  });

  test('移动菜单进入 Dashboard 自动收起，深链刷新后仍可进入实体页', async ({ page, workbench }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await openApp(page, workbench, '/search');
    const toggle = page.getByTestId('admin-menu-toggle');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await dashboardLink(page).click();
    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await page.reload();
    await expect(page).toHaveURL(/\/dashboard$/);
    const connection = page.getByTestId('admin-status-bar').getByTestId('database-connection-status');
    await expect(connection).toBeVisible();
    await expect(connection).toHaveAttribute('title', '数据库已连接');
    await expect(page.getByTestId('dashboard-connection-status')).toHaveCount(0);
    await expect(page.getByTestId('admin-tabbar').getByRole('link', { name: '概览', exact: true })).toHaveAttribute(
      'aria-current',
      'page'
    );
    await toggle.click();
    await page.getByTestId('admin-menu').getByRole('link', { name: '资产分类' }).click();
    await expect(page).toHaveURL(/\/entities\/assets\/AssetCategory$/);
    await expect(page.getByRole('button', { name: '+ 新增', exact: true })).toBeVisible();
    await toggle.click();
    await dashboardLink(page).click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  });
});
