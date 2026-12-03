import { expect, test, type Page } from '@playwright/test';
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
  fillSettled,
  login,
  mergeToMain,
  openPr,
  openView,
  pushBranch,
  rows,
  scope,
  spaceSnapshot,
  state,
  t
} from '../support/index.js';

/**
 * 退回修改与必须处理的讨论按分支延续（ADMIN-US-262 步骤五，AC#13，契约 C12「主干保护与一键合并」2026-12-03 拍板）的三端用例：三个
 * Playwright 项目跑同一份文件，中文与英文各一遍（`@bilingual`；界面文案经 `t()` 取，用户数据照旧写中文）。主干保护为无需审核：合并者甲
 * 撤回带审核者乙的退回修改与必须处理讨论的变更请求 A，之后一键合并与合并同一条分支上的 B 都被拦下，写明拦在 A 上；乙在 B 上批准（或
 * 管理员在已关闭的 A 上撤销）、在 A 上解决讨论之后才能合并。变更请求页上拦截项所在的另一条是 `pr-blocking-request`（`data-pr-id`），
 * 打开它是 `pr-blocking-open`；合并停用的原因码 `branch-blockers`、`branch-threads`。前置的送审、退回修改与讨论经命令入口准备（与界面
 * 同一条写路径；无需审核时合并者的主动作是一键合并，送审只能经命令入口），撤回、一键合并、合并、批准、撤销与解决讨论走界面。
 */

/** 一键合并与合并在一条命令里生成合并预览并写主干：整轮负载下会超过默认的 5 秒，等结果时放宽。 */
const settled = { timeout: 80_000 };
/** 实时送来别人的操作之后详情才重读：放宽等页面跟上的时间。 */
const live = { timeout: 30_000 };

/** 经命令入口送审的一条变更请求：标识、标题与送审时生成的合并预览。 */
interface Request {
  id: string;
  title: string;
  candidateId: string;
}
/** 变更请求列表里「标题 · 状态」那一项的名称。 */
const listed = (title: string, status: '待审核' | '已关闭' | '已合并') => `${title} · ${t(status)}`;
/** 拦截项在哪条变更请求的哪几项上（一键合并被拦下时提示里的写法）。 */
type Place = '变更请求「{v0}」的退回修改与必须处理的讨论' | '变更请求「{v0}」的必须处理的讨论';
/** 一键合并被拦下时的提示：拦在哪条变更请求（标题）的哪几项上。 */
const blockedText = (place: Place, title: string) =>
  t('合并到主干没有完成：拦在{v0}上。处理之后再合并', { v0: t(place, { v0: title }) });

/** 以甲的会话送审「调价」（一步进入审核中并生成合并预览）。 */
async function submit(page: Page, fixture: RoleFixture, taskId: string, source: string, title: string) {
  const id = `cr-${randomUUID()}`;
  const result = await act(page, fixture.workbench, {
    type: 'submit',
    id,
    taskId,
    title,
    description: '',
    expectedSource: source
  });
  return { id, title, candidateId: String(result['candidateId']) } satisfies Request;
}
/**
 * AC#13 的前置：甲（合并者）在本机建分支「调价」、新增一条分类并推送；经命令入口送审得到 A，审核者乙对 A 退回修改，并留一条标为必须处理、
 * 未解决的讨论。
 */
async function blockedRequest(page: Page, yi: Page, fixture: RoleFixture) {
  const space = fixture.workbench;
  await createTask(page, '调价');
  await createRecord(page, '资产分类', { 分类名: '显示器' });
  const source = await pushBranch(page);
  const taskId = (await state(page, fixture, space)).tasks.find(task => task.name === '调价')!.id;
  const a = await submit(page, fixture, taskId, source, '调价 A');
  await act(yi, space, {
    type: 'review',
    prId: a.id,
    candidateId: a.candidateId,
    expectedSource: source,
    stageId: 'review',
    decision: 'request_changes',
    reason: '采购价要再核对',
    expectedRevision: 0
  });
  const threadId = `must-${randomUUID()}`;
  await act(yi, space, {
    type: 'thread',
    id: threadId,
    prId: a.id,
    candidateId: a.candidateId,
    recordId: null,
    field: null,
    body: '采购价要附上报价单',
    required: true,
    mentions: []
  });
  return { a, taskId, source, threadId };
}
/** 「我的修改」页上点主动作「合并到主干」并确认（主动作不因退回修改预先停用）。 */
async function confirmMergeToMain(page: Page) {
  await openView(page, '我的修改');
  const main = page.getByTestId('my-changes-main-action');
  await expect(main).toHaveAttribute('data-action', 'merge-to-main');
  await expect(main).not.toHaveAttribute('aria-disabled', 'true');
  await main.click();
  const dialog = page.getByTestId('submit-dialog');
  await expect(dialog).toHaveAttribute('data-mode', 'merge-to-main');
  await dialog.getByTestId('submit-dialog-confirm').click();
}
/** 在打开的已关闭变更请求上把唯一那条讨论标记已解决（「讨论」页签）。 */
async function resolveDiscussion(page: Page, title: string) {
  await openPr(page, listed(title, '已关闭'));
  await page.getByRole('tab', { name: t('讨论'), exact: true }).click();
  // 已关闭的变更请求上只能处理讨论，不能回复
  const resolve = page.getByTestId('pr-resolve-thread');
  await expect(resolve).toHaveText(t('标记已解决'));
  await expect(page.getByTestId('pr-reply')).toHaveCount(0);
  await resolve.click();
  await expect(resolve).toHaveText(t('重新打开讨论'), live);
}

test(
  '撤回不清除退回修改与必须处理的讨论（AC#13）：甲撤回 A 再点「合并到主干」被拒，提示写明拦在 A 的退回修改与必须处理的讨论上，绕过界面同样被拒，分支、主干与变更请求都不变；送审 B 照常成功；丙尝试合并 B 被拦下，合并条件写明拦在 A 上并能打开它，直接合并被拒；乙在 B 上批准、甲在已关闭的 A 上解决讨论之后丙合并成功',
  bilingual,
  async ({ page, browser, baseURL }) => {
    test.slow();
    const fixture = await roleFixture(page.request, 0, 'none');
    const space = fixture.workbench;
    const { merger, reviewer, admin } = fixture.accounts;
    await login(page, merger);
    await enterWorkbench(page);
    const reviewerSide = await accountContext(browser, baseURL, reviewer);
    const { a, taskId, source, threadId } = await blockedRequest(page, reviewerSide.page, fixture);
    // 甲在变更请求页撤回 A：退回修改与讨论都留着
    await openPr(page, listed(a.title, '待审核'));
    await page.getByTestId('change-request-withdraw').click();
    await expect(page.getByRole('button', { name: listed(a.title, '已关闭'), exact: true })).toBeVisible();
    // 甲点「合并到主干」并确认：被拒，提示写明拦在 A 的退回修改与必须处理的讨论上；分支、主干与变更请求都不变
    const before = await spaceSnapshot(page, fixture, space);
    await confirmMergeToMain(page);
    await expect(
      page.getByText(blockedText('变更请求「{v0}」的退回修改与必须处理的讨论', a.title), { exact: true })
    ).toBeVisible(settled);
    expect(await spaceSnapshot(page, fixture, space)).toEqual(before);
    await expect(branchChip(page)).toHaveAttribute('data-branch-state', 'pushed');
    await expect(page.getByTestId('my-changes-main-action')).toHaveAttribute('data-action', 'merge-to-main');
    // 绕过界面直接发一键合并：同样被拒，详情写明拦在哪条变更请求（标识与标题）的哪一项上
    const bypass = await api(page, space, {
      type: 'merge_branch',
      taskId,
      title: '调价',
      description: '',
      expectedSource: source
    });
    expect(bypass.status).toBe(409);
    expect(bypass.body).toMatchObject({
      error: 'review',
      details: {
        reviews: [{ prId: a.id, title: a.title, reviewerId: reviewer.id }],
        threads: [{ prId: a.id, title: a.title, threadId }]
      }
    });
    expect(await spaceSnapshot(page, fixture, space)).toEqual(before);
    // 甲再送审得到 B：照常成功
    const { head: main } = await state(page, fixture, space);
    const b = await submit(page, fixture, taskId, source, '调价 B');
    // 合并者丙（管理员账号持有合并权）打开 B：合并停用并写明拦在这条分支的另一条变更请求上；A 那一组写明拦截项，能打开 A
    const adminSide = await accountContext(browser, baseURL, admin);
    const bing = adminSide.page;
    await openPr(bing, listed(b.title, '待审核'));
    await expect(bing.getByTestId('pr-merge')).toHaveAttribute('aria-disabled', 'true');
    await expect(bing.getByTestId('pr-merge-reason')).toHaveText(t('这条分支上另一条变更请求的退回修改尚未解除'));
    const onA = bing.locator(`[data-testid="pr-blocking-request"][data-pr-id="${a.id}"]`);
    await expect(onA).toContainText(t('在变更请求「{v0}」（{v1}）上', { v0: a.title, v1: t('已关闭') }));
    await expect(onA).toContainText(t('{v0} 条必须处理的讨论未解决', { v0: 1 }));
    await onA.getByTestId('pr-blocking-open').click();
    await expect(bing).toHaveURL(new RegExp(`/changes/${a.id}$`));
    await expect(bing.getByRole('heading', { name: a.title, exact: true })).toBeVisible();
    await openPr(bing, listed(b.title, '待审核'));
    // 绕过界面直接合并 B：同样被拒，主干与变更请求都不变
    const merging = {
      type: 'merge',
      prId: b.id,
      candidateId: b.candidateId,
      expectedSource: source,
      expectedTarget: main
    };
    const unmerged = await spaceSnapshot(page, fixture, space);
    const refused = await api(bing, space, merging);
    expect(refused.status).toBe(409);
    expect(refused.body).toMatchObject({ error: 'review', details: { reviews: [{ prId: a.id }] } });
    expect(await spaceSnapshot(page, fixture, space)).toEqual(unmerged);
    // 乙在 B 上批准：乙的退回修改随之解除，丙的页面不刷新即只剩 A 上的讨论
    await openPr(reviewerSide.page, listed(b.title, '待审核'));
    await reviewerSide.page.getByTestId('pr-approve').click();
    await expect(bing.getByTestId('pr-merge-reason')).toHaveText(
      t('这条分支上另一条变更请求的必须处理讨论尚未解决'),
      live
    );
    // 甲在已关闭的 A 上解决那条讨论：丙的页面不刷新即可以合并
    await resolveDiscussion(page, a.title);
    await expect(bing.getByTestId('pr-merge')).not.toHaveAttribute('aria-disabled', 'true', live);
    await expect(onA).toHaveCount(0);
    await bing.getByTestId('pr-merge').click();
    await expect(bing.getByRole('button', { name: listed(b.title, '已合并'), exact: true })).toBeVisible(settled);
    const changeRequests = await rows<{ id: string; status: string }>(
      page,
      fixture,
      `admin_prs?${scope(space)}&task_id=eq.${taskId}&select=id,status&order=seq`
    );
    expect(changeRequests).toEqual([
      { id: a.id, status: 'closed' },
      { id: b.id, status: 'merged' }
    ]);
    for (const side of [reviewerSide, adminSide]) await side.context.close();
  }
);

test(
  '管理员在已关闭的 A 上撤销乙的退回修改（填理由）代替乙的批准（AC#13）：撤销之后一键合并只剩 A 上的讨论拦着，审计写明撤销人与理由；甲在 A 上解决讨论之后一键合并成功',
  bilingual,
  async ({ page, browser, baseURL }) => {
    test.slow();
    const fixture = await roleFixture(page.request, 0, 'none');
    const space = fixture.workbench;
    const { merger, reviewer, admin } = fixture.accounts;
    await login(page, merger);
    await enterWorkbench(page);
    const reviewerSide = await accountContext(browser, baseURL, reviewer);
    const { a, taskId } = await blockedRequest(page, reviewerSide.page, fixture);
    await reviewerSide.context.close();
    await act(page, space, { type: 'pr_state', prId: a.id, status: 'closed', expectedRevision: 0 });
    // 管理员打开已关闭的 A：记在 A 上的退回修改可以撤销，填理由后撤销
    const adminSide = await accountContext(browser, baseURL, admin);
    const manager = adminSide.page;
    await openPr(manager, listed(a.title, '已关闭'));
    await fillSettled(manager.getByLabel(t('审核或撤销理由'), { exact: true }), '乙已转岗，由管理员代为处理');
    await manager.getByTestId('pr-dismiss').click();
    await expect(manager.getByTestId('pr-dismiss')).toHaveCount(0, live);
    // 审计投影的 details 列是整条事件，命令的字段在它的 details 里
    const audit = await rows<{ actor_id: string; details: Record<string, unknown> }>(
      manager,
      fixture,
      `admin_audit?${scope(space)}&action=eq.dismiss&select=actor_id,details&order=seq`
    );
    expect(audit).toEqual([
      expect.objectContaining({
        actor_id: admin.id,
        details: expect.objectContaining({
          action: 'dismiss',
          actorId: admin.id,
          details: expect.objectContaining({
            prId: a.id,
            reviewerId: reviewer.id,
            reason: '乙已转岗，由管理员代为处理'
          })
        })
      })
    ]);
    await adminSide.context.close();
    // 甲点「合并到主干」：退回修改已解除，只剩 A 上的讨论拦着
    await confirmMergeToMain(page);
    await expect(page.getByText(blockedText('变更请求「{v0}」的必须处理的讨论', a.title), { exact: true })).toBeVisible(
      settled
    );
    // 甲在 A 上解决讨论，之后一键合并成功：这条分支上多出一条已合并的变更请求
    await resolveDiscussion(page, a.title);
    await mergeToMain(page);
    const changeRequests = await rows<{ status: string }>(
      page,
      fixture,
      `admin_prs?${scope(space)}&task_id=eq.${taskId}&select=status&order=seq`
    );
    expect(changeRequests.map(item => item.status)).toEqual(['closed', 'merged']);
  }
);
