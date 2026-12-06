import { expect, test, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { roleFixture } from '../fixtures.js';
import {
  accountMenu,
  bilingual,
  createRecord,
  createTask,
  enterWorkbench,
  login,
  openBranch,
  openView,
  pushBranch,
  syncGroup,
  t
} from '../support/index.js';

/**
 * 工作台的导出与云端重建（ADMIN-US-268，D-29 收窄）的浏览器用例：备份页 `/backup` 的说明与导出（与 ADMIN-US-234 同一份清单格式）、
 * 没有从备份文件恢复的入口、移除确认补写的云端重建范围与移除后从云端重新载入。按 D-30 只在 React（`react`、`react-en`）上验收。
 *
 * testid：备份页 `workbench-backup`、说明 `backup-cloud-note`、重建步骤 `backup-rebuild-guide`、打开此设备上的数据
 * `backup-open-device-data`、导出 `unpushed-export`；侧栏 `space-backup`；移除确认补写的那句话 `device-data-remove-rebuild`。
 */

const pushableBadge = (page: Page) => syncGroup(page).getByTestId('sync-pushable-count');
const backupPage = (page: Page) => page.getByTestId('workbench-backup');
const deviceData = (page: Page) => page.getByTestId('device-data');
const workbenchRow = (page: Page) =>
  deviceData(page).locator('[data-testid="device-data-row"][data-row-kind="workbench"]');

/** 编辑者：分支「已推」推送过、另有 1 项未推送的修改；分支「本机」仅在此设备、有 2 项修改。 */
async function twoBranches(page: Page) {
  const fixture = await roleFixture(page.request, 0, 'review');
  await login(page, fixture.accounts.editor);
  await enterWorkbench(page);
  await createTask(page, '已推');
  await createRecord(page, '资产分类', { 分类名: '已推送的' });
  await pushBranch(page);
  await createRecord(page, '资产分类', { 分类名: '已推上的修改' });
  // ↑N 重算之后才把每条分支的未推送数记进本机记录，「此设备上的数据」只读它：等徽标跟上再离开或打开
  await expect(pushableBadge(page)).toHaveText('1');
  await createTask(page, '本机');
  await createRecord(page, '资产分类', { 分类名: '本机一' });
  await createRecord(page, '资产分类', { 分类名: '本机二' });
  await expect(pushableBadge(page)).toHaveText('2');
  return fixture;
}

test(
  '从侧栏「备份」打开 /backup：写明云端只保存已推送的版本、清单不能再导入、文件没有加密；导出一个 UTF-8 的 CSV，覆盖两条分支共 3 条记录，「分支」列区分它们；离线同样可以导出（AC#1）',
  bilingual,
  async ({ page }) => {
    await twoBranches(page);
    await openView(page, '备份');
    await expect(backupPage(page)).toBeVisible();
    const note = backupPage(page).getByTestId('backup-cloud-note');
    await expect(note).toContainText(t('云端只保存已推送的版本，不能替代未推送的修改'));
    await expect(note).toContainText(
      t('清单没有加密，含这些修改的内容，请妥善保管；被移出工作台之后，手里的旧文件仍读得到当时的内容')
    );
    const downloading = page.waitForEvent('download');
    await backupPage(page).getByTestId('unpushed-export').click();
    const file = await readFile((await (await downloading).path())!, 'utf8');
    const lines = file
      .replace(new RegExp(String.raw`^\uFEFF`), '')
      .trim()
      .split('\r\n');
    expect(lines[0]).toBe([t('分支'), t('实体'), t('记录'), t('操作'), t('字段'), t('改前'), t('改后')].join(','));
    expect(lines.filter(line => line.startsWith('已推,'))).not.toHaveLength(0);
    expect(lines.filter(line => line.startsWith('本机,'))).not.toHaveLength(0);
    for (const name of ['已推上的修改', '本机一', '本机二']) expect(file).toContain(name);
    await expect(pushableBadge(page)).toHaveText('2');
    await page.context().setOffline(true);
    const offline = page.waitForEvent('download');
    await backupPage(page).getByTestId('unpushed-export').click();
    expect((await offline).suggestedFilename()).toMatch(/\.csv$/);
    await page.context().setOffline(false);
  }
);

test('没有从备份文件恢复的入口：/backup 与「此设备上的数据」里都没有恢复按钮、文件选择、恢复结果与清理区，也没有「从备份恢复」的文案（AC#2）', async ({
  page
}) => {
  await twoBranches(page);
  await openView(page, '备份');
  await expect(backupPage(page)).toBeVisible();
  const forbidden = ['device-data-restore', 'restore-input', 'restore-result', 'restore-cleanup', 'backup-start'];
  for (const testid of forbidden) await expect(page.getByTestId(testid)).toHaveCount(0);
  await expect(backupPage(page).locator('input[type="file"]')).toHaveCount(0);
  await expect(backupPage(page)).not.toContainText(t('从备份恢复'));
  await backupPage(page).getByTestId('backup-open-device-data').click();
  await expect(deviceData(page)).toBeVisible();
  for (const testid of forbidden) await expect(deviceData(page).getByTestId(testid)).toHaveCount(0);
  await expect(deviceData(page).locator('input[type="file"]')).toHaveCount(0);
});

test('移除工作台副本：确认框写明将丢失 3 项、云端重建只取回已推送的内容、未推送的修改只能凭清单人工补回；移除后在说明页重新载入，↑N 为 0，仅在此设备的分支不在了，已推送的分支还能打开（AC#3）', async ({
  page
}) => {
  await twoBranches(page);
  await accountMenu(page).click();
  await page.getByTestId('account-device-data').click();
  await workbenchRow(page).getByTestId('device-data-remove').click();
  const confirm = page.getByTestId('device-data-remove-confirm');
  await expect(confirm.getByTestId('device-data-remove-loss')).toHaveAttribute('data-unpushed', '3');
  await expect(confirm.getByTestId('device-data-remove-rebuild')).toHaveText(
    t('从云端重建只取回已推送的内容；未推送的修改只能凭导出的清单人工补回')
  );
  await expect(confirm.getByTestId('unpushed-export')).toBeVisible();
  await confirm.getByTestId('device-data-confirm').click();
  await expect(deviceData(page).getByTestId('device-data-removed')).toBeVisible({ timeout: 30_000 });
  await deviceData(page).getByTestId('device-data-close').click();
  await expect(page.locator('[data-testid="space-unavailable"][data-reason="removed"]')).toBeVisible();
  await page.getByTestId('space-unavailable-reload').click();
  await enterWorkbench(page);
  await expect(pushableBadge(page)).toHaveCount(0);
  await openBranch(page, '已推');
  await expect(pushableBadge(page)).toHaveCount(0);
});
