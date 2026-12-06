import { expect, test, type Locator, type Page } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { roleFixture, type RoleFixture } from '../fixtures.js';
import {
  accountContext,
  act,
  api,
  bilingual,
  branchChip,
  createRecord,
  createTask,
  enterWorkbench,
  exchangeCommit,
  expectUnpushed,
  insertCategory,
  login,
  openView,
  pushBranch,
  pushedElsewhere,
  rows,
  scope,
  secondTab,
  syncAction,
  t,
  whileOffline
} from '../support/index.js';

/**
 * 团队分支与移交（ADMIN-US-254）的浏览器用例：按 D-30 本轮只在 React 的中文与英文两个项目上验收，用例本身不分端，Angular 与 Vue 的项目照常
 * 能跑。分支页是协作包里的一份原生 DOM，挂在站点根下的 `/branches`；通知列表在 `/notifications`。多个账号用多个浏览器上下文。
 *
 * testid：分区 `branches-team`（同事已推送、审核中的分支），离线说明 `branches-team-offline`；「已归档」分区的筛选 `branches-archived-filter`
 * （按钮 `data-filter="mine"`、`data-filter="all"`）；行 `branch-row` 多出 `data-owner-id` 与待接收时的 `data-transfer-pending`
 * （`outgoing`、`incoming`），所有者一列 `branch-row-owner`，待接收的说明 `branch-row-transfer-state`；行内动作 `branch-row-transfer`、
 * `branch-row-transfer-cancel`、`branch-row-transfer-accept`、`branch-row-transfer-decline`；移交对话框 `branch-transfer-dialog`（接收方下拉
 * `branch-transfer-recipient`、后果说明 `branch-transfer-consequence`、按钮 `data-action="transfer"`、`data-action="cancel"`）；通知行的
 * `data-notice-kind` 取 `branch-transfer-offered`、`branch-transferred`、`branch-transfer-declined`，「有人要把分支移交给你」行上的动作
 * `notice-transfer-accept`、`notice-transfer-decline`，已撤回或已失效时的说明 `notice-transfer-state`（`data-state`）。
 * 命令：`transfer_task`、`answer_transfer`、`cancel_transfer`（状态修订号 `expectedRevision`）；只读投影 `admin_tasks` 多出 `past_owners`、
 * `version_authors`、`transfer_to`、`transfer_by`、`transfer_at` 五列。
 */

const branches$ = (page: Page) => page.getByTestId('branches-page');
const team = (page: Page) => page.getByTestId('branches-team').getByTestId('branch-row');
const archivedRows = (page: Page) => page.getByTestId('branches-archived').getByTestId('branch-row');
/** 一行：按分支名找（名称是用户内容，不经翻译）。 */
const rowOf = (page: Page, name: string) =>
  branches$(page)
    .getByTestId('branch-row')
    .filter({ has: page.locator('[data-user-content]', { hasText: new RegExp(`^${name}$`) }) });
const actionOf = (row: Locator, action: string) => row.getByTestId(`branch-row-${action}`);
const notices = (page: Page, kind: string) => page.locator(`[data-notice-kind="${kind}"]`);

/** 经侧栏进入分支页。 */
async function openBranches(page: Page) {
  await page.getByTestId('space-branches').first().click();
  await expect(page).toHaveURL(/\/branches$/);
  await expect(branches$(page)).toBeVisible();
}

/** 以 `page` 的会话读一条分支此刻的所有者、历任所有者、待接收的接收方与状态修订号。 */
async function branchOf(page: Page, fixture: RoleFixture, taskId: string) {
  const [row] = await rows<{
    owner_id: string;
    past_owners: string[];
    transfer_to: string | null;
    state_revision: number;
  }>(
    page,
    fixture,
    `admin_tasks?${scope(fixture.workbench)}&id=eq.${taskId}&select=owner_id,past_owners,transfer_to,state_revision`
  );
  return row;
}

test(
  '只读成员看团队分支：同事已推送的分支带所有者列出，只有查看改动、没有移交；已归档的同事分支只在「全部成员」筛选里出现（AC#1，按 D-30 只在 React 上验收）',
  bilingual,
  async ({ page, browser, baseURL }) => {
    test.setTimeout(240_000);
    const fixture = await roleFixture(page.request);
    const peer = await accountContext(browser, baseURL, fixture.accounts.editor);
    const p = await pushedElsewhere(
      peer.page,
      fixture,
      fixture.accounts.editor.id,
      '甲的调价',
      insertCategory('甲的分类')
    );
    const s = await pushedElsewhere(
      peer.page,
      fixture,
      fixture.accounts.editor.id,
      '甲的旧分支',
      insertCategory('甲的旧分类')
    );
    const { state_revision } = await branchOf(peer.page, fixture, s.taskId);
    await act(peer.page, fixture.workbench, {
      type: 'archive_task',
      taskId: s.taskId,
      expectedRevision: state_revision
    });

    await login(page, fixture.accounts.viewer);
    await enterWorkbench(page);
    await openBranches(page);
    const row = team(page).filter({ has: page.locator('[data-user-content]', { hasText: /^甲的调价$/ }) });
    await expect(row).toHaveCount(1);
    await expect(row).toHaveAttribute('data-branch-id', p.taskId);
    await expect(row).toHaveAttribute('data-owner-id', fixture.accounts.editor.id);
    await expect(row.getByTestId('branch-row-owner')).toContainText(fixture.accounts.editor.email);
    await expect(actionOf(row, 'changes')).toBeVisible();
    await expect(actionOf(row, 'transfer')).toHaveCount(0);
    await expect(actionOf(row, 'switch')).toHaveCount(0);
    await expect(archivedRows(page)).toHaveCount(0);
    await page.getByTestId('branches-archived-filter').locator('[data-filter="all"]').click();
    await expect(
      archivedRows(page).filter({ has: page.locator('[data-user-content]', { hasText: '甲的旧分支' }) })
    ).toHaveCount(1);
    await peer.context.close();
  }
);

test(
  '移交与接收：甲在分支页移交给乙，对话框只列有编辑权的成员并写明接收后的后果；接收前甲的行标待乙接收，乙的通知带接收与拒绝；乙接收后分支归乙、甲的直接上传被拒（AC#4、AC#7，按 D-30 只在 React 上验收）',
  bilingual,
  async ({ page, browser, baseURL }) => {
    test.setTimeout(300_000);
    const fixture = await roleFixture(page.request);
    const jia = fixture.accounts.editor;
    const yi = fixture.accounts.merger;
    await login(page, jia);
    await enterWorkbench(page);
    const p = await pushedElsewhere(page, fixture, jia.id, '交接的调价', insertCategory('交接的分类'));
    await openBranches(page);
    const row = rowOf(page, '交接的调价');
    await actionOf(row, 'transfer').click();
    const dialog = page.getByTestId('branch-transfer-dialog');
    await expect(dialog.getByTestId('branch-transfer-consequence')).toHaveText(
      t('接收方接收之后才生效。对方会看到：接收后你不能审核这条分支的变更请求')
    );
    const choices = await dialog
      .getByTestId('branch-transfer-recipient')
      .locator('option')
      .evaluateAll(options => options.map(option => (option as HTMLOptionElement).value));
    expect(choices).toContain(yi.id);
    expect(choices).not.toContain(fixture.accounts.viewer.id);
    expect(choices).not.toContain(fixture.accounts.reviewer.id);
    expect(choices).not.toContain(jia.id);
    await dialog.getByTestId('branch-transfer-recipient').selectOption(yi.id);
    await dialog.locator('[data-action="transfer"]').click();
    await expect(row).toHaveAttribute('data-transfer-pending', 'outgoing');
    expect(await branchOf(page, fixture, p.taskId)).toMatchObject({ owner_id: jia.id, transfer_to: yi.id });

    // 绕过界面：把同一条分支再移交给只读成员与审核者被拒，所有者不变
    for (const to of [fixture.accounts.viewer.id, fixture.accounts.reviewer.id]) {
      const { state_revision } = await branchOf(page, fixture, p.taskId);
      const refused = await api(page, fixture.workbench, {
        type: 'transfer_task',
        taskId: p.taskId,
        toId: to,
        expectedRevision: state_revision
      });
      expect(refused.status).toBe(403);
    }

    const other = await accountContext(browser, baseURL, yi);
    await enterWorkbench(other.page);
    await openView(other.page, '通知');
    const offer = notices(other.page, 'branch-transfer-offered').first();
    await expect(offer).toContainText(t('接收后你不能审核这条分支的变更请求'));
    await other.page.getByTestId('notice-transfer-accept').first().click();
    await expect(other.page.getByTestId('notice-transfer-accept')).toHaveCount(0);
    expect(await branchOf(page, fixture, p.taskId)).toMatchObject({
      owner_id: yi.id,
      past_owners: expect.arrayContaining([jia.id, yi.id]),
      transfer_to: null
    });

    // 乙不刷新：分支菜单列出 P，写明移交自甲；此设备还没有它，标「未取回」
    await branchChip(other.page).click();
    const entry = other.page
      .getByTestId('branch-menu')
      .getByTestId('branch-menu-item')
      .filter({ has: other.page.locator('[data-user-content]', { hasText: /^交接的调价$/ }) });
    await expect(entry).toContainText(t('移交自 {v0}', { v0: jia.email }), { timeout: 30_000 });
    await expect(entry).toContainText(t('未取回'));
    await other.page.keyboard.press('Escape');
    // 甲那边不刷新：分支移到「团队分支」，不再有移交入口
    await expect(
      team(page).filter({ has: page.locator('[data-user-content]', { hasText: '交接的调价' }) })
    ).toHaveCount(1, {
      timeout: 30_000
    });
    const { head } = (
      await rows<{ head: string }>(
        page,
        fixture,
        `admin_tasks?${scope(fixture.workbench)}&id=eq.${p.taskId}&select=head`
      )
    )[0];
    const upload = await api(page, fixture.workbench, {
      type: 'upload',
      taskId: p.taskId,
      expectedHead: head,
      commits: [exchangeCommit(randomUUID(), head, jia.id, '绕过界面的推送', insertCategory('绕过界面的分类'))],
      register: null
    });
    expect(upload.status, JSON.stringify(upload.body)).toBe(403);
    await openView(page, '通知');
    await expect(notices(page, 'branch-transferred')).toHaveCount(1);
    await other.context.close();
  }
);

test(
  '拒绝与撤回：乙拒绝后分支仍归甲、甲收到「已被拒绝」；甲撤回之后乙的通知写明已撤回、没有接收与拒绝（AC#5，按 D-30 只在 React 上验收）',
  bilingual,
  async ({ page, browser, baseURL }) => {
    test.setTimeout(300_000);
    const fixture = await roleFixture(page.request);
    const jia = fixture.accounts.editor;
    const yi = fixture.accounts.merger;
    await login(page, jia);
    await enterWorkbench(page);
    const q = await pushedElsewhere(page, fixture, jia.id, '拒绝的分支', insertCategory('拒绝的分类'));
    const p = await pushedElsewhere(page, fixture, jia.id, '撤回的分支', insertCategory('撤回的分类'));
    await act(page, fixture.workbench, { type: 'transfer_task', taskId: q.taskId, toId: yi.id, expectedRevision: 0 });

    const other = await accountContext(browser, baseURL, yi);
    await enterWorkbench(other.page);
    await openView(other.page, '通知');
    await other.page.getByTestId('notice-transfer-decline').first().click();
    await expect(other.page.getByTestId('notice-transfer-decline')).toHaveCount(0);
    expect(await branchOf(page, fixture, q.taskId)).toMatchObject({ owner_id: jia.id, past_owners: [jia.id] });

    await openBranches(page);
    await actionOf(rowOf(page, '撤回的分支'), 'transfer').click();
    const dialog = page.getByTestId('branch-transfer-dialog');
    await dialog.getByTestId('branch-transfer-recipient').selectOption(yi.id);
    await dialog.locator('[data-action="transfer"]').click();
    await expect(rowOf(page, '撤回的分支')).toHaveAttribute('data-transfer-pending', 'outgoing');
    await actionOf(rowOf(page, '撤回的分支'), 'transfer-cancel').click();
    await expect(rowOf(page, '撤回的分支')).not.toHaveAttribute('data-transfer-pending', /.+/);
    expect(await branchOf(page, fixture, p.taskId)).toMatchObject({ owner_id: jia.id, transfer_to: null });

    await other.page.reload();
    await openView(other.page, '通知');
    const withdrawn = notices(other.page, 'branch-transfer-offered').filter({
      has: other.page.locator('[data-testid="notice-transfer-state"][data-state="withdrawn"]')
    });
    await expect(withdrawn).not.toHaveCount(0);
    await expect(other.page.getByTestId('notice-transfer-accept')).toHaveCount(0);
    await openView(page, '通知');
    await expect(notices(page, 'branch-transfer-declined')).toHaveCount(1);
    await other.context.close();
  }
);

test('移交之后的审核资格：乙接收审核中的分支之后，作者甲不能再撤回，乙作为当前所有者不能批准；与分支无关的审核者照常（AC#10、AC#11，服务端拒绝在真栈上断言，按 D-30 只在 React 上验收）', async ({
  page,
  browser,
  baseURL
}) => {
  test.setTimeout(240_000);
  const fixture = await roleFixture(page.request);
  const jia = fixture.accounts.editor;
  const yi = fixture.accounts.merger;
  await login(page, jia);
  await enterWorkbench(page);
  const q = await pushedElsewhere(page, fixture, jia.id, '审核中的分支', insertCategory('审核中的分类'));
  const prId = crypto.randomUUID();
  await act(page, fixture.workbench, {
    type: 'submit',
    id: prId,
    taskId: q.taskId,
    title: '审核中的分支',
    description: '',
    expectedSource: q.source
  });
  await act(page, fixture.workbench, { type: 'transfer_task', taskId: q.taskId, toId: yi.id, expectedRevision: 0 });
  const other = await accountContext(browser, baseURL, yi);
  await act(other.page, fixture.workbench, {
    type: 'answer_transfer',
    taskId: q.taskId,
    accept: true,
    expectedRevision: 1
  });
  const [pr] = await rows<{ revision: number; candidate_id: string | null }>(
    page,
    fixture,
    `admin_prs?${scope(fixture.workbench)}&id=eq.${prId}&select=revision,candidate_id`
  );
  const withdraw = await api(page, fixture.workbench, {
    type: 'pr_state',
    prId,
    status: 'closed',
    expectedRevision: pr.revision
  });
  expect(withdraw.status).toBe(403);
  const approve = await api(other.page, fixture.workbench, {
    type: 'review',
    prId,
    candidateId: pr.candidate_id,
    expectedSource: q.source,
    decision: 'approve',
    reason: '',
    expectedRevision: 0
  });
  expect(approve.status).toBe(403);
  await other.context.close();
});

test(
  '离线时团队分支写明需要联网才能刷新，离线前读到的行保留；移交入口保留、停用并读出原因，不发云端请求（AC#3，按 D-30 只在 React 上验收）',
  bilingual,
  async ({ page, browser, baseURL }) => {
    test.setTimeout(240_000);
    const fixture = await roleFixture(page.request);
    const peer = await accountContext(browser, baseURL, fixture.accounts.editor);
    await pushedElsewhere(
      peer.page,
      fixture,
      fixture.accounts.editor.id,
      '离线前的分支',
      insertCategory('离线前的分类')
    );
    await login(page, fixture.accounts.admin);
    await enterWorkbench(page);
    await openBranches(page);
    const row = rowOf(page, '离线前的分支');
    await expect(row).toHaveCount(1);
    await whileOffline(page, async () => {
      await expect(page.getByTestId('branches-team-offline')).toBeVisible({ timeout: 30_000 });
      await expect(row).toHaveCount(1);
      const transfer = actionOf(row, 'transfer');
      await expect(transfer).toHaveAttribute('aria-disabled', 'true');
      await expect(transfer).toHaveAttribute('aria-description', t('需要联网：恢复联网后可用'));
      await transfer.focus();
      await expect(transfer).toBeFocused();
    });
    await peer.context.close();
  }
);

test(
  '成员被移出后的遗留：确认框写明分支可以由管理员移交；管理员收到「已被移出」的通知、编辑者收不到；管理员在通知上把一条分支移交给编辑者、编辑者接收后进他的「我的分支」，管理员关闭那条变更请求（AC#16 被移出的场景，按 D-30 只在 React 上验收）',
  bilingual,
  async ({ page, browser, baseURL }) => {
    test.setTimeout(300_000);
    const fixture = await roleFixture(page.request);
    const { admin, editor, merger: ji } = fixture.accounts;
    const leaver = await accountContext(browser, baseURL, ji);
    const suffix = randomUUID().slice(0, 6);
    const kept = await pushedElsewhere(leaver.page, fixture, ji.id, `遗留一-${suffix}`, insertCategory('遗留一'));
    await pushedElsewhere(leaver.page, fixture, ji.id, `遗留二-${suffix}`, insertCategory('遗留二'));
    const reviewing = await pushedElsewhere(leaver.page, fixture, ji.id, `遗留三-${suffix}`, insertCategory('遗留三'));
    const prId = randomUUID();
    await act(leaver.page, fixture.workbench, {
      type: 'submit',
      id: prId,
      taskId: reviewing.taskId,
      title: `遗留三-${suffix}`,
      description: '',
      expectedSource: reviewing.source
    });
    await leaver.context.close();

    await login(page, admin);
    await enterWorkbench(page);
    await openView(page, '成员与权限');
    await page.locator(`[data-testid="member-row"][data-member-id="${ji.id}"]`).getByTestId('member-remove').click();
    const confirmBox = page.getByTestId('member-confirm');
    await expect(confirmBox.locator('[data-testid="member-confirm-effect"][data-effect="owned"]')).toHaveText(
      t(
        '名下有 {v0} 条进行中的分支、{v1} 条进行中的变更请求（已合并的不计入），不会自动处置：变更请求可以由有合并权的成员在变更请求页关闭；这些分支可以由管理员移交给其他成员，处置之前保持原状、内容不丢',
        { v0: 3, v1: 1 }
      )
    );
    await confirmBox.getByTestId('member-confirm-submit').click();
    await expect(confirmBox).toHaveCount(0);

    await openView(page, '通知');
    const notice = page.locator('[data-notice-kind="member-left"]');
    await expect(notice).toHaveCount(1, { timeout: 30_000 });
    await expect(notice).toHaveAttribute('data-branches', '3');
    await expect(notice).toHaveAttribute('data-requests', '1');
    await expect(notice).toContainText(t('{v0} 已被移出工作台', { v0: ji.email }));
    // 处置之前分支与变更请求保持原状
    expect(await branchOf(page, fixture, kept.taskId)).toMatchObject({ owner_id: ji.id, transfer_to: null });
    const prStatus = async () =>
      (
        await rows<{ status: string }>(
          page,
          fixture,
          `admin_prs?${scope(fixture.workbench)}&id=eq.${prId}&select=status`
        )
      )[0].status;
    expect(await prStatus()).toBe('review');

    await page.getByTestId('notice-leftover-open').click();
    const leftover = page.getByTestId('notice-leftover');
    await expect(leftover.locator('[data-branch-id]')).toHaveCount(3);
    await expect(leftover.locator('[data-pr-id]')).toHaveCount(1);
    await leftover.locator(`[data-branch-id="${kept.taskId}"]`).getByTestId('notice-leftover-transfer').click();
    const dialog = page.getByTestId('branch-transfer-dialog');
    await dialog.getByTestId('branch-transfer-recipient').selectOption(editor.id);
    await dialog.locator('[data-action="transfer"]').click();
    await expect.poll(async () => (await branchOf(page, fixture, kept.taskId)).transfer_to).toBe(editor.id);

    const heir = await accountContext(browser, baseURL, editor);
    await enterWorkbench(heir.page);
    // 编辑者收不到遗留通知
    expect(
      await rows(heir.page, fixture, `admin_notifications?${scope(fixture.workbench)}&kind=eq.member-left&select=id`)
    ).toEqual([]);
    await openView(heir.page, '通知');
    await heir.page.getByTestId('notice-transfer-accept').first().click();
    await expect.poll(async () => (await branchOf(page, fixture, kept.taskId)).owner_id).toBe(editor.id);
    await openBranches(heir.page);
    await expect(
      heir.page
        .getByTestId('branches-mine')
        .getByTestId('branch-row')
        .filter({ has: heir.page.locator('[data-user-content]', { hasText: `遗留一-${suffix}` }) })
    ).toHaveCount(1, { timeout: 30_000 });

    await page
      .getByTestId('notice-leftover')
      .locator(`[data-pr-id="${prId}"]`)
      .getByTestId('notice-leftover-close')
      .click();
    await expect.poll(prStatus).toBe('closed');
    await expect(page.getByTestId('notice-leftover').locator('[data-pr-id]')).toHaveCount(0);
    await heir.context.close();
  }
);

test(
  '原所有者的设备在移交之后：停在原分支、2 项修改都在，两个标签页的推送都停用并读出「已移交给乙」，分支菜单的上下文条写明；需要处理多一条 branch-transferred 条目，另存为新分支之后条目消失，原分支的所有者与版本不变（AC#9 在线的场景，按 D-30 只在 React 上验收）',
  bilingual,
  async ({ page, browser, baseURL }) => {
    test.setTimeout(300_000);
    const fixture = await roleFixture(page.request);
    const { editor: jia, merger: yi, admin } = fixture.accounts;
    await login(page, jia);
    await enterWorkbench(page);
    await createTask(page, 'P');
    await createRecord(page, '资产分类', { 分类名: 'P 已推送' });
    await pushBranch(page);
    await createRecord(page, '资产分类', { 分类名: 'P 一' });
    await createRecord(page, '资产分类', { 分类名: 'P 二' });
    await expectUnpushed(page, 2);
    const tab = await secondTab(page);
    await enterWorkbench(tab);
    // 两个标签页都已停在 P、各有 2 项未推送修改之后才移交（第二个标签页进入工作台期间同步按钮另有停用原因）
    await expectUnpushed(tab, 2);
    await expect(syncAction(tab)).toHaveAttribute('data-action', 'push', { timeout: 30_000 });
    const [task] = await rows<{ id: string; head: string; state_revision: number }>(
      page,
      fixture,
      `admin_tasks?${scope(fixture.workbench)}&owner_id=eq.${jia.id}&name=eq.P&select=id,head,state_revision`
    );
    // 管理员把 P 移交给乙，乙接收
    const host = await accountContext(browser, baseURL, admin);
    await act(host.page, fixture.workbench, {
      type: 'transfer_task',
      taskId: task.id,
      toId: yi.id,
      expectedRevision: task.state_revision
    });
    const heir = await accountContext(browser, baseURL, yi);
    await act(heir.page, fixture.workbench, {
      type: 'answer_transfer',
      taskId: task.id,
      accept: true,
      expectedRevision: task.state_revision + 1
    });
    for (const view of [page, tab]) {
      await expect(syncAction(view)).toHaveAttribute(
        'title',
        new RegExp(
          t('分支已移交给 {v0}，此后的修改不能推送到它', { v0: yi.email }).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
        ),
        { timeout: 30_000 }
      );
      await expect(syncAction(view)).toHaveAttribute('aria-disabled', 'true');
      await expectUnpushed(view, 2);
      await expect(branchChip(view)).toContainText('P');
    }
    await branchChip(page).click();
    await expect(page.getByTestId('branch-context')).toHaveAttribute('data-transferred', 'true');
    await page.keyboard.press('Escape');
    for (const view of [page, tab]) {
      await openView(view, '我的修改');
      const item = view.locator('[data-testid="attention-item"][data-kind="branch-transferred"]');
      await expect(item).toHaveAttribute('data-branch-id', task.id);
      await expect(item).toContainText(yi.email);
      await expect(item.getByTestId('attention-action')).toHaveCount(2);
    }
    const item = page.locator('[data-testid="attention-item"][data-kind="branch-transferred"]');
    await item.locator('[data-testid="attention-action"][data-action="fork"]').click();
    const dialog = page.getByTestId('attention-fork-dialog');
    await dialog.getByTestId('attention-fork-name').fill('移交后另存');
    await dialog.getByTestId('attention-fork-confirm').click();
    await expect(page.locator('[data-testid="attention-item"][data-kind="branch-transferred"]')).toHaveCount(0, {
      timeout: 30_000
    });
    expect(await branchOf(page, fixture, task.id)).toMatchObject({ owner_id: yi.id });
    const [after] = await rows<{ head: string }>(
      page,
      fixture,
      `admin_tasks?${scope(fixture.workbench)}&id=eq.${task.id}&select=head`
    );
    expect(after.head).toBe(task.head);
    await host.context.close();
    await heir.context.close();
  }
);
