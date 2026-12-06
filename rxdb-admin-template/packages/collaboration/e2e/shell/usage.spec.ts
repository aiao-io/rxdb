import { expect, test } from '@playwright/test';
import { roleFixture } from '../fixtures.js';
import { accountContext, api, bilingual, enterWorkbench, login, rows, scope, t } from '../support/index.js';

/**
 * 「用量与配额」页（ADMIN-US-248 AC#4、AC#6、AC#8 的界面部分）。按 D-30 本轮只在 React 上验收（`react` 与 `react-en`）。
 * 页面 `usage-page`，其中的用量分区 `settings-usage`，两项 `settings-usage-item`（`data-item`：`versions`、`storage`，带 `data-near-limit`），
 * 首次载入提示 `settings-usage-history-hint`，读取时间 `settings-usage-read-at`；侧栏设置组第五项 `space-usage`；通知行
 * `data-notice-kind="quota-near-limit"`。用量取只读投影 `admin_workspaces` 的 `mainline_versions`、`storage_bytes`，配额是覆盖值或命令入口
 * 公开配置里的部署级默认值（没有配置时取部署手册的默认值）。
 */

/** 别人的命令经实时通道到达停在页面上的人：整轮负载下超过默认的 5 秒。 */
const live = { timeout: 20_000 };

test(
  '管理员在设置组第五项「用量与配额」看到主干版本数与存储各自的用量、配额与百分比，写明配额由部署方设置；没有给出配额时显示部署手册的默认值；编辑者侧栏没有这一项、直达显示无权访问页（ADMIN-US-248 AC#4、AC#8）',
  bilingual,
  async ({ page, browser, baseURL }) => {
    const fixture = await roleFixture(page.request);
    const space = fixture.workbench;
    await login(page, fixture.accounts.admin);
    await enterWorkbench(page);
    await expect(page.getByTestId('space-usage')).toContainText(t('用量与配额'), live);
    await page.getByTestId('space-usage').click();
    await expect(page.getByTestId('usage-page')).toBeVisible(live);
    const [workspace] = await rows<{ mainline_versions: string; quota_versions: string | null }>(
      page,
      fixture,
      `admin_workspaces?${scope(space)}&select=mainline_versions,quota_versions`
    );
    expect(workspace.quota_versions).toBeNull();
    const versions = page.locator('[data-testid="settings-usage-item"][data-item="versions"]');
    // 没有覆盖值时生效的是部署级默认值：部署手册写明主干版本数 5 万
    await expect(versions).toContainText(
      t('主干版本数：{v0} / {v1} 个版本（{v2}%）', {
        v0: Number(workspace.mainline_versions),
        v1: 50000,
        v2: Math.floor((Number(workspace.mainline_versions) * 100) / 50000)
      }),
      live
    );
    await expect(versions).toHaveAttribute('data-near-limit', 'false');
    await expect(page.locator('[data-testid="settings-usage-item"][data-item="storage"]')).toBeVisible();
    await expect(page.getByTestId('settings-usage')).toContainText(t('配额由部署方设置；需要提高时联系部署方'));
    await expect(page.getByTestId('settings-usage-read-at')).toBeVisible();

    const editor = await accountContext(browser, baseURL, fixture.accounts.editor);
    await enterWorkbench(editor.page);
    await expect(editor.page.getByTestId('space-usage')).toHaveCount(0);
    await editor.page.goto('/usage');
    await expect(editor.page.getByTestId('space-unavailable')).toHaveAttribute(
      'data-reason',
      'missing-permission',
      live
    );
    await expect(editor.page.getByTestId('usage-page')).toHaveCount(0);
    await editor.context.close();
  }
);

test('命令入口没有设置配额的命令：管理员直接调用被拒，配额覆盖值不变（ADMIN-US-248 AC#6）', async ({ page }) => {
  const fixture = await roleFixture(page.request);
  const space = fixture.workbench;
  await login(page, fixture.accounts.admin);
  await enterWorkbench(page);
  const response = await api(page, space, { type: 'set_quota', versions: 1, storage: 1 });
  expect(response.status).toBe(409);
  expect(response.body['error']).toBe('invalid');
  const [workspace] = await rows<{ quota_versions: string | null; quota_storage: string | null }>(
    page,
    fixture,
    `admin_workspaces?${scope(space)}&select=quota_versions,quota_storage`
  );
  expect(workspace).toEqual({ quota_versions: null, quota_storage: null });
});
