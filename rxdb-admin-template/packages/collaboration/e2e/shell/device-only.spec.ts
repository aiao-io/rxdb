import { expect, test, type Page, type Request } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { roleFixture } from '../fixtures.js';
import {
  accountMenu,
  ageUnpushed,
  branchChip,
  closeBranchMenu,
  createRecord,
  createTask,
  deleteRecord,
  editRecord,
  enterWorkbench,
  firstOpenOnNewDevice,
  freshOtp,
  login,
  openBranch,
  openBranchMenu,
  openView,
  pushBranch,
  pushRound,
  syncGroup,
  t
} from '../support/index.js';

/**
 * 只在此设备的内容（ADMIN-US-234）的三端用例：三个 Playwright 项目跑同一份文件（AC#9），文案与 testid 相同。
 * 导出按钮一律 `unpushed-export`（按分支导出时带 `data-branch-id`）。
 */

const myChanges = (page: Page) => page.getByTestId('my-changes');
const pushableBadge = (page: Page) => syncGroup(page).getByTestId('sync-pushable-count');

/** 经侧栏打开「我的修改」，等清单载入完。 */
async function openMyChanges(page: Page) {
  await openView(page, '我的修改');
  await expect(myChanges(page)).toBeVisible();
  await expect(myChanges(page).locator('[data-loading]')).toHaveCount(0);
}

/** 记下页面发出的云端请求（命令入口、只读投影与函数）。 */
function cloudRequests(page: Page) {
  const sent: string[] = [];
  page.on('request', (request: Request) => {
    const url = request.url();
    if (url.includes('/collaboration-api/') || url.includes('/rest/v1/') || url.includes('/functions/v1/'))
      sent.push(url);
  });
  return sent;
}

/** 把下一次上传拦在发出之前（断网）：版本已在本机存成、云端什么都没收到，它成为「上次未完成上传的版本」。返回放开拦截的函数。 */
async function dropNextUpload(page: Page) {
  const receipts = /\/rest\/v1\/admin_receipts\?/;
  await page.route(receipts, route => route.abort('internetdisconnected'));
  return () => page.unroute(receipts);
}

test('离线时在「我的修改」页导出修改清单：下载 UTF-8 的 CSV，每行一个字段变化、列为分支到改后，实体与字段用界面标签、记录用显示名，涉及的记录数等于 ↑N（含上次未完成上传的版本里的）；导出不发网络请求、不改变计数（AC#4）', async ({
  page
}) => {
  const fixture = await roleFixture(page.request, 0, 'none');
  await login(page, fixture.accounts.editor);
  await enterWorkbench(page);
  await createTask(page, '导出');
  await createRecord(page, '资产分类', { 分类名: '办公' });
  await createRecord(page, '资产分类', { 分类名: '旧分类' });
  await pushBranch(page);
  // 修改 1 项并存成版本，上传在发出之前断网：这一项在上次未完成上传的版本里
  await editRecord(page, '资产分类', ['name', '办公'], { 分类名: ['办公', '办公设备'] });
  const release = await dropNextUpload(page);
  await expect(await pushRound(page, '断网前存成的版本')).toHaveAttribute('data-kind', 'failure');
  await release();
  // 工作树里再新增 1 项、删除 1 项
  await createRecord(page, '资产分类', { 分类名: '新分类' });
  await deleteRecord(page, '资产分类', ['name', '旧分类']);
  await expect(pushableBadge(page)).toHaveText('3');
  await openMyChanges(page);
  await page.context().setOffline(true);
  const sent = cloudRequests(page);
  const exported = page.getByTestId('unpushed-export');
  await expect(exported).toHaveAttribute('data-branch-id', /.+/);
  const [download] = await Promise.all([page.waitForEvent('download'), exported.click()]);
  expect(download.suggestedFilename()).toMatch(new RegExp(`^${t('修改清单')}-导出-\\d{4}-\\d{2}-\\d{2}\\.csv$`));
  const text = await readFile((await download.path())!, 'utf8');
  expect(text.startsWith('\uFEFF')).toBe(true);
  const lines = text.slice(1).trimEnd().split('\r\n');
  expect(lines[0]).toBe([t('分支'), t('实体'), t('记录'), t('操作'), t('字段'), t('改前'), t('改后')].join(','));
  const body = lines.slice(1).map(line => line.split(','));
  expect(new Set(body.map(cells => cells[2]))).toEqual(new Set(['办公设备', '新分类', '旧分类']));
  expect(body.every(cells => cells[0] === '导出' && cells[1] === t('分类'))).toBe(true);
  expect(body).toContainEqual(['导出', t('分类'), '办公设备', t('修改'), t('名称'), '办公', '办公设备']);
  expect(body).toContainEqual(['导出', t('分类'), '新分类', t('新增'), t('名称'), '', '新分类']);
  expect(body).toContainEqual(['导出', t('分类'), '旧分类', t('删除'), t('名称'), '旧分类', '']);
  expect(sent).toEqual([]);
  await expect(pushableBadge(page)).toHaveText('3');
  await expect(myChanges(page).getByTestId('my-changes-row')).toHaveCount(3);
});

test('已推送过的分支另有 2 项未推送修改：芯片显示「未推送 2」、分支状态仍是已推送；上下文条与「我的修改」页都写明未推送 2 项只存在于此设备、其他设备与成员看不到；推送后这句消失，再保存 1 项后重新出现并写明 1 项（AC#3）', async ({
  page
}) => {
  const fixture = await roleFixture(page.request, 0, 'none');
  await login(page, fixture.accounts.editor);
  await enterWorkbench(page);
  await createTask(page, '只在此设备');
  await createRecord(page, '资产分类', { 分类名: '起点' });
  await pushBranch(page);
  await createRecord(page, '资产分类', { 分类名: '甲' });
  await createRecord(page, '资产分类', { 分类名: '乙' });
  const notice = (scope: ReturnType<Page['getByTestId']>) => scope.getByTestId('unpushed-device-only');
  await expect(branchChip(page)).toContainText(t('未推送 {v0}', { v0: 2 }));
  await expect(branchChip(page)).toHaveAttribute('data-branch-state', 'pushed');
  // 上下文条在分支菜单里（D-28）
  const context = async () => (await openBranchMenu(page)).getByTestId('branch-context');
  await expect(notice(await context())).toHaveAttribute('data-unpushed', '2');
  await expect(notice(await context())).toHaveText(
    t('未推送 {v0} 项，只存在于此设备，其他设备与成员看不到', { v0: 2 })
  );
  await closeBranchMenu(page);
  await openMyChanges(page);
  await expect(notice(myChanges(page))).toHaveAttribute('data-unpushed', '2');
  await pushBranch(page);
  await expect(notice(myChanges(page))).toHaveCount(0);
  await openView(page, '分支');
  await expect(notice(await context())).toHaveCount(0);
  await closeBranchMenu(page);
  await expect(branchChip(page)).not.toContainText(t('未推送'));
  await createRecord(page, '资产分类', { 分类名: '丙' });
  await expect(notice(await context())).toHaveAttribute('data-unpushed', '1');
  await closeBranchMenu(page);
  await openMyChanges(page);
  await expect(notice(myChanges(page))).toHaveText(
    t('未推送 {v0} 项，只存在于此设备，其他设备与成员看不到', { v0: 1 })
  );
});

test('有两条分支各有未推送修改时退出账号：确认框逐行列出分支名与项数，写明只保存在此设备、退出不会删除、其他设备看不到；取消不变；先去推送切到第一条分支并打开「我的修改」页、账号未退出；仍然退出回到登录页，重新登录后两条分支的修改仍在（AC#1）', async ({
  page
}) => {
  const fixture = await roleFixture(page.request, 0, 'none');
  await login(page, fixture.accounts.editor);
  await enterWorkbench(page);
  await createTask(page, '分支甲');
  for (const name of ['甲一', '甲二', '甲三']) await createRecord(page, '资产分类', { 分类名: name });
  // 离开分支时内核把此刻的 ↑N 记进这条分支的本机记录（退出确认读它）：等 ↑N 算到 3 再建分支，否则记下的是还没算完的 2
  await expect(pushableBadge(page)).toHaveText('3');
  await createTask(page, '分支乙');
  await createRecord(page, '资产分类', { 分类名: '乙一' });
  await expect(pushableBadge(page)).toHaveText('1');
  const confirm = page.getByTestId('sign-out-confirm');
  const signOut = async () => {
    await accountMenu(page).click();
    await page
      .getByTestId('account-menu')
      .getByRole('button', { name: t('退出账号'), exact: true })
      .click();
    await expect(confirm).toBeVisible();
  };
  await signOut();
  const rows = confirm.getByTestId('sign-out-confirm-row');
  await expect(rows).toHaveCount(2);
  await expect(rows.nth(0)).toHaveAttribute('data-unpushed', '3');
  await expect(rows.nth(0)).toContainText('分支甲');
  await expect(rows.nth(1)).toHaveAttribute('data-unpushed', '1');
  await expect(rows.nth(1)).toContainText('分支乙');
  await expect(confirm).toContainText(
    t('这些修改只保存在此设备：退出不会删除它们，其他设备看不到；同一账号在此设备重新登录后仍在。')
  );
  await confirm.getByTestId('sign-out-cancel').click();
  await expect(confirm).toHaveCount(0);
  await expect(accountMenu(page)).toBeVisible();
  // 先去推送：切到第一条有未推送修改的分支，打开「我的修改」页；账号未退出
  await signOut();
  await confirm.getByTestId('sign-out-goto-push').click();
  await expect(page).toHaveURL(/\/my-changes(\?|$)/);
  await expect(branchChip(page)).toContainText(t('分支：{v0}', { v0: '分支甲' }), { timeout: 20_000 });
  await expect(myChanges(page).getByTestId('my-changes-row')).toHaveCount(3);
  await expect(accountMenu(page)).toBeVisible();
  // 仍然退出：回到登录页；同一账号重新登录后两条分支的修改仍在
  await signOut();
  await confirm.getByTestId('sign-out-anyway').click();
  await expect(page).toHaveURL(/\/login\?redirect=/);
  // 验证码用过即失效：重新登录换新的
  await login(page, await freshOtp(page.request, fixture.accounts.editor));
  await enterWorkbench(page);
  await openBranch(page, '分支甲');
  await expect(pushableBadge(page)).toHaveText('3');
  await openBranch(page, '分支乙');
  await expect(pushableBadge(page)).toHaveText('1');
});

test('设备离线且有未推送修改时退出账号：确认框写明离线不能推送、退出后要联网登录才能再打开这些修改；「先去推送」停用、点了不动并读出原因，取消、导出与仍然退出仍可用；取消后账号与修改不变（AC#2）', async ({
  page
}) => {
  const fixture = await roleFixture(page.request, 0, 'none');
  await login(page, fixture.accounts.editor);
  await enterWorkbench(page);
  await createTask(page, '离线退出');
  for (const name of ['离线甲', '离线乙']) await createRecord(page, '资产分类', { 分类名: name });
  await expect(pushableBadge(page)).toHaveText('2');
  const confirm = page.getByTestId('sign-out-confirm');
  await page.context().setOffline(true);
  try {
    await accountMenu(page).click();
    await page
      .getByTestId('account-menu')
      .getByRole('button', { name: t('退出账号'), exact: true })
      .click();
    await expect(confirm).toBeVisible();
    await expect(confirm.getByTestId('sign-out-confirm-row')).toHaveCount(1);
    await expect(confirm.getByTestId('sign-out-confirm-row')).toHaveAttribute('data-unpushed', '2');
    const reason = t('当前离线，不能推送；退出后要联网登录才能再打开这些修改');
    await expect(confirm).toContainText(reason);
    // 「先去推送」停用但仍可聚焦，描述指向写明原因的那一句；点它不动
    const push = confirm.getByTestId('sign-out-goto-push');
    await expect(push).toHaveAttribute('aria-disabled', 'true');
    const described = await push.getAttribute('aria-describedby');
    await expect(page.locator(`[id="${described}"]`)).toHaveText(reason);
    await push.click({ force: true });
    await expect(confirm).toBeVisible();
    await expect(page).not.toHaveURL(/\/my-changes(\?|$)/);
    // 其余动作可用
    await expect(confirm.getByTestId('sign-out-cancel')).toBeEnabled();
    await expect(confirm.getByTestId('unpushed-export')).toBeEnabled();
    await expect(confirm.getByTestId('sign-out-anyway')).toBeEnabled();
    await expect(confirm.getByTestId('sign-out-anyway')).not.toHaveAttribute('aria-disabled', 'true');
    await confirm.getByTestId('sign-out-cancel').click();
    await expect(confirm).toHaveCount(0);
    await expect(accountMenu(page)).toBeVisible();
    await expect(pushableBadge(page)).toHaveText('2');
  } finally {
    await page.context().setOffline(false);
  }
});

/**
 * 页面加载前替换持久存储接口（AC#10）：用例不依赖真实浏览器的决定。`grant` 是每次申请的结果；获准之后 `persisted()` 返回 true。
 * 申请次数与获准状态记在会话存储里，跨整页重新载入保留。
 */
async function stubPersistence(page: Page, grant: boolean) {
  await page.addInitScript(granted => {
    const read = () => Number(sessionStorage.getItem('e2e-persist-calls') ?? '0');
    Object.defineProperty(navigator.storage, 'persisted', {
      configurable: true,
      value: async () => sessionStorage.getItem('e2e-persisted') === 'true'
    });
    Object.defineProperty(navigator.storage, 'persist', {
      configurable: true,
      value: async () => {
        sessionStorage.setItem('e2e-persist-calls', String(read() + 1));
        if (granted) sessionStorage.setItem('e2e-persisted', 'true');
        return granted;
      }
    });
  }, grant);
}

/** 到目前为止申请持久存储的次数。 */
const persistCalls = (page: Page) => page.evaluate(() => Number(sessionStorage.getItem('e2e-persist-calls') ?? '0'));

test('浏览器拒绝持久存储：首次进入工作台申请一次，↑N 从 0 变为正数时再申请；「我的修改」页在「未推送 n 项，只存在于此设备」之后写明可能被自动清理；推送后再保存时又申请一次，保存与推送不受影响（AC#10）', async ({
  page
}) => {
  await stubPersistence(page, false);
  const fixture = await roleFixture(page.request, 0, 'none');
  await login(page, fixture.accounts.editor);
  await enterWorkbench(page);
  await expect.poll(() => persistCalls(page)).toBeGreaterThanOrEqual(1);
  const entered = await persistCalls(page);
  await createTask(page, '持久存储被拒');
  await createRecord(page, '资产分类', { 分类名: '第一条' });
  await expect.poll(() => persistCalls(page)).toBe(entered + 1);
  await createRecord(page, '资产分类', { 分类名: '第二条' });
  await expect(pushableBadge(page)).toHaveText('2');
  await openMyChanges(page);
  const risk = myChanges(page).getByTestId('storage-persistence');
  await expect(risk).toHaveAttribute('data-persisted', 'false');
  await expect(risk).toHaveText(t('浏览器可能在存储紧张或长期未使用时自动清理此设备的数据'));
  // 这句跟在「未推送 n 项，只存在于此设备」之后
  const deviceOnly = myChanges(page).getByTestId('unpushed-device-only');
  await expect(deviceOnly).toHaveAttribute('data-unpushed', '2');
  await expect
    .poll(() =>
      myChanges(page).evaluate(root => {
        const note = root.querySelector('[data-testid="unpushed-device-only"]');
        const risk = root.querySelector('[data-testid="storage-persistence"]');
        return Boolean(note && risk && note.compareDocumentPosition(risk) & Node.DOCUMENT_POSITION_FOLLOWING);
      })
    )
    .toBe(true);
  // 拒绝持久存储不影响导出
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    myChanges(page).getByTestId('unpushed-export').first().click()
  ]);
  expect(download.suggestedFilename()).toMatch(/\.csv$/);
  expect(await persistCalls(page)).toBe(entered + 1);
  await pushBranch(page);
  await expect(risk).toHaveCount(0);
  await createRecord(page, '资产分类', { 分类名: '推送后' });
  await expect.poll(() => persistCalls(page)).toBe(entered + 2);
  // 「此设备上的数据」顶部写同一句
  await accountMenu(page).click();
  await page.getByTestId('account-device-data').click();
  const top = page.getByTestId('device-data').getByTestId('storage-persistence');
  await expect(top).toHaveAttribute('data-persisted', 'false');
  await expect(top).toHaveText(t('浏览器可能在存储紧张或长期未使用时自动清理此设备的数据'));
});

test('浏览器授予持久存储：首次进入工作台申请一次即获准，之后保存修改不再申请；「我的修改」页不写可能被自动清理（AC#10）', async ({
  page
}) => {
  await stubPersistence(page, true);
  const fixture = await roleFixture(page.request, 0, 'none');
  await login(page, fixture.accounts.editor);
  await enterWorkbench(page);
  await expect.poll(() => persistCalls(page)).toBe(1);
  await createTask(page, '持久存储获准');
  await createRecord(page, '资产分类', { 分类名: '获准后' });
  await expect(pushableBadge(page)).toHaveText('1');
  await openMyChanges(page);
  await expect(myChanges(page).getByTestId('unpushed-device-only')).toHaveAttribute('data-unpushed', '1');
  await expect(myChanges(page).getByTestId('storage-persistence')).toHaveCount(0);
  expect(await persistCalls(page)).toBe(1);
  // 「此设备上的数据」写明不会被浏览器自动清理、主动清除站点数据仍会丢失
  await accountMenu(page).click();
  await page.getByTestId('account-device-data').click();
  const top = page.getByTestId('device-data').getByTestId('storage-persistence');
  await expect(top).toHaveAttribute('data-persisted', 'true');
  await expect(top).toHaveText(t('此设备的数据不会被浏览器自动清理；主动清除站点数据仍会丢失'));
});

test('从退出确认里导出修改清单：一个文件覆盖两条分支、共涉及 4 条记录，「分支」列区分两条分支；导出前后当前分支不变，修改与计数不变（AC#4、AC#1）', async ({
  page
}) => {
  const fixture = await roleFixture(page.request, 0, 'none');
  await login(page, fixture.accounts.editor);
  await enterWorkbench(page);
  await createTask(page, '导出甲');
  for (const name of ['甲一', '甲二', '甲三']) await createRecord(page, '资产分类', { 分类名: name });
  await createTask(page, '导出乙');
  await createRecord(page, '资产分类', { 分类名: '乙一' });
  await expect(pushableBadge(page)).toHaveText('1');
  await accountMenu(page).click();
  await page
    .getByTestId('account-menu')
    .getByRole('button', { name: t('退出账号'), exact: true })
    .click();
  const confirm = page.getByTestId('sign-out-confirm');
  await expect(confirm).toBeVisible();
  const [download] = await Promise.all([page.waitForEvent('download'), confirm.getByTestId('unpushed-export').click()]);
  const text = await readFile((await download.path())!, 'utf8');
  const body = text
    .slice(1)
    .trimEnd()
    .split('\r\n')
    .slice(1)
    .map(line => line.split(','));
  expect(new Set(body.map(cells => cells[0]))).toEqual(new Set(['导出甲', '导出乙']));
  expect(new Set(body.map(cells => `${cells[0]}/${cells[2]}`)).size).toBe(4);
  await confirm.getByTestId('sign-out-cancel').click();
  await expect(branchChip(page)).toContainText(t('分支：{v0}', { v0: '导出乙' }));
  await expect(pushableBadge(page)).toHaveText('1');
  await openBranch(page, '导出甲');
  await expect(pushableBadge(page)).toHaveText('3');
});

test('有修改保存后超过 7 天还没推送：打开应用时页面顶部提示一次，写明项数与停留天数；选稍后之后同一天再打开不再弹出，次日再弹；去推送到「我的修改」页，那里常驻同一条提醒；状态标识的读屏描述带上它、文字不变（AC#8）', async ({
  page
}) => {
  const fixture = await roleFixture(page.request, 0, 'none');
  await login(page, fixture.accounts.editor);
  await enterWorkbench(page);
  await createTask(page, '长期未推送');
  for (const name of ['旧甲', '旧乙']) await createRecord(page, '资产分类', { 分类名: name });
  await expect(pushableBadge(page)).toHaveText('2');
  const banner = page.locator('[data-placement="banner"] [data-testid="stale-reminder"]');
  // 2 天：没到阈值，不提醒
  await ageUnpushed(page, 2);
  await page.reload();
  await expect(accountMenu(page)).toBeVisible();
  await expect(banner).toHaveCount(0);
  await ageUnpushed(page, 9);
  await page.reload();
  await expect(banner).toHaveAttribute('data-unpushed', '2');
  await expect(banner).toHaveAttribute('data-days', '9');
  await expect(banner).toContainText(
    t('有 {v0} 项修改已在此设备上停留 {v1} 天未推送，只存在于此设备', { v0: 2, v1: 9 })
  );
  await banner.getByTestId('stale-reminder-later').click();
  await expect(banner).toHaveCount(0);
  await page.reload();
  await expect(accountMenu(page)).toBeVisible();
  await expect(banner).toHaveCount(0);
  // 次日：「稍后」记下的本机日期改成昨天
  await page.evaluate(() => {
    const yesterday = new Date(Date.now() - 86_400_000);
    const date = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;
    for (let index = 0; index < localStorage.length; index++) {
      const key = localStorage.key(index)!;
      if (key.startsWith('admin-collaboration-stale-later:')) localStorage.setItem(key, date);
    }
  });
  await page.reload();
  await expect(banner).toBeVisible();
  await banner.getByTestId('stale-reminder-push').click();
  await expect(page).toHaveURL(/\/my-changes(\?|$)/);
  await expect(banner).toHaveCount(0);
  await expect(myChanges(page).getByTestId('stale-reminder')).toContainText(
    t('有 {v0} 项修改已在此设备上停留 {v1} 天未推送，只存在于此设备', { v0: 2, v1: 9 })
  );
  const status = page.getByTestId('sync-status');
  await expect(status).toHaveText(t('在线'));
  const described = await status.getAttribute('aria-describedby');
  await expect(page.locator(`[id="${described}"]`)).toContainText(
    t('有 {v0} 项修改已在此设备上停留 {v1} 天未推送，只存在于此设备', { v0: 2, v1: 9 })
  );
});

test(
  '阈值配置为 1 天（用例构建的阈值开关代替二次开发者改 app.config.json）：修改停留 2 天就提醒；推送之后提醒从顶部、「我的修改」页与读屏描述里消失；再保存并停留 2 天后又提醒，放弃修改之后同样消失（AC#8）',
  { tag: '@local-fixture' },
  async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('admin-e2e.stale-unpushed-days', '1'));
    const fixture = await roleFixture(page.request, 0, 'none');
    await login(page, fixture.accounts.editor);
    await enterWorkbench(page);
    await createTask(page, '一天阈值');
    for (const name of ['阈值甲', '阈值乙']) await createRecord(page, '资产分类', { 分类名: name });
    await expect(pushableBadge(page)).toHaveText('2');
    const banner = page.locator('[data-placement="banner"] [data-testid="stale-reminder"]');
    const reminder = t('有 {v0} 项修改已在此设备上停留 {v1} 天未推送，只存在于此设备', { v0: 2, v1: 2 });
    await ageUnpushed(page, 2);
    await page.reload();
    await expect(banner).toHaveAttribute('data-days', '2');
    await expect(banner).toContainText(reminder);
    await banner.getByTestId('stale-reminder-push').click();
    await expect(myChanges(page).getByTestId('stale-reminder')).toContainText(reminder);
    const status = page.getByTestId('sync-status');
    const described = await status.getAttribute('aria-describedby');
    await expect(page.locator(`[id="${described}"]`)).toContainText(reminder);
    // 刷新后的进入还在收尾时同步按钮按「正在进入工作台」停用：等它成为可用的推送
    await expect(syncGroup(page).getByTestId('sync-action')).toHaveAttribute(
      'data-action',
      'push',
      firstOpenOnNewDevice
    );
    await pushBranch(page);
    await expect(pushableBadge(page)).toHaveCount(0);
    await expect(page.getByTestId('stale-reminder')).toHaveCount(0);
    const describedAfter = await status.getAttribute('aria-describedby');
    if (describedAfter) await expect(page.locator(`[id="${describedAfter}"]`)).not.toContainText(reminder);
    // 再保存 1 项、停留 2 天：又提醒；放弃修改之后提醒消失
    await createRecord(page, '资产分类', { 分类名: '阈值丙' });
    await expect(pushableBadge(page)).toHaveText('1');
    await ageUnpushed(page, 2);
    await page.reload();
    const again = t('有 {v0} 项修改已在此设备上停留 {v1} 天未推送，只存在于此设备', { v0: 1, v1: 2 });
    await expect(banner).toContainText(again);
    // 顶部那次提示是打开时的一次性提示，选「稍后」收起；之后看「我的修改」页常驻的那条与读屏描述
    await banner.getByTestId('stale-reminder-later').click();
    await openMyChanges(page);
    await expect(myChanges(page).getByTestId('stale-reminder')).toContainText(again);
    await myChanges(page).getByTestId('my-changes-discard').click();
    await page.getByTestId('my-changes-discard-dialog').getByTestId('my-changes-discard-confirm').click();
    await expect(pushableBadge(page)).toHaveCount(0);
    await expect(page.getByTestId('stale-reminder')).toHaveCount(0);
    const describedLast = await status.getAttribute('aria-describedby');
    if (describedLast) await expect(page.locator(`[id="${describedLast}"]`)).not.toContainText(again);
  }
);
