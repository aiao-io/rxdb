import { expect, test, type Page } from '@playwright/test';
import { roleFixture } from '../fixtures.js';
import {
  accountMenu,
  createRecord,
  createTask,
  editor,
  enterWorkbench,
  entityTab,
  fillField,
  freshOtp,
  login,
  openBranch,
  secondTab,
  syncGroup,
  t
} from '../support/index.js';

/**
 * 「此设备上的数据」与跨标签页的退出拦截（ADMIN-US-234 AC#2、AC#5～AC#7）的三端用例：三个 Playwright 项目跑同一份文件（AC#9），
 * 文案与 testid 相同。对话框 `device-data`，行 `device-data-row`（`data-row-kind`、`data-state`），移除后开着工作台的标签页停在
 * `space-unavailable`（`data-reason="removed"`）。
 */

const pushableBadge = (page: Page) => syncGroup(page).getByTestId('sync-pushable-count');
const dialog = (page: Page) => page.getByTestId('device-data');
const row = (page: Page, kind: 'local' | 'workbench') =>
  dialog(page).locator(`[data-testid="device-data-row"][data-row-kind="${kind}"]`);
const removedPage = (page: Page) => page.locator('[data-testid="space-unavailable"][data-reason="removed"]');

/** 经账号菜单打开「此设备上的数据」。 */
async function openDeviceData(page: Page) {
  await accountMenu(page).click();
  await page.getByTestId('account-device-data').click();
  await expect(dialog(page)).toBeVisible();
}

/** 编辑者进入工作台，在新分支上存 `count` 条分类，都没推送。 */
async function unpushed(page: Page, branch: string, count: number) {
  const fixture = await roleFixture(page.request, 0, 'none');
  await login(page, fixture.accounts.editor);
  await enterWorkbench(page);
  await createTask(page, branch);
  for (let index = 0; index < count; index++) await createRecord(page, '资产分类', { 分类名: `${branch}${index}` });
  await expect(pushableBadge(page)).toHaveText(String(count));
  return fixture;
}

/** 在另一个页面上打开「+ 新增」对话框、填一个字段不保存：那个标签页有未保存的输入。 */
async function unsavedForm(page: Page) {
  await entityTab(page, '资产分类');
  await editor(page)
    .getByRole('button', { name: t('+ 新增'), exact: true })
    .click();
  await fillField(page, '分类名', '还没保存');
}

test('打开「此设备上的数据」：只列当前账号的工作台副本（未推送 3 项、正常、上次打开时间）与标「未同步」的本机数据，顶部是站点占用的估算；移除工作台副本前确认框写明将永久丢失 3 项，移除后那一行消失、本机数据不变，当前页停在说明页不自动重新载入；点「重新载入」后重新载入云端数据，↑N 为 0（AC#5）', async ({
  page
}) => {
  await unpushed(page, '移除副本', 3);
  await openDeviceData(page);
  await expect(row(page, 'local')).toContainText(t('未同步'));
  await expect(row(page, 'workbench')).toHaveAttribute('data-state', 'normal');
  await expect(row(page, 'workbench')).toHaveAttribute('data-unpushed', '3');
  await expect(row(page, 'workbench')).toContainText(t('上次打开：{v0}', { v0: '' }).trim());
  await expect(dialog(page).getByTestId('device-data-usage')).toContainText('MB');
  await row(page, 'workbench').getByTestId('device-data-remove').click();
  const confirm = page.getByTestId('device-data-remove-confirm');
  await expect(confirm.getByTestId('device-data-remove-loss')).toHaveAttribute('data-unpushed', '3');
  await confirm.getByTestId('device-data-confirm').click();
  await expect(dialog(page).getByTestId('device-data-removed')).toBeVisible({ timeout: 20_000 });
  await expect(row(page, 'workbench')).toHaveCount(0);
  await expect(row(page, 'local')).toHaveCount(1);
  await dialog(page).getByTestId('device-data-close').click();
  await expect(removedPage(page)).toBeVisible();
  // 不自动重新载入：等一会儿仍停在说明页
  await page.waitForTimeout(1500);
  await expect(removedPage(page)).toBeVisible();
  await removedPage(page).getByTestId('space-unavailable-reload').click();
  await enterWorkbench(page);
  await expect(pushableBadge(page)).toHaveCount(0);
});

test('工作台在另一个标签页开着：确认框写明有 1 个标签页会离开；确认后它离开工作台的页面、停在同一张说明页且不自动重新载入，随后移除完成（AC#6）', async ({
  page
}) => {
  await unpushed(page, '两个标签页', 1);
  const other = await secondTab(page);
  await expect(pushableBadge(other)).toHaveText('1', { timeout: 20_000 });
  await openDeviceData(page);
  await row(page, 'workbench').getByTestId('device-data-remove').click();
  const confirm = page.getByTestId('device-data-remove-confirm');
  await expect(confirm.getByTestId('device-data-remove-tabs')).toHaveAttribute('data-tabs', '1');
  await confirm.getByTestId('device-data-confirm').click();
  await expect(dialog(page).getByTestId('device-data-removed')).toBeVisible({ timeout: 20_000 });
  await expect(removedPage(other)).toBeVisible();
  await other.waitForTimeout(1500);
  await expect(removedPage(other)).toBeVisible();
});

test('另一个标签页的表单有未保存的输入：移除被拦下并指出那个页面，副本不变；那个标签页的输入还在（AC#6）', async ({
  page
}) => {
  await unpushed(page, '有未保存输入', 1);
  const other = await secondTab(page);
  await unsavedForm(other);
  const path = new URL(other.url()).pathname;
  await openDeviceData(page);
  await row(page, 'workbench').getByTestId('device-data-remove').click();
  await expect(dialog(page).getByTestId('device-data-blocked')).toContainText(path);
  await expect(page.getByTestId('device-data-remove-confirm')).toHaveCount(0);
  await expect(row(page, 'workbench')).toHaveAttribute('data-unpushed', '1');
  await expect(other.getByRole('group', { name: t('分类名') }).locator('input')).toHaveValue('还没保存');
});

test('仍有页面开着工作台的库（没有应答离开）：不发出删除，提示移除未完成并写明原因与下一步，副本与本机记录原样、当前页回到工作台、修改仍在；放开之后重试成功（AC#6）', async ({
  page
}) => {
  const fixture = await unpushed(page, '删库失败', 2);
  // 另一个页面开着这个工作台的库、不应答离开：本页替它持有「库开着」的共享锁（名字由 身份 × 工作台 × 应用 派生）
  const key = JSON.stringify([fixture.accounts.editor.id, fixture.workbench.teamId, fixture.workbench.appId]);
  await page.evaluate(name => {
    void navigator.locks.request(
      name,
      { mode: 'shared' },
      () => new Promise<void>(resolve => Object.assign(window, { __releaseHeld: resolve }))
    );
  }, `admin-collaboration-space-open:${key}`);
  await openDeviceData(page);
  await row(page, 'workbench').getByTestId('device-data-remove').click();
  await page.getByTestId('device-data-remove-confirm').getByTestId('device-data-confirm').click();
  await expect(row(page, 'workbench')).toHaveAttribute('data-state', 'failed', { timeout: 20_000 });
  await expect(dialog(page).getByTestId('device-data-failure')).toContainText(
    t('工作台仍在其他标签页里开着：关闭那些标签页后重试')
  );
  await expect(row(page, 'workbench')).toHaveAttribute('data-unpushed', '2');
  // 副本原样保留：当前页回到工作台，修改仍在
  await expect(removedPage(page)).toHaveCount(0, { timeout: 20_000 });
  await expect(pushableBadge(page)).toHaveText('2', { timeout: 20_000 });
  await page.evaluate(() => (window as unknown as { __releaseHeld: () => void }).__releaseHeld());
  await row(page, 'workbench').getByTestId('device-data-retry').click();
  await expect(dialog(page).getByTestId('device-data-removed')).toBeVisible({ timeout: 20_000 });
  await expect(row(page, 'workbench')).toHaveCount(0);
});

test('离线时也可以移除工作台副本：确认框另写明再次进入工作台需要联网（AC#6）', async ({ page }) => {
  await unpushed(page, '离线移除', 1);
  await page.context().setOffline(true);
  await openDeviceData(page);
  await row(page, 'workbench').getByTestId('device-data-remove').click();
  const confirm = page.getByTestId('device-data-remove-confirm');
  await expect(confirm.getByTestId('device-data-remove-offline')).toBeVisible();
  await confirm.getByTestId('device-data-confirm').click();
  await expect(dialog(page).getByTestId('device-data-removed')).toBeVisible({ timeout: 20_000 });
  await page.context().setOffline(false);
});

test('全部移除并退出：二次确认逐项列出工作台副本（3 项）与本机数据、写明设备共用本机库不在范围；确认后回到登录页，同一账号重新登录后工作台需重新载入、↑N 为 0（AC#7）', async ({
  page
}) => {
  const fixture = await unpushed(page, '全部移除', 3);
  await openDeviceData(page);
  await dialog(page).getByTestId('device-data-remove-all').click();
  const confirm = page.getByTestId('device-data-remove-all-confirm');
  const items = confirm.getByTestId('device-data-remove-all-item');
  await expect(items).toHaveCount(2);
  await expect(items.nth(0)).toHaveAttribute('data-unpushed', '3');
  await expect(items.nth(1)).toHaveAttribute('data-row-kind', 'local');
  await expect(confirm).toContainText(t('此前版本留下的设备共用本机库不在移除范围'));
  await confirm.getByTestId('device-data-confirm').click();
  await expect(page).toHaveURL(/\/login\?redirect=/, { timeout: 30_000 });
  await login(page, await freshOtp(page.request, fixture.accounts.editor));
  await enterWorkbench(page);
  await expect(pushableBadge(page)).toHaveCount(0);
});

test('另一个标签页的表单有未保存的输入时退出账号：被拦下并指出是哪个页面，那个标签页的输入不丢、账号未退出（AC#2）', async ({
  page
}) => {
  await unpushed(page, '退出拦截', 1);
  const other = await secondTab(page);
  await unsavedForm(other);
  const path = new URL(other.url()).pathname;
  await accountMenu(page).click();
  await page
    .getByTestId('account-menu')
    .getByRole('button', { name: t('退出账号'), exact: true })
    .click();
  await expect(page.getByTestId('account-menu')).toContainText(path, { timeout: 10_000 });
  await expect(page.getByTestId('sign-out-confirm')).toHaveCount(0);
  await expect(accountMenu(page)).toBeVisible();
  await expect(other.getByRole('group', { name: t('分类名') }).locator('input')).toHaveValue('还没保存');
});

test('同一浏览器先后登录账号 A（有 2 项未推送修改）与账号 B：B 的「此设备上的数据」只有自己的副本、看不到 A 的项数也不能移除 A 的数据，B 退出时不弹退出确认；A 重新登录后修改仍在（AC#9）', async ({
  page
}) => {
  const fixture = await unpushed(page, '账号甲的修改', 2);
  const signOut = async () => {
    await accountMenu(page).click();
    await page
      .getByTestId('account-menu')
      .getByRole('button', { name: t('退出账号'), exact: true })
      .click();
  };
  await signOut();
  await page.getByTestId('sign-out-confirm').getByTestId('sign-out-anyway').click();
  await expect(page).toHaveURL(/\/login\?redirect=/, { timeout: 30_000 });
  // 账号 B：进入工作台得到自己的副本（没有未推送修改）
  await login(page, fixture.accounts.merger);
  await enterWorkbench(page);
  await openDeviceData(page);
  await expect(row(page, 'workbench')).toHaveCount(1);
  await expect(row(page, 'workbench')).toHaveAttribute('data-unpushed', '0');
  await expect(dialog(page).locator('[data-unpushed="2"]')).toHaveCount(0);
  await dialog(page).getByTestId('device-data-close').click();
  // B 退出：B 自己没有未推送修改，A 的不计入，不弹退出确认
  await signOut();
  await expect(page).toHaveURL(/\/login\?redirect=/, { timeout: 30_000 });
  await expect(page.getByTestId('sign-out-confirm')).toHaveCount(0);
  // A 重新登录：修改仍在
  await login(page, await freshOtp(page.request, fixture.accounts.editor));
  await enterWorkbench(page);
  await openBranch(page, '账号甲的修改');
  await expect(pushableBadge(page)).toHaveText('2', { timeout: 30_000 });
});
