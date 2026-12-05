import { expect, test, type Browser, type Page } from '@playwright/test';
import type { Permission } from '../../src/model.js';
import { roleFixture, type RoleFixture } from '../fixtures.js';
import {
  accountContext,
  accountMenu,
  act,
  api,
  branchChip,
  closeBranchMenu,
  createRecord,
  createTask,
  editor,
  enterWorkbench,
  entityTab,
  expectInviteState,
  expectList,
  fillField,
  freshOtp,
  holdRealtime,
  issueInvitation,
  login,
  mergeToMain,
  openBranchMenu,
  openView,
  pullBranch,
  pushBranch,
  pushRound,
  rows,
  rpc,
  scope,
  secondTab,
  spaceSnapshot,
  state,
  syncAction,
  syncGroup,
  t
} from '../support/index.js';

/**
 * 权限变化的即时反馈（ADMIN-US-233 步骤一）的三端用例：三个 Playwright 项目跑同一份文件（AC#9），条目、动作与停用原因的文案和
 * testid 相同。管理员经命令入口调整成员权限（`member` 命令），被调整的页面不刷新，靠成员变化的失效通知重读授权快照。
 * 条目卡片挂在「我的修改」页的需要处理区块里（`attention-item`，`data-kind="permission"`，动作 `attention-action`）。
 */

const myChanges = (page: Page) => page.getByTestId('my-changes');
const permissionItem = (page: Page) =>
  myChanges(page).locator(
    '[data-testid="my-changes-attention"] [data-testid="attention-item"][data-kind="permission"]'
  );
const pushableBadge = (page: Page) => syncGroup(page).getByTestId('sync-pushable-count');
const addButton = (page: Page) => editor(page).getByRole('button', { name: t('+ 新增'), exact: true });
/** 通知页上的角色变更通知（新的在上）。 */
const roleNotices = (page: Page) => page.locator('[data-notice-kind="role-changed"]');
/** 角色变更通知里写明调整人、原角色与新角色的那一句。 */
const roleChange = (fixture: RoleFixture, from: string, to: string) =>
  t('{v0} 把你的角色由「{v1}」改为「{v2}」', { v0: fixture.accounts.admin.email, v1: t(from), v2: t(to) });

/** 经侧栏打开「我的修改」，等清单载入完。 */
async function openMyChanges(page: Page) {
  await openView(page, '我的修改');
  await expect(myChanges(page)).toBeVisible();
  await expect(myChanges(page).locator('[data-loading]')).toHaveCount(0);
}

/** 某个元素经 `aria-describedby` 读出的原因。 */
async function describedReason(page: Page, target: ReturnType<Page['getByTestId']>) {
  const id = await target.getAttribute('aria-describedby');
  return id ? page.locator(`[id="${id}"]`).textContent() : null;
}

/** 管理员在自己的浏览器上下文里把一名成员（默认编辑者）的权限改成给定的几项（`member` 命令，带当前的成员代次）。 */
async function setEditorPermissions(
  browser: Browser,
  baseURL: string | undefined,
  fixture: RoleFixture,
  permissions: readonly Permission[],
  active = true,
  who: keyof RoleFixture['accounts'] = 'editor'
) {
  const context = await browser.newContext({ baseURL });
  const admin = await context.newPage();
  // 同一个管理员可能在一个用例里调整两次：验证码用过即失效，每次换新的
  await login(admin, await freshOtp(admin.request, fixture.accounts.admin));
  await enterWorkbench(admin);
  const stack = { supabaseUrl: fixture.supabaseUrl, supabaseKey: fixture.supabaseKey };
  const [membership] = await rows<{ generation: number }>(
    admin,
    stack,
    `admin_members?${scope(fixture.workbench)}&user_id=eq.${fixture.accounts[who].id}&select=generation`
  );
  await act(admin, fixture.workbench, {
    type: 'member',
    userId: fixture.accounts[who].id,
    permissions,
    active,
    expectedGeneration: membership!.generation
  });
  await context.close();
}

/** 编辑者进入工作台（主干保护：需要审核），新建一条分支并存三条分类，都没推送。 */
async function threeUnpushed(page: Page, branch: string) {
  const fixture = await roleFixture(page.request, 0, 'review');
  await login(page, fixture.accounts.editor);
  await enterWorkbench(page);
  await createTask(page, branch);
  for (const name of ['降权前甲', '降权前乙', '降权前丙']) await createRecord(page, '资产分类', { 分类名: name });
  await expect(pushableBadge(page)).toHaveText('3');
  return fixture;
}

test('编辑者被改为只读成员：不刷新仍在同一条分支、3 项修改照常显示；写入口消失，推送保留但停用并读出现在是只读成员；需要处理出现一条，写明新角色、3 项仍保留与恢复编辑权后即可推送，动作是导出修改清单与放弃修改（AC#1）', async ({
  page,
  browser,
  baseURL
}) => {
  const fixture = await threeUnpushed(page, '降权');
  await setEditorPermissions(browser, baseURL, fixture, ['read']);
  await expect(async () => {
    expect(await describedReason(page, syncAction(page))).toContain(t('你在工作台是只读成员，没有编辑权'));
  }).toPass({ timeout: 30_000 });
  await expect(branchChip(page)).toContainText(t('分支：降权'));
  await expect(pushableBadge(page)).toHaveText('3');
  await expect(syncAction(page)).toHaveAttribute('aria-disabled', 'true');
  await entityTab(page, '资产分类');
  await expect(addButton(page)).toHaveCount(0);
  await openMyChanges(page);
  await expect(myChanges(page).getByTestId('my-changes-row')).toHaveCount(3);
  const item = permissionItem(page);
  await expect(item).toHaveCount(1);
  await expect(item).toContainText(t('只读成员'));
  await expect(item).toContainText('3');
  await expect(item).toContainText(t('恢复编辑权后即可推送'));
  await expect(item).toContainText(fixture.accounts.admin.email);
  const actions = item.getByTestId('attention-action');
  await expect(actions).toHaveCount(2);
  await expect(actions.nth(0)).toHaveAttribute('data-action', 'export');
  await expect(actions.nth(1)).toHaveAttribute('data-action', 'discard');
  // 同一事件只进一个入口：通知列表与未读数不含这次变更
  await openView(page, '通知');
  await expect(page.getByRole('heading', { name: t('通知（{v0} 条未读）', { v0: 0 }) })).toBeVisible();
  await expect(roleNotices(page)).toHaveCount(0);
});

test('条目上点「放弃修改」：确认框列出将丢失的 3 项，确认后条目消失、↑N 归零，角色仍是只读成员（AC#3）', async ({
  page,
  browser,
  baseURL
}) => {
  const fixture = await threeUnpushed(page, '放弃降权前的');
  await setEditorPermissions(browser, baseURL, fixture, ['read']);
  await openMyChanges(page);
  const item = permissionItem(page);
  await expect(item).toHaveCount(1, { timeout: 30_000 });
  await item.locator('[data-testid="attention-action"][data-action="discard"]').click();
  const dialog = page.getByTestId('attention-discard-dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.getByTestId('attention-discard-row')).toHaveCount(3);
  await dialog.getByTestId('attention-discard-confirm').click();
  await expect(item).toHaveCount(0);
  await expect(pushableBadge(page)).toHaveCount(0);
  // 角色仍是只读成员：页底的推送保留、读出没有编辑权（顶栏同步按钮在 ↑N 归零后换成检查更新）
  expect(await describedReason(page, myChanges(page).getByTestId('my-changes-action'))).toContain(
    t('你在工作台是只读成员，没有编辑权')
  );
  // 条目消失后那条降权通知回到列表，已标为已读（账号级）
  await openView(page, '通知');
  await expect(roleNotices(page)).toHaveCount(1);
  await expect(roleNotices(page)).toContainText(roleChange(fixture, '编辑者', '只读成员'));
  await expect(roleNotices(page)).toContainText(t('已读'));
});

test('管理员把我改回编辑者：不刷新，写入口与推送恢复，条目自动消失，3 项修改仍在且可推送（AC#3）', async ({
  page,
  browser,
  baseURL
}) => {
  const fixture = await threeUnpushed(page, '改回编辑者');
  // 同一账号的另一台设备：没有未推送修改，停在通知页
  const other = await accountContext(browser, baseURL, await freshOtp(page.request, fixture.accounts.editor));
  await enterWorkbench(other.page);
  await openView(other.page, '通知');
  await setEditorPermissions(browser, baseURL, fixture, ['read']);
  await openMyChanges(page);
  await expect(permissionItem(page)).toHaveCount(1, { timeout: 30_000 });
  // 那台设备上降权通知照常显示、未读
  const demoted = roleNotices(other.page).filter({ hasText: roleChange(fixture, '编辑者', '只读成员') });
  await expect(demoted).toHaveCount(1, { timeout: 30_000 });
  await expect(demoted).toContainText(t('未读'));
  await setEditorPermissions(browser, baseURL, fixture, ['read', 'edit', 'comment']);
  await expect(permissionItem(page)).toHaveCount(0, { timeout: 30_000 });
  await expect(pushableBadge(page)).toHaveText('3');
  await expect(syncAction(page)).toHaveAttribute('data-action', 'push');
  await expect(syncAction(page)).not.toHaveAttribute('aria-disabled', 'true');
  await entityTab(page, '资产分类');
  await expect(addButton(page)).toBeVisible();
  // 条目消失后，另一台设备上那条降权通知随之显示已读；另收到一条改回编辑者的通知
  await expect(demoted).toContainText(t('已读'), { timeout: 30_000 });
  const restored = roleNotices(other.page).filter({ hasText: roleChange(fixture, '只读成员', '编辑者') });
  await expect(restored).toHaveCount(1);
  await expect(restored).toContainText(t('未读'));
  await other.context.close();
});

test('合并者、没有未推送修改：管理员把我改为审核者、再改回合并者；每次不刷新即按新角色重算写入口，各收到一条通知写明调整人、原角色与新角色，需要处理不出现条目（AC#2）', async ({
  page,
  browser,
  baseURL
}) => {
  const fixture = await roleFixture(page.request, 0, 'review');
  await login(page, fixture.accounts.merger);
  await enterWorkbench(page);
  await entityTab(page, '资产分类');
  await expect(addButton(page)).toBeVisible();
  await setEditorPermissions(browser, baseURL, fixture, fixture.permissions.reviewer as Permission[], true, 'merger');
  await expect(addButton(page)).toHaveCount(0, { timeout: 30_000 });
  await openView(page, '通知');
  await expect(roleNotices(page)).toHaveCount(1, { timeout: 30_000 });
  await expect(roleNotices(page).first()).toContainText(roleChange(fixture, '合并者', '审核者'));
  await setEditorPermissions(browser, baseURL, fixture, fixture.permissions.merger as Permission[], true, 'merger');
  await expect(roleNotices(page)).toHaveCount(2, { timeout: 30_000 });
  await expect(roleNotices(page).first()).toContainText(roleChange(fixture, '审核者', '合并者'));
  await openMyChanges(page);
  await expect(myChanges(page).locator('[data-testid="attention-item"]')).toHaveCount(0);
  await entityTab(page, '资产分类');
  await expect(addButton(page)).toBeVisible();
});

test('合并者在一条分支上有 2 项未推送修改：管理员把我改为编辑者；不刷新只收到一条通知，需要处理不出现条目，2 项修改不受影响、仍可推送（AC#2）', async ({
  page,
  browser,
  baseURL
}) => {
  const fixture = await roleFixture(page.request, 0, 'review');
  await login(page, fixture.accounts.merger);
  await enterWorkbench(page);
  await createTask(page, '合并者降为编辑者');
  for (const name of ['合并者甲', '合并者乙']) await createRecord(page, '资产分类', { 分类名: name });
  await expect(pushableBadge(page)).toHaveText('2');
  await setEditorPermissions(browser, baseURL, fixture, fixture.permissions.editor as Permission[], true, 'merger');
  await openView(page, '通知');
  await expect(roleNotices(page)).toHaveCount(1, { timeout: 30_000 });
  await expect(roleNotices(page)).toContainText(roleChange(fixture, '合并者', '编辑者'));
  await openMyChanges(page);
  await expect(myChanges(page).locator('[data-testid="attention-item"]')).toHaveCount(0);
  await expect(pushableBadge(page)).toHaveText('2');
  await expect(syncAction(page)).toHaveAttribute('data-action', 'push');
  await expect(syncAction(page)).not.toHaveAttribute('aria-disabled', 'true');
});

test('同一账号三个标签页（两个在工作台、一个在本机数据）时被改为只读成员：工作台的两个都不刷新即停用写入口与推送，需要处理各只有同一条；在其中一个放弃修改后另一个随之消失；本机数据的标签页没有变化（AC#7）', async ({
  page,
  browser,
  baseURL
}) => {
  const fixture = await threeUnpushed(page, '三个标签页');
  const second = await secondTab(page);
  await expect(pushableBadge(second)).toHaveText('3', { timeout: 20_000 });
  const local = await secondTab(page, '/local/entities/assets/AssetCategory');
  const localAdd = local.getByRole('button', { name: t('+ 新增'), exact: true });
  await expect(localAdd).toBeVisible({ timeout: 20_000 });
  await setEditorPermissions(browser, baseURL, fixture, ['read']);
  for (const tab of [page, second]) {
    await expect(async () => {
      expect(await describedReason(tab, syncAction(tab))).toContain(t('你在工作台是只读成员，没有编辑权'));
    }).toPass({ timeout: 30_000 });
    await entityTab(tab, '资产分类');
    await expect(addButton(tab)).toHaveCount(0);
    await openMyChanges(tab);
    await expect(permissionItem(tab)).toHaveCount(1);
    await expect(permissionItem(tab)).toHaveAttribute('data-id', 'permission');
  }
  await permissionItem(page).locator('[data-testid="attention-action"][data-action="discard"]').click();
  await page.getByTestId('attention-discard-dialog').getByTestId('attention-discard-confirm').click();
  await expect(permissionItem(page)).toHaveCount(0);
  await expect(permissionItem(second)).toHaveCount(0, { timeout: 30_000 });
  // 本机数据的标签页：写入口照常，没有需要处理、没有无权访问页
  await expect(localAdd).toBeVisible();
  await expect(local.getByTestId('space-unavailable')).toHaveCount(0);
  await expect(local.getByTestId('attention-item')).toHaveCount(0);
});

test('实时连接中断期间被改为只读成员、又保存了 2 项（共 5 项）：直接推送被服务端拒绝，页面不跳走、工作台不被锁定，随即出现同样的条目并计入这 5 项；在条目上放弃修改后 ↑N 归零（AC#6）', async ({
  page,
  browser,
  baseURL
}) => {
  const realtime = await holdRealtime(page);
  const fixture = await threeUnpushed(page, '断连降权');
  // 实时通知不转给页面：本页不知道已被降权，授权快照仍是编辑者的，照常能保存
  // 同时钉住周期核对读的工作区行：每 10 秒的核对会在静音期间自己查到降权，实体页的「+ 新增」随即消失，用例就没有「本页还不知道」的现场
  realtime.mute({ pinWorkspaceRow: true });
  await setEditorPermissions(browser, baseURL, fixture, ['read']);
  for (const name of ['断连甲', '断连乙']) await createRecord(page, '资产分类', { 分类名: name });
  await expect(pushableBadge(page)).toHaveText('5');
  await expect(await pushRound(page)).toHaveAttribute('data-kind', 'failure');
  await expect(branchChip(page)).toContainText(t('分支：断连降权'));
  await expect(async () => {
    expect(await describedReason(page, syncAction(page))).toContain(t('你在工作台是只读成员，没有编辑权'));
  }).toPass({ timeout: 30_000 });
  await openMyChanges(page);
  const item = permissionItem(page);
  await expect(item).toHaveCount(1);
  await expect(item).toContainText('5');
  await expect(pushableBadge(page)).toHaveText('5');
  await item.locator('[data-testid="attention-action"][data-action="discard"]').click();
  const dialog = page.getByTestId('attention-discard-dialog');
  await expect(dialog.getByTestId('attention-discard-row')).toHaveCount(5);
  await dialog.getByTestId('attention-discard-confirm').click();
  await expect(item).toHaveCount(0);
  await expect(pushableBadge(page)).toHaveCount(0);
  realtime.unmute();
});

test('被改为只读成员、当前分支仅在此设备有 2 项未推送修改；主干有 1 个新版本（另一条记录）：点拉取主干照常落地，当前分支不自动带入、2 项原样留在原分支、↑2 不变；常驻提示写明还有 1 个主干版本未并入与恢复编辑权后可以推送，没有更新分支的入口，也没有写入被拒的错误（AC#11）', async ({
  page,
  browser,
  baseURL
}) => {
  const fixture = await roleFixture(page.request, 0, 'none');
  await login(page, fixture.accounts.editor);
  await enterWorkbench(page);
  await createTask(page, '只读后拉取');
  for (const name of ['只读后甲', '只读后乙']) await createRecord(page, '资产分类', { 分类名: name });
  await expect(pushableBadge(page)).toHaveText('2');
  await setEditorPermissions(browser, baseURL, fixture, ['read']);
  await expect(async () => {
    expect(await describedReason(page, syncAction(page))).toContain(t('你在工作台是只读成员，没有编辑权'));
  }).toPass({ timeout: 30_000 });
  // 合并者在另一个上下文里保存、推送并一键合并到主干
  const merger = await accountContext(browser, baseURL, fixture.accounts.merger);
  await enterWorkbench(merger.page);
  await createRecord(merger.page, '资产分类', { 分类名: '主干的新版本' });
  await pushBranch(merger.page);
  await mergeToMain(merger.page);
  await merger.context.close();
  await expect(syncGroup(page).getByTestId('sync-pullable-count')).toHaveText('1', { timeout: 30_000 });
  await pullBranch(page);
  await expect(page.getByTestId('sync-result')).toHaveAttribute('data-kind', 'success');
  await expect(branchChip(page)).toContainText(t('分支：只读后拉取'));
  await expect(pushableBadge(page)).toHaveText('2');
  await expectList(page, '资产分类', 'name', ['只读后甲', '只读后乙']);
  // 落后说明在分支菜单里（D-28）
  const behind = (await openBranchMenu(page)).getByTestId('branch-behind');
  await expect(behind).toHaveAttribute('data-behind', '1');
  await expect(behind).toContainText(t('你现在没有编辑权：这些修改原样留在这条分支上，恢复编辑权后可以推送'));
  await closeBranchMenu(page);
  await expect(page.getByRole('button', { name: t('更新分支'), exact: true })).toHaveCount(0);
  await expect(page.getByRole('alert')).toHaveCount(0);
});

test('被移出工作台（页面上 2 项未推送修改、一张表单有未保存输入）：不刷新即显示无权访问页，写明保留并锁定 2 项、未保存的输入没有保留，给出重新加入与到「此设备上的数据」移除两条出路；账号仍登录，那里的副本标为已锁定并显示 2 项；刷新后仍是这张页（AC#4）', async ({
  page,
  browser,
  baseURL
}) => {
  const fixture = await roleFixture(page.request, 0, 'none');
  await login(page, fixture.accounts.editor);
  await enterWorkbench(page);
  await createTask(page, '被移出');
  for (const name of ['移出前甲', '移出前乙']) await createRecord(page, '资产分类', { 分类名: name });
  await expect(pushableBadge(page)).toHaveText('2');
  await entityTab(page, '资产分类');
  await addButton(page).click();
  await fillField(page, '分类名', '还没保存');
  await setEditorPermissions(browser, baseURL, fixture, ['read', 'edit', 'comment'], false);
  const unavailable = page.locator('[data-testid="space-unavailable"][data-reason="no-access"]');
  await expect(unavailable).toBeVisible({ timeout: 30_000 });
  const notice = page.getByTestId('space-left-notice');
  await expect(notice).toHaveAttribute('data-unpushed', '2');
  await expect(notice).toContainText(t('当时表单里未保存的输入没有保留。'));
  await expect(notice).toContainText(t('重新被邀请加入后，这些修改解锁、可以继续：从邀请链接加入即可。'));
  await expect(accountMenu(page)).toBeVisible();
  await notice.getByTestId('space-left-device-data').click();
  const copy = page.getByTestId('device-data').locator('[data-testid="device-data-row"][data-row-kind="workbench"]');
  await expect(copy).toHaveAttribute('data-state', 'locked');
  await expect(copy).toHaveAttribute('data-unpushed', '2');
  await page.reload();
  await expect(unavailable).toBeVisible({ timeout: 30_000 });
  await expect(page.getByTestId('space-left-notice')).toHaveAttribute('data-unpushed', '2');
  await expect(page.getByTestId('space-left-notice')).not.toContainText(t('当时表单里未保存的输入没有保留。'));
});

test('被移出后重新被邀请：从邀请链接加入后联网核对成员关系、副本解锁，2 项未推送修改仍在原分支上；新角色有编辑权，可以推送（AC#5）', async ({
  page,
  browser,
  baseURL
}) => {
  const fixture = await roleFixture(page.request, 0, 'none');
  await login(page, fixture.accounts.editor);
  await enterWorkbench(page);
  await createTask(page, '重新加入');
  for (const name of ['重新加入甲', '重新加入乙']) await createRecord(page, '资产分类', { 分类名: name });
  await expect(pushableBadge(page)).toHaveText('2');
  await setEditorPermissions(browser, baseURL, fixture, ['read', 'edit', 'comment'], false);
  await expect(page.locator('[data-testid="space-unavailable"][data-reason="no-access"]')).toBeVisible({
    timeout: 30_000
  });
  // 管理员重新邀请（编辑者角色）；被移出的人从邀请链接加入
  const admin = await accountContext(browser, baseURL, await freshOtp(page.request, fixture.accounts.admin));
  await enterWorkbench(admin.page);
  const invite = await issueInvitation(admin.page, fixture.workbench, fixture.accounts.editor.email);
  await admin.context.close();
  await page.goto(invite.link);
  await expectInviteState(page, 'joinable');
  await page.getByTestId('invite-join').click();
  await enterWorkbench(page);
  await expect(branchChip(page)).toContainText(t('分支：重新加入'), { timeout: 30_000 });
  await expect(pushableBadge(page)).toHaveText('2');
  await expect(syncAction(page)).toHaveAttribute('data-action', 'push');
  await expect(syncAction(page)).not.toHaveAttribute('aria-disabled', 'true');
  await expect(await pushRound(page)).toHaveAttribute('data-kind', 'success');
  await expect(pushableBadge(page)).toHaveCount(0);
});

test('降为只读后绕过界面：推送、合并与改角色命令逐一被服务端拒绝，分支、主干与成员数据无变化；被移出后用同一会话读不到任何版本，记录与通知为空（AC#8）', async ({
  page,
  browser,
  baseURL
}) => {
  const realtime = await holdRealtime(page);
  const fixture = await roleFixture(page.request, 0, 'none');
  const space = fixture.workbench;
  const stack = { supabaseUrl: fixture.supabaseUrl, supabaseKey: fixture.supabaseKey };
  await login(page, fixture.accounts.editor);
  await enterWorkbench(page);
  await createTask(page, '绕过界面');
  await createRecord(page, '资产分类', { 分类名: '已推送' });
  await pushBranch(page);
  await createRecord(page, '资产分类', { 分类名: '未推送' });
  // 本页不知道已被降权，照常发出推送
  realtime.mute();
  await setEditorPermissions(browser, baseURL, fixture, ['read']);
  const before = await spaceSnapshot(page, stack, space);
  await expect(await pushRound(page)).toHaveAttribute('data-kind', 'failure');
  const task = (await state(page, fixture, space)).tasks.find(item => item.name === '绕过界面')!;
  const merge = await api(page, space, {
    type: 'merge_branch',
    taskId: task.id,
    title: '绕过界面',
    description: '',
    expectedSource: task.head
  });
  expect(merge.status).toBe(403);
  const [membership] = await rows<{ generation: number }>(
    page,
    stack,
    `admin_members?${scope(space)}&user_id=eq.${fixture.accounts.editor.id}&select=generation`
  );
  const promote = await api(page, space, {
    type: 'member',
    userId: fixture.accounts.editor.id,
    permissions: ['read', 'edit', 'comment', 'manage'],
    active: true,
    expectedGeneration: membership!.generation
  });
  expect(promote.status).toBe(403);
  expect(await spaceSnapshot(page, stack, space)).toEqual(before);
  realtime.unmute();
  // 被移出：同一会话读不到任何版本（只读函数返回 NULL），版本内容与通知为空
  await setEditorPermissions(browser, baseURL, fixture, ['read'], false);
  const where = { p_team_id: space.teamId, p_app_id: space.appId };
  expect(
    await rpc(page, stack, 'admin_commit_exchange', { ...where, p_ref: 'shared', p_known: [], p_limit: 100 })
  ).toEqual({ status: 200, body: null });
  expect(
    await rpc(page, stack, 'admin_commit_history', { ...where, p_from: task.head, p_until: null, p_limit: 100 })
  ).toEqual({ status: 200, body: null });
  expect(await rows(page, stack, `admin_commits?${scope(space)}&select=id`)).toEqual([]);
  expect(await rows(page, stack, `admin_notifications?${scope(space)}&select=id`)).toEqual([]);
});

test('表单里有未保存的输入时被改为只读成员：表单不被关闭，输入保留、可复制；点保存被拒并说明原因，输入仍在（AC#10）', async ({
  page,
  browser,
  baseURL
}) => {
  const fixture = await threeUnpushed(page, '表单降权');
  await entityTab(page, '资产分类');
  await addButton(page).click();
  await fillField(page, '分类名', '降权时还没保存');
  await setEditorPermissions(browser, baseURL, fixture, ['read']);
  await expect(async () => {
    expect(await describedReason(page, syncAction(page))).toContain(t('你在工作台是只读成员，没有编辑权'));
  }).toPass({ timeout: 30_000 });
  const input = page.getByRole('group', { name: new RegExp(`^${t('分类名')}( \\*)?$`) }).locator('input');
  await expect(input).toHaveValue('降权时还没保存');
  // 可复制：选中输入里的文字
  await input.selectText();
  expect(await input.evaluate(node => (node as HTMLInputElement).selectionEnd)).toBe('降权时还没保存'.length);
  await page.getByRole('button', { name: t('保存'), exact: true }).click();
  await expect(page.getByText(t('你在工作台是只读成员，没有编辑权'), { exact: false }).first()).toBeVisible();
  await expect(input).toHaveValue('降权时还没保存');
  await expect(pushableBadge(page)).toHaveText('3');
});
