import { expect, test, type Page } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import type { Audit, ChangeSet } from '../../src/model.js';
import { roleFixture, type RoleFixture } from '../fixtures.js';
import {
  accountContext,
  api,
  bilingual,
  branchChip,
  createPr,
  createRecord,
  createTask,
  enterWorkbench,
  exchangeCommit,
  expectList,
  login,
  mainRecords,
  mergeToMain,
  openPr,
  openView,
  pullBranch,
  pushBranch,
  rows,
  rpc,
  scope,
  spaceSnapshot,
  state,
  syncGroup,
  t
} from '../support/index.js';

/**
 * 压缩合并：每次合并在主干上只写一个单父版本（ADMIN-US-275）的三端用例：三个 Playwright 项目跑同一份文件（AC#9）。
 * 「两条都已获批准……」承载 ADMIN-US-262 AC#6 的主干前进，中文与英文各一遍（`@bilingual`，262 AC#9）；用到的辅助的界面文案经 `t()` 取。
 * 合并版本是种类 normal、唯一的父是合并时的主干头、作者是合并人、带合并预览标识的版本；分支上的版本不进主干的祖先链，
 * 经变更请求追溯。升级前的双父合并版本（AC#6）在服务端与平台级单测里覆盖，全栈里造不出旧形状的数据。
 */

/** 版本表的一行（只读投影 `admin_commits`）。 */
interface VersionRow {
  id: string;
  parent_ids: string[];
  kind: string;
  author_id: string | null;
  message: string;
  candidate_id: string | null;
}
/** 工作台里的全部版本。 */
const versions = (page: Page, fixture: RoleFixture) =>
  rows<VersionRow>(
    page,
    fixture,
    `admin_commits?${scope(fixture.workbench)}&select=id,parent_ids,kind,author_id,message,candidate_id`
  );
/** 主干上的版本：种类不是 normal，或带合并预览标识（与服务端 `onTrunk()` 同一判定）。 */
const onTrunk = (row: VersionRow) => row.kind !== 'normal' || row.candidate_id !== null;
/** 从一个版本沿全部父（不只第一父）能走到的版本，含它自己。 */
function ancestors(all: readonly VersionRow[], id: string): Set<string> {
  const byId = new Map(all.map(row => [row.id, row]));
  const seen = new Set<string>();
  const pending = [id];
  for (let next = pending.pop(); next !== undefined; next = pending.pop()) {
    if (seen.has(next)) continue;
    seen.add(next);
    pending.push(...(byId.get(next)?.parent_ids ?? []));
  }
  return seen;
}
/** 从一个版本沿第一父走到根的版本，新的在前。 */
function firstParents(all: readonly VersionRow[], id: string): string[] {
  const byId = new Map(all.map(row => [row.id, row]));
  const chain: string[] = [];
  for (let row = byId.get(id); row; row = byId.get(row.parent_ids[0] ?? '')) chain.push(row.id);
  return chain;
}
/** 分支上的版本：从分支头沿第一父走到第一个主干版本为止，新的在前。 */
function branchVersions(all: readonly VersionRow[], head: string): string[] {
  const byId = new Map(all.map(row => [row.id, row]));
  const chain: string[] = [];
  for (let row = byId.get(head); row && !onTrunk(row); row = byId.get(row.parent_ids[0] ?? '')) chain.push(row.id);
  return chain;
}
/** 变更请求列表（页面里的 `space-page`）里「标题 · 状态」那一项。 */
const listed = (page: Page, name: string) => page.getByTestId('space-page').getByRole('button', { name, exact: true });
/** 审核区里一个审批阶段的进度（ADMIN-US-263）：整句经词条表翻译，阶段名是工作台的配置（初始化的「审核」），原样显示。 */
const progress = (approved: number, done: boolean) =>
  done ?
    t('{v0}：已满足（已有 {v1} 人）', { v0: '审核', v1: approved })
  : t('{v0}：已有 {v1} 人，还差 {v2} 人', { v0: '审核', v1: approved, v2: 1 - approved });
/** 合并条件清单上冲突与检查两项（ADMIN-US-263）：没有时为已满足，有时写明处数与项数。 */
const issueCounts = (page: Page, conflicts: number, checks: number) =>
  page
    .getByTestId('merge-checklist')
    .filter({ has: page.locator(`#merge-condition-conflicts[data-state="${conflicts ? 'unmet' : 'met'}"]`) })
    .filter({ has: page.locator(`#merge-condition-checks[data-state="${checks ? 'unmet' : 'met'}"]`) })
    .filter({ hasText: conflicts ? t('还有 {v0} 处未解决的冲突', { v0: conflicts }) : t('没有未解决的冲突') })
    .filter({ hasText: checks ? t('{v0} 项检查未通过', { v0: checks }) : t('检查全部通过') });
/** 作者送审（经分支菜单里的主动作，送审时服务端即生成合并预览，ADMIN-US-262），等它进入审核中、检查通过。 */
async function submit(page: Page, title: string) {
  await createPr(page);
  await expect(listed(page, `${title} · ${t('待审核')}`)).toBeVisible();
  await expect(issueCounts(page, 0, 0)).toBeVisible();
}
/**
 * 页面上的一条命令（批准、刷新合并预览）落定之后的读数：命令本身、重读团队页与变更请求详情先后进行，整轮负载下每个要 1～2 秒，
 * 超过默认的 5 秒。
 */
const reviewed = { timeout: 20_000 };
/** 合并者打开变更请求并批准当前的合并预览。 */
async function approve(page: Page, title: string) {
  await openPr(page, `${title} · ${t('待审核')}`);
  await page.getByRole('button', { name: t('批准当前合并预览'), exact: true }).click();
  await expect(page.getByText(progress(1, true), { exact: true })).toBeVisible(reviewed);
}
/** 整轮负载下合并命令与之后的本机落地会超过默认的 5 秒：与送审、一键合并（`createPr()`、`mergeToMain()`）同一个等待上限。 */
const settled = { timeout: 80_000 };
/** 本人合并之后的本机落地结果（ADMIN-US-235）：同步组下方的结果提示，`data-main-head` 是落地后的本机主干头。 */
const landing = (page: Page) => page.getByTestId('merge-landing-result');
/**
 * 合并者在打开着的变更请求里合并到主干，等它变为已合并，再等本机随即落地到这次合并（ADMIN-US-235）：落地期间页面起忙碌遮罩，
 * 合并这一步到落地结果出现才算完成，之后再去别的页面。
 */
async function mergeOpen(page: Page, title: string) {
  await page.getByTestId('pr-merge').click();
  await expect(listed(page, `${title} · ${t('已合并')}`)).toBeVisible(settled);
  await expect(landing(page)).toBeVisible(settled);
}
/** 新增一条分类的单元（绕过界面推送用）。 */
const insert = (name: string): ChangeSet[] => [
  {
    namespace: 'assets',
    entity: 'AssetCategory',
    entityId: randomUUID(),
    operation: 'insert',
    patch: { name },
    inversePatch: null
  }
];

test('需要审核：乙合并甲已获批准的 3 个版本，主干只多出 1 个单父版本，内容就是合并预览的结果，沿父回溯只经过主干上的版本；历史写「合并：〈标题〉」与合并人，从它打开变更请求列出分支上的 3 个版本与作者，审计记下来源分支、来源头与合并预览（AC#1、AC#2）', async ({
  page,
  browser,
  baseURL
}) => {
  const fixture = await roleFixture(page.request);
  const space = fixture.workbench;
  const { editor, merger } = fixture.accounts;
  await login(page, editor);
  await enterWorkbench(page);
  await createTask(page, '调价');
  const names = ['第一版分类', '第二版分类', '第三版分类'];
  // 分支在起点之后有 3 个版本：每推送一次形成一个版本
  for (const name of names) {
    await createRecord(page, '资产分类', { 分类名: name });
    await pushBranch(page);
  }
  await submit(page, '调价');
  const before = await state(page, fixture, space);
  const pr = before.prs.find(item => item.title === '调价')!;
  const branchHead = before.tasks.find(item => item.id === pr.taskId)!.head;
  const mergerSide = await accountContext(browser, baseURL, merger);
  const yi = mergerSide.page;
  await approve(yi, '调价');
  await mergeOpen(yi, '调价');
  // 主干只多出 1 个版本：单父、父是合并前的主干头，作者是合并人，消息沿用 Merge 〈标题〉，带合并预览标识
  const after = await state(yi, fixture, space);
  const all = await versions(yi, fixture);
  expect(all.find(row => row.id === after.head)).toMatchObject({
    kind: 'normal',
    parent_ids: [before.head],
    author_id: merger.id,
    message: 'Merge 调价',
    candidate_id: pr.candidateId
  });
  expect(firstParents(all, after.head)).toEqual([after.head, ...firstParents(all, before.head)]);
  // 合并人的本机主干停在这次合并上（ADMIN-US-235 AC#1）
  await expect(landing(yi)).toHaveAttribute('data-main-head', after.head);
  // 甲分支上的 3 个版本都不在新主干头的祖先里（沿全部父回溯）
  const branch = branchVersions(all, branchHead);
  expect(branch).toHaveLength(3);
  const reachable = ancestors(all, after.head);
  for (const id of branch) expect(reachable.has(id), id).toBe(false);
  expect([...reachable].every(id => onTrunk(all.find(row => row.id === id)!))).toBe(true);
  // 内容就是合并预览的结果：三个版本带来的分类都在主干上
  const main = await mainRecords(yi, fixture, space);
  for (const name of names) expect(main).toContain(name);
  // 历史：这一版本写「合并：调价」，人物只标合并人乙，没有服务端的英文前缀
  await openView(yi, '历史与审计');
  const item = yi.locator(`details[data-commit-id="${after.head}"]`);
  const summary = item.locator(':scope > summary');
  await expect(summary).toContainText('合并：调价');
  await expect(summary).toContainText(`合并人：${merger.email}`);
  await expect(summary).not.toContainText('Merge');
  // 追溯：从主干版本打开对应的变更请求，「版本与历史合并预览」展开着，列出分支上的 3 个版本与作者甲
  await summary.click();
  await item.getByRole('button', { name: '查看变更请求', exact: true }).click();
  await expect(yi).toHaveURL(new RegExp(`/changes/${pr.id}(\\?|$)`));
  await expect(yi.getByTestId('pr-history')).toHaveJSProperty('open', true);
  for (const id of branch) await expect(yi.locator(`details[data-commit-id="${id}"]`)).toContainText(editor.email);
  // 审计：合并人乙，详情记下来源分支、合并时的来源头与合并预览
  const audit = after.audit.filter(event => event.action === 'merge').at(-1)!;
  expect(audit.actorId).toBe(merger.id);
  expect(audit.details).toMatchObject({
    prId: pr.id,
    candidateId: pr.candidateId,
    result: { taskId: pr.taskId, source: branchHead, candidateId: pr.candidateId }
  });
  await mergerSide.context.close();
});

test('无需审核：合并者一键合并自己已推送的分支（ADMIN-US-262 步骤四取代送审加合并），同样只写一个单父版本，父是合并时的主干头，审计记下合并人（AC#3）', async ({
  page
}) => {
  const fixture = await roleFixture(page.request, 0, 'none');
  const space = fixture.workbench;
  const { merger } = fixture.accounts;
  await login(page, merger);
  await enterWorkbench(page);
  await createTask(page, '无需审核');
  await createRecord(page, '资产分类', { 分类名: '无需审核的修改' });
  await pushBranch(page);
  const before = await state(page, fixture, space);
  await mergeToMain(page);
  const after = await state(page, fixture, space);
  const pr = after.prs.find(item => item.title === '无需审核')!;
  expect((await versions(page, fixture)).find(row => row.id === after.head)).toMatchObject({
    kind: 'normal',
    parent_ids: [before.head],
    author_id: merger.id,
    candidate_id: pr.candidateId
  });
  expect(after.audit.filter(event => event.action === 'merge_branch').at(-1)?.actorId).toBe(merger.id);
});

test('合并之后来源分支是终态：甲拉取后分支标「已合并」、写明不能再推送，变更请求没有重开入口；绕过界面推送、重开变更请求、以它为起点登记新分支都被服务端拒绝，云端数据不变；选「主干」回到主干看到合并带来的数据（AC#4）；按变更请求筛审计看到合并一条、写明合并人与策略修订号，甲不刷新即 ↓N 加 1（ADMIN-US-262 AC#4）', async ({
  page,
  browser,
  baseURL
}) => {
  const fixture = await roleFixture(page.request, 0, 'none');
  const space = fixture.workbench;
  const { editor, merger } = fixture.accounts;
  await login(page, editor);
  await enterWorkbench(page);
  await createTask(page, '终态');
  await createRecord(page, '资产分类', { 分类名: '终态分支的修改' });
  await pushBranch(page);
  await submit(page, '终态');
  // 合并之前甲的本机主干没有待拉取的版本
  const pullable = syncGroup(page).getByTestId('sync-pullable-count');
  await expect(pullable).toHaveCount(0);
  const mergerSide = await accountContext(browser, baseURL, merger);
  await openPr(mergerSide.page, '终态 · 待审核');
  await mergeOpen(mergerSide.page, '终态');
  // ADMIN-US-262 AC#4：按这条变更请求筛审计（与浏览器同一个读取函数），看到合并一条，操作者是合并人，详情写明合并时的策略修订号
  const merged = await state(mergerSide.page, fixture, space);
  const request = merged.prs.find(item => item.title === '终态')!;
  const audited = await rpc(mergerSide.page, fixture, 'admin_audit_page', {
    p_team_id: space.teamId,
    p_app_id: space.appId,
    p_before: null,
    p_limit: 20,
    p_pr_id: request.id,
    p_thread_id: null
  });
  expect(audited.status).toBe(200);
  const events = (audited.body as { details: Audit }[]).map(row => row.details);
  expect(events.filter(event => event.action === 'merge')).toEqual([
    expect.objectContaining({
      actorId: merger.id,
      details: expect.objectContaining({
        result: expect.objectContaining({ policy: { version: merged.policy.version, stages: [] } })
      })
    })
  ]);
  await mergerSide.context.close();
  // 甲不刷新即 ↓N 加 1（ADMIN-US-262 AC#4）
  await expect(pullable).toHaveText('1', { timeout: 30_000 });
  // 甲的本机还停在这条分支上、没有未推送的修改：不刷新即起遮罩，点「拉取」回到主干（ADMIN-US-235 AC#2）；分支在菜单里标「已合并」、
  // 只读，没有主动作（ADMIN-US-262 AC#7）；变更请求里没有送审、撤回与重新打开的入口
  const gate = page.getByTestId('space-gate');
  await expect(gate).toHaveAttribute('data-reason', 'merged', { timeout: 30_000 });
  await gate.getByTestId('merged-gate-pull').click();
  await expect(gate).toHaveCount(0);
  await expect(branchChip(page)).toHaveAttribute('data-branch-state', 'trunk', { timeout: 30_000 });
  await branchChip(page).click();
  const finished = page.getByTestId('branch-menu').getByTestId('branch-menu-item').filter({ hasText: '终态' });
  await expect(finished).toHaveAttribute('data-branch-state', 'merged');
  await expect(finished).toHaveAttribute('aria-disabled', 'true');
  await page.keyboard.press('Escape');
  await openPr(page, '终态 · 已合并');
  await expect(page.getByRole('heading', { name: '终态', exact: true })).toBeVisible();
  for (const testid of ['change-request-submit', 'change-request-withdraw', 'change-request-reopen'])
    await expect(page.getByTestId(testid)).toHaveCount(0);
  // 绕过界面的三次调用都被拒，云端的分支、版本、主干头与变更请求都不变
  const current = await state(page, fixture, space);
  const pr = current.prs.find(item => item.title === '终态')!;
  const head = current.tasks.find(item => item.id === pr.taskId)!.head;
  const snapshot = await spaceSnapshot(page, fixture, space);
  const rejected = async (command: Record<string, unknown>, error: string, message: string) => {
    const response = await api(page, space, command);
    expect(response.status, JSON.stringify(response.body)).toBe(409);
    expect(response.body).toMatchObject({ error, message });
  };
  await rejected(
    {
      type: 'upload',
      register: null,
      taskId: pr.taskId,
      expectedHead: head,
      commits: [exchangeCommit(randomUUID(), head, editor.id, '合并之后的推送', insert('合并之后的推送'))]
    },
    'state',
    '此分支已合并，请新建分支'
  );
  await rejected(
    { type: 'pr_state', prId: pr.id, status: 'review', expectedRevision: pr.revision },
    'state',
    '已合并的变更请求不能重开'
  );
  await rejected(
    {
      type: 'upload',
      register: { name: '以已合并分支为起点', base: head },
      taskId: randomUUID(),
      expectedHead: head,
      commits: [exchangeCommit(randomUUID(), head, editor.id, '以它为起点', insert('以它为起点'))]
    },
    'ancestry',
    '分支的起点不在主干的历史上'
  );
  expect(await spaceSnapshot(page, fixture, space)).toEqual(snapshot);
  // 遮罩上的「拉取」已回到主干：看到合并带来的数据
  await expect(branchChip(page)).toHaveAttribute('data-branch-state', 'trunk');
  await expectList(page, '资产分类', 'name', ['终态分支的修改']);
});

test('停在合并前的成员拉取：本机主干快进到新的单父版本，↓ 归零，拉取结果写「合并：〈标题〉」与合并人，正在看的实体页立即显示合并带来的数据（AC#5）', async ({
  page,
  browser,
  baseURL
}) => {
  const fixture = await roleFixture(page.request, 0, 'none');
  const space = fixture.workbench;
  const { merger, viewer } = fixture.accounts;
  // 丙先进入工作台，停在合并前的主干
  const viewerSide = await accountContext(browser, baseURL, viewer);
  const bing = viewerSide.page;
  await enterWorkbench(bing);
  await expectList(bing, '资产分类', 'name', []);
  const before = await state(bing, fixture, space);
  await login(page, merger);
  await enterWorkbench(page);
  await createTask(page, '快进');
  await createRecord(page, '资产分类', { 分类名: '快进带来的' });
  await pushBranch(page);
  // 无需审核、合并者：主动作是一键合并到主干（ADMIN-US-262 步骤四）
  await mergeToMain(page);
  const after = await state(page, fixture, space);
  const pullable = syncGroup(bing).getByTestId('sync-pullable-count');
  await expect(pullable).toHaveText('1', { timeout: 30_000 });
  await pullBranch(bing);
  await expect(pullable).toHaveCount(0);
  const version = bing.getByTestId('sync-result').getByTestId('pull-version');
  await expect(version).toHaveCount(1);
  await expect(version).toHaveAttribute('data-version-id', after.head);
  await expect(version).toContainText('合并：快进');
  await expect(version).toContainText(`合并人：${merger.email}`);
  await expect(version).not.toContainText('Merge');
  await expectList(bing, '资产分类', 'name', ['快进带来的']);
  // 落地的版本唯一的父是前一个主干版本
  expect((await versions(bing, fixture)).find(row => row.id === after.head)?.parent_ids).toEqual([before.head]);
  await viewerSide.context.close();
});

test(
  '两条都已获批准：先合并第一条，停在第二条上的页面不刷新即标出预览待刷新、合并入口停用并写明原因，绕过界面合并被拒；点「刷新合并预览」重算、重新批准之后才能合并，主干依次多出两个单父版本，第一条带来的数据没有被覆盖（AC#8 的服务端与现有界面部分；预览待刷新随 ADMIN-US-262 步骤三）',
  bilingual,
  async ({ page, browser, baseURL }) => {
    const fixture = await roleFixture(page.request);
    const space = fixture.workbench;
    const { editor, merger } = fixture.accounts;
    await login(page, editor);
    await enterWorkbench(page);
    for (const [title, name] of [
      ['第一条', '第一条的分类'],
      ['第二条', '第二条的分类']
    ] as const) {
      await createTask(page, title);
      await createRecord(page, '资产分类', { 分类名: name });
      await pushBranch(page);
      await submit(page, title);
    }
    const before = await state(page, fixture, space);
    const firstPr = before.prs.find(item => item.title === '第一条')!;
    const second = before.prs.find(item => item.title === '第二条')!;
    const mergerSide = await accountContext(browser, baseURL, merger);
    const yi = mergerSide.page;
    await approve(yi, '第一条');
    await approve(yi, '第二条');
    // 乙停在第二条上（此刻它的合并预览是当前的），第一条经命令入口合并，主干前进
    const landed = await api(yi, space, {
      type: 'merge',
      prId: firstPr.id,
      candidateId: firstPr.candidateId,
      expectedSource: before.candidates[firstPr.candidateId!].source,
      expectedTarget: before.head
    });
    expect(landed.status, JSON.stringify(landed.body)).toBe(200);
    const first = (await state(yi, fixture, space)).head;
    // 第二条的合并预览基于合并第一条之前的主干：页面不刷新即标出预览待刷新（停留期间不自动重算），合并入口停用并写明原因；
    // 绕过界面合并被拒，主干不变
    await expect(yi.locator(`[data-testid="preview-stale"][data-pr-id="${second.id}"][data-place="page"]`)).toBeVisible(
      {
        timeout: 20_000
      }
    );
    await expect(yi.getByTestId('pr-merge')).toBeDisabled();
    await expect(yi.getByTestId('pr-merge-reason')).toHaveText(t('合并预览待刷新，刷新之后才能批准与合并'));
    await expect(listed(yi, `第一条 · ${t('已合并')}`)).toBeVisible();
    const stale = await api(yi, space, {
      type: 'merge',
      prId: second.id,
      candidateId: second.candidateId,
      expectedSource: before.candidates[second.candidateId!].source,
      expectedTarget: before.head
    });
    expect(stale.status, JSON.stringify(stale.body)).toBe(409);
    expect(stale.body['error']).toBe('stale');
    expect((await state(yi, fixture, space)).head).toBe(first);
    // 点「刷新合并预览」重算：此前的批准不计入新预览，重新批准之后合并
    await yi.getByTestId('preview-refresh').click();
    await expect(yi.getByText(progress(0, false), { exact: true })).toBeVisible(reviewed);
    await expect(issueCounts(yi, 0, 0)).toBeVisible();
    await yi.getByRole('button', { name: t('批准当前合并预览'), exact: true }).click();
    await expect(yi.getByText(progress(1, true), { exact: true })).toBeVisible(reviewed);
    await mergeOpen(yi, '第二条');
    const after = await state(yi, fixture, space);
    const all = await versions(yi, fixture);
    expect(all.find(row => row.id === first)).toMatchObject({ kind: 'normal', parent_ids: [before.head] });
    expect(all.find(row => row.id === after.head)).toMatchObject({ kind: 'normal', parent_ids: [first] });
    const main = await mainRecords(yi, fixture, space);
    expect(main).toContain('第一条的分类');
    expect(main).toContain('第二条的分类');
    await mergerSide.context.close();
  }
);
