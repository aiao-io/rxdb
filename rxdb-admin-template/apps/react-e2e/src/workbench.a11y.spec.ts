import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { createCategory, resetE2eState, settleAnimations } from './e2e-utils.js';

/**
 * 工作台 a11y 走查（axe）：扫描范围锁在应用壳内（admin-sidebar + layout-container），
 * 页面级扫描各做一次；发现的违规就地修组件，这份 spec 是回归门禁。
 * 外壳自身的弹层（偏好抽屉、命令面板、锁屏）与主题 / 布局变体见 admin-shell.a11y.spec.ts。
 */
test.describe('工作台 a11y 走查', () => {
  test.beforeEach(async ({ page }) => {
    await resetE2eState(page);
  });

  test('首页 axe 零违规', async ({ page }) => {
    await page.goto('/local');
    await expect(page.getByRole('link', { name: '从备份恢复', exact: true })).toBeVisible();
    await settleAnimations(page);
    const results = await new AxeBuilder({ page }).include('#layout-container').analyze();
    expect(results.violations).toEqual([]);
  });

  test('Dashboard 页 axe 零违规', async ({ page }) => {
    await page.goto('/local/dashboard');
    await expect(page.getByTestId('dashboard-empty')).toBeVisible();
    await settleAnimations(page);
    const results = await new AxeBuilder({ page }).include('#layout-container').analyze();
    expect(results.violations).toEqual([]);
  });

  test('Dashboard 最近活动有数据时 axe 零违规', async ({ page }) => {
    await page.goto('/local/entities/assets/AssetCategory');
    await createCategory(page, '活动无障碍');
    await page.getByTestId('dashboard-nav-link').click();
    await expect(page.getByTestId('dashboard-activity-item')).toHaveCount(1);
    await settleAnimations(page);
    const results = await new AxeBuilder({ page }).include('#layout-container').analyze();
    expect(results.violations).toEqual([]);
  });

  test('实体列表页 axe 零违规', async ({ page }) => {
    await page.goto('/local/entities/assets/AssetCategory');
    await createCategory(page, '办公设备');
    await expect(page.getByTestId('entity-shell')).toBeVisible();
    await settleAnimations(page);
    const results = await new AxeBuilder({ page })
      .include('[data-testid="admin-sidebar"], #layout-container')
      .analyze();
    expect(results.violations).toEqual([]);
  });

  test('备份恢复页 axe 零违规', async ({ page }) => {
    await page.goto('/local/backup');
    await expect(page.getByTestId('backup-start')).toBeVisible();
    await settleAnimations(page);
    const results = await new AxeBuilder({ page }).include('#layout-container').analyze();
    expect(results.violations).toEqual([]);
  });

  test('搜索页 axe 零违规', async ({ page }) => {
    await page.goto('/local/search');
    await expect(page.getByTestId('search-input')).toBeVisible();
    await settleAnimations(page);
    const results = await new AxeBuilder({ page }).include('#layout-container').analyze();
    expect(results.violations).toEqual([]);
  });
});
