import { expect, test, type Browser, type Page, type Request } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import type { TaskEntry } from '../../src/client/task-ledger.js';
import { legacyLedgerKey, legacyLedgerValue, legacyTaskEntry } from '../../src/client/task-ledger.v1.testing.js';
import { roleFixture, type RoleFixture } from '../fixtures.js';
import {
  accountContext,
  act,
  bilingual,
  branchChip,
  commitOf,
  createRecord,
  enterWorkbench,
  exchangeCommit,
  expectList,
  expectUnpushed,
  insertCategory,
  login,
  openBranch,
  openPr,
  openView,
  pushBranch,
  pushRound,
  rows,
  scope,
  spaceSnapshot,
  state,
  t,
  type Account
} from '../support/index.js';

/**
 * 升级后存量分支与变更请求照常可用（ADMIN-US-251）的三端用例：三个 Playwright 项目用同一份升级前的数据跑同一份文件，全部带
 * `@bilingual`，在英文项目里再跑一遍（AC#5）。升级前的数据由测试现造，不在旧版本上录制：
 * - 云端：以账号的会话经命令入口发旧的 `task`、`upload`、`pr`、`pr_state`（与合并用的 `candidate`、`merge`）命令；
 * - 本机团队库：经芯片下拉取回分支——新版本取回的做法与旧版本打开任务相同（在起点建 `task/<云端标识>/<随机后缀>`、导入云端版本），
 *   再在停着的那条上保存修改；
 * - 本机记录：下一次载入页面之前（`addInitScript`，应用的脚本还没跑）删掉新版本才有的本机记录（ADMIN-US-249 的分支记录、
 *   ADMIN-US-237 的首次载入标记、ADMIN-US-230 的本机主干头、ADMIN-US-232 的待确认请求），按 `task-ledger.v1.testing.ts` 写出旧账本，
 *   在 `sessionStorage` 里留一个旧的全局待确认请求。团队库不动。
 * 断言都经芯片下拉、同步按钮与变更请求页（D-28），「云端各分支的头不变」「没有改写云端」读服务端投影。
 */

const chip = branchChip;
const menu = (page: Page) => page.getByTestId('branch-menu');
const menuItem = (page: Page, id: string) =>
  menu(page).locator(`[data-testid="branch-menu-item"][data-branch-id="${id}"]`);
/** 芯片的文字（与 branch-chip.ts 同样拼法）：分支名是用户内容，不经翻译。 */
const branchText = (name: string, ...parts: string[]) => [t('分支：{v0}', { v0: name }), ...parts].join(' · ');
/** 下拉里一条分支的文字：名称、状态与其余标注。 */
const itemText = (name: string, ...parts: string[]) => [name, ...parts].join(' · ');
const keys = (fixture: RoleFixture) => ({ supabaseUrl: fixture.supabaseUrl, supabaseKey: fixture.supabaseKey });
/** 新版本才有的本机记录：升级前的版本没有它们。 */
const newFormatPrefixes = [
  'admin-collaboration-branch-v1:',
  'admin-collaboration-space-loaded-v1:',
  'admin-collaboration-main-head-v1:',
  'admin-collaboration-pending-v2:',
  'admin-collaboration-pull-origin-v1:'
];

/** 记下页面发往命令入口的请求（只看 POST）。 */
function commandLog(page: Page) {
  const sent: string[] = [];
  page.on('request', (request: Request) => {
    if (request.method() === 'POST' && request.url().includes('/commands')) sent.push(request.url());
  });
  return sent;
}

/** 云端一条升级前的分支（旧界面里叫任务）：标识、名称、起点与头。 */
interface LegacyTask {
  readonly id: string;
  readonly name: string;
  readonly base: string;
  readonly head: string;
}
/**
 * 旧的 `task` 命令从此刻的主干头登记一条分支，再用 `upload` 推一个版本（新增一条「<名称>的分类」）。
 * @param authorId - 版本的作者（就是会话的账号）
 */
async function legacyTask(page: Page, fixture: RoleFixture, authorId: string, name: string): Promise<LegacyTask> {
  const space = fixture.workbench;
  const { head } = await state(page, fixture, space);
  const id = randomUUID();
  await act(page, space, { type: 'task', id, name, expectedHead: head });
  const commit = exchangeCommit(randomUUID(), head, authorId, name, insertCategory(`${name}的分类`));
  await act(page, space, { type: 'upload', register: null, taskId: id, expectedHead: head, commits: [commit] });
  return { id, name, base: head, head: commit.commitId };
}
/** 旧的 `pr` 命令建草稿变更请求；`review` 时再用旧的 `pr_state` 送审（服务端同一事务里生成合并预览）。 */
async function legacyPr(page: Page, fixture: RoleFixture, task: LegacyTask, status: 'draft' | 'review') {
  const space = fixture.workbench;
  const prId = randomUUID();
  await act(page, space, {
    type: 'pr',
    id: prId,
    taskId: task.id,
    title: task.name,
    description: '',
    target: 'shared'
  });
  if (status === 'review') await act(page, space, { type: 'pr_state', prId, status: 'review', expectedRevision: 0 });
  return prId;
}
/** 旧流程合并一条分支（主干保护为无需审核）：送审、生成合并预览、合并。 */
async function legacyMerge(page: Page, fixture: RoleFixture, task: LegacyTask) {
  const space = fixture.workbench;
  const prId = await legacyPr(page, fixture, task, 'review');
  const preview = await act(page, space, { type: 'candidate', prId, expectedRevision: 1, resolutions: [] });
  const { head } = await state(page, fixture, space);
  await act(page, space, {
    type: 'merge',
    prId,
    candidateId: preview['candidateId'],
    expectedSource: task.head,
    expectedTarget: head
  });
}
/** 重读页面（团队页按最新的云端数据），等进入完成。 */
async function reenter(page: Page) {
  await page.reload();
  await enterWorkbench(page);
}

/**
 * 把这台设备的本机记录改回升级前的样子，再载入页面（就是「升级后进入空间」）：新版本才有的本机记录在应用的脚本运行之前删掉，按此刻
 * 已登记的分支写出旧账本，`sessionStorage` 里留一个旧的全局待确认请求。团队库不动，库里激活的仍是此刻停着的那条平台分支。
 * @param flag - 这一次改写的标记：每次载入都会跑一遍注入的脚本，改写只做一次
 * @returns 旧账本的值，升级之后据它断言原样还在
 */
async function upgradeFrom(page: Page, account: Account, flag: string): Promise<string> {
  const recorded = await page.evaluate(
    prefix => Object.keys(localStorage).flatMap(key => (key.startsWith(prefix) ? [localStorage.getItem(key)!] : [])),
    newFormatPrefixes[0]
  );
  const entries = recorded
    .map(text => JSON.parse(text) as TaskEntry)
    .filter(entry => entry.context.userId === account.id && entry.registered)
    .map(entry => ({
      ...legacyTaskEntry(
        entry.context,
        { name: entry.name, base: entry.base, head: entry.remoteHead },
        entry.branchId,
        entry.uploads.map(({ operationId, expectedHead, head, createdAt }) => ({
          operationId,
          expectedHead,
          head,
          createdAt
        }))
      ),
      locked: entry.locked,
      verifiedAt: entry.verifiedAt
    }));
  const value = legacyLedgerValue(entries);
  const pending = JSON.stringify({
    command: { type: 'policy', stages: [], expectedVersion: 1, operationId: `legacy-${flag}` },
    createdAt: Date.now()
  });
  await page.addInitScript(
    ({ flag, userId, prefixes, ledger, pending }) => {
      if (sessionStorage.getItem(flag)) return;
      sessionStorage.setItem(flag, 'done');
      for (const name of Object.keys(localStorage))
        if (name.includes(userId) && prefixes.some(prefix => name.startsWith(prefix))) localStorage.removeItem(name);
      localStorage.setItem(ledger.key, ledger.value);
      sessionStorage.setItem(`admin-collaboration-pending:${userId}`, pending);
    },
    {
      flag: `admin-us-251:${flag}`,
      userId: account.id,
      prefixes: newFormatPrefixes,
      ledger: { key: legacyLedgerKey(account.id), value },
      pending
    }
  );
  await reenter(page);
  return value;
}
/** 本机旧账本此刻的值。 */
const legacyLedgerOf = (page: Page, account: Account) =>
  page.evaluate(key => localStorage.getItem(key), legacyLedgerKey(account.id));
/** 云端我名下的分支数（服务端投影）。 */
async function ownedBranches(page: Page, fixture: RoleFixture, account: Account) {
  const owned = await rows<{ id: string }>(
    page,
    keys(fixture),
    `admin_tasks?${scope(fixture.workbench)}&owner_id=eq.${account.id}&select=id`
  );
  return owned.length;
}
/** 以另一个账号的会话发一条命令，用完关掉它的浏览器上下文。 */
async function actAs(
  browser: Browser,
  baseURL: string | undefined,
  account: Account,
  fixture: RoleFixture,
  command: Record<string, unknown>
) {
  const other = await accountContext(browser, baseURL, account);
  try {
    await act(other.page, fixture.workbench, command);
  } finally {
    await other.context.close();
  }
}

test('升级保留甲的工作树、乙未上传的版本和丙的本机分支（ADMIN-US-274 AC#1、AC#2）', bilingual, async ({ page }) => {
  test.setTimeout(240_000);
  const fixture = await roleFixture(page.request);
  const account = fixture.accounts.editor;
  const space = fixture.workbench;
  await login(page, account);
  await enterWorkbench(page);
  const jia = await legacyTask(page, fixture, account.id, '甲');
  const yi = await legacyTask(page, fixture, account.id, '乙');
  await legacyPr(page, fixture, yi, 'review');
  const bing = await legacyTask(page, fixture, account.id, '丙');
  await reenter(page);
  await openBranch(page, '丙');
  await openBranch(page, '乙');
  for (const name of ['乙一', '乙二', '乙三']) await createRecord(page, '资产分类', { 分类名: name });
  const pattern = '**/collaboration-api/workspaces/*/*/commands';
  let oldUpload: { operationId: string; commits: { commitId: string }[] } | undefined;
  await page.route(pattern, async route => {
    const body = route.request().postDataJSON();
    if (body?.type !== 'upload' || body.taskId !== yi.id) return route.fallback();
    oldUpload = body;
    await route.fulfill({
      status: 409,
      json: { error: 'stale', message: '版本已变化，请刷新后重试', details: {} }
    });
  });
  await expect(await pushRound(page, '旧版乙的改动')).toHaveAttribute('data-kind', 'failure');
  await page.unroute(pattern);
  if (!oldUpload) throw new Error('未记录旧版乙的上传请求');
  await openBranch(page, '甲');
  await createRecord(page, '资产分类', { 分类名: '甲的修改一' });
  await createRecord(page, '资产分类', { 分类名: '甲的修改二' });
  await expect(chip(page)).toHaveText(branchText('甲', t('已推送'), t('未推送 {v0}', { v0: 2 })));
  const before = await spaceSnapshot(page, keys(fixture), space);
  const sent = commandLog(page);

  await upgradeFrom(page, account, 'ac1');
  // AC#1：停在甲，2 条修改都在、取值不变
  await expect(chip(page)).toHaveAttribute('data-branch-state', 'pushed');
  await expect(chip(page)).toHaveText(branchText('甲', t('已推送'), t('未推送 {v0}', { v0: 2 })));
  await expectList(page, '资产分类', 'name', ['甲的分类', '甲的修改一', '甲的修改二']);
  await chip(page).click();
  await expect(menuItem(page, yi.id)).toHaveAttribute('data-branch-state', 'in-review');
  await expect(menuItem(page, yi.id)).toHaveText(itemText('乙', t('审核中'), t('未推送 {v0}', { v0: 3 })));
  await expect(menuItem(page, bing.id)).toHaveAttribute('data-branch-state', 'pushed');
  await expect(menuItem(page, bing.id)).toHaveText(itemText('丙', t('已推送')));
  await expect(menuItem(page, jia.id)).toHaveAttribute('aria-current', 'true');
  // 我名下的分支数与云端一致：下拉里除「主干」之外的分支
  const listed = menu(page).locator('[data-testid="branch-menu-item"]:not([data-branch-id="trunk"])');
  await expect(listed).toHaveCount(await ownedBranches(page, fixture, account));
  await page.keyboard.press('Escape');
  // 升级期间的云端版本与分支头均与进入前相同。
  expect(sent).toEqual([]);
  expect(await spaceSnapshot(page, keys(fixture), space)).toEqual(before);
  expect(await legacyLedgerOf(page, account)).toBeNull();

  // 丙原有的数据仍在，未推送数为 0。
  await openBranch(page, '丙');
  await expect(chip(page)).toHaveText(branchText('丙', t('已推送')));
  await expectUnpushed(page, 0);
  await expectList(page, '资产分类', 'name', ['丙的分类']);
  expect(await spaceSnapshot(page, keys(fixture), space)).toEqual(before);
  await openBranch(page, '乙');
  await expectList(page, '资产分类', 'name', ['乙的分类', '乙一', '乙二', '乙三']);
  const replay = page.waitForRequest(
    request => request.url().includes('/commands') && request.postDataJSON()?.operationId === oldUpload?.operationId,
    { timeout: 30_000 }
  );
  const yiHead = await pushBranch(page);
  expect((await replay).postDataJSON()).toEqual(oldUpload);
  expect(yiHead).toBe(oldUpload.commits.at(-1)?.commitId);
  await expectUnpushed(page, 0);

  await openBranch(page, '甲');
  await expectList(page, '资产分类', 'name', ['甲的分类', '甲的修改一', '甲的修改二']);
  const head = await pushBranch(page);
  await expect(chip(page)).toHaveText(branchText('甲', t('已推送')));
  expect((await commitOf(page, { ...keys(fixture), ...space }, head)).parentIds).toEqual([jia.head]);
  const after = await spaceSnapshot(page, keys(fixture), space);
  expect(after.versions.filter(id => !before.versions.includes(id)).sort()).toEqual([head, yiHead].sort());
  expect(after.branches.find(branch => branch.id === jia.id)?.head).toBe(head);
  expect(after.branches.find(branch => branch.id === yi.id)?.head).toBe(yiHead);
  expect(after.branches.find(branch => branch.id === bing.id)).toEqual(
    before.branches.find(branch => branch.id === bing.id)
  );
});

test('升级后空的已合并分支回到主干，干净的未合并分支保持原位置', bilingual, async ({ page }) => {
  test.setTimeout(240_000);
  // 无需审核：旧流程的合并只要合并预览，合并人是分支所有者本人（持有合并权）
  const fixture = await roleFixture(page.request, 0, 'none');
  const account = fixture.accounts.merger;
  await login(page, account);
  await enterWorkbench(page);
  const ding = await legacyTask(page, fixture, account.id, '丁');
  const bing = await legacyTask(page, fixture, account.id, '丙');
  await reenter(page);
  await openBranch(page, '丙');
  await openBranch(page, '丁');
  await legacyMerge(page, fixture, ding);
  const cases = [
    { stopAt: ding, flag: 'ac3-ding' },
    { stopAt: bing, flag: 'ac3-bing' }
  ];
  for (const { stopAt, flag } of cases) {
    // 第二次升级从仍在进行的丙分支开始。
    if (stopAt === bing) await openBranch(page, '丙');
    await upgradeFrom(page, account, flag);
    if (stopAt === ding) {
      await expect(chip(page), flag).toHaveAttribute('data-branch-state', 'trunk');
      await expectList(page, '资产分类', 'name', ['丁的分类']);
    } else {
      await expect(chip(page), flag).toHaveText(branchText('丙', t('已推送'), t('落后 {v0}', { v0: 1 })));
      await expectList(page, '资产分类', 'name', ['丙的分类']);
    }
    await chip(page).click();
    // 已合并的丁（ADMIN-US-253 接替 AC#3 的这一句）：分支菜单不再列出，在分支页的「已归档」分区
    if (stopAt === ding) await expect(menuItem(page, ding.id), flag).toHaveCount(0);
    else await expect(menuItem(page, ding.id), flag).toContainText(t('未核对'));
    await expect(menuItem(page, bing.id), flag).toHaveText(itemText('丙', t('已推送')));
    await page.keyboard.press('Escape');
    await page.goto('/branches');
    await expect(
      page.locator(`[data-testid="branches-archived"] [data-testid="branch-row"][data-branch-id="${ding.id}"]`),
      flag
    ).toHaveAttribute('data-branch-state', 'merged');
    await page.goBack();
  }
});

test(
  '升级前是两条变更请求的作者（一条草稿、一条待审核且有讨论、批准与退回修改）：升级后草稿显示未送审、来源分支已推送，待审核的来源分支审核中，原有记录都在；在它的分支上取回再推送，变更请求指向新版本（AC#4、AC#5）',
  bilingual,
  async ({ page, browser, baseURL }) => {
    test.setTimeout(240_000);
    const fixture = await roleFixture(page.request);
    const account = fixture.accounts.editor;
    const space = fixture.workbench;
    await login(page, account);
    await enterWorkbench(page);
    const wu = await legacyTask(page, fixture, account.id, '戊');
    await legacyPr(page, fixture, wu, 'draft');
    const ji = await legacyTask(page, fixture, account.id, '己');
    const review = await legacyPr(page, fixture, ji, 'review');
    await act(page, space, {
      type: 'thread',
      id: randomUUID(),
      prId: review,
      candidateId: null,
      recordId: null,
      field: null,
      body: '数量再核对一下',
      required: false,
      mentions: []
    });
    const [{ candidate_id: candidateId }] = await rows<{ candidate_id: string }>(
      page,
      keys(fixture),
      `admin_prs?${scope(space)}&id=eq.${review}&select=candidate_id`
    );
    const reviewOf = (decision: 'approve' | 'request_changes') => ({
      type: 'review',
      prId: review,
      candidateId,
      expectedSource: ji.head,
      decision,
      reason: decision === 'approve' ? '' : '价格要再核对',
      expectedRevision: 0
    });
    await actAs(browser, baseURL, fixture.accounts.reviewer, fixture, reviewOf('approve'));
    await actAs(browser, baseURL, fixture.accounts.merger, fixture, reviewOf('request_changes'));
    await reenter(page);
    // 旧版本打开过己，此设备上没有它的未同步修改
    await openBranch(page, '己');
    const before = await spaceSnapshot(page, keys(fixture), space);
    const discussion = [
      `admin_threads?${scope(space)}&pr_id=eq.${review}&select=id,resolved,revision&order=seq`,
      `admin_comments?${scope(space)}&pr_id=eq.${review}&select=id,author_id,body,revision&order=seq`,
      `admin_reviews?${scope(space)}&pr_id=eq.${review}&select=reviewer_id,decision,candidate_id,reason&order=seq`
    ];
    const recordsOf = () => Promise.all(discussion.map(path => rows(page, keys(fixture), path)));
    const recordsBefore = await recordsOf();
    const reviewsBefore = recordsBefore[2] as { decision: string }[];
    expect(reviewsBefore.map(item => item.decision)).toEqual(['approve', 'request_changes']);

    await upgradeFrom(page, account, 'ac4');
    // 升级本身没有改写云端的任何分支、版本与变更请求；讨论与审核记录原样
    expect(await spaceSnapshot(page, keys(fixture), space)).toEqual(before);
    expect(await recordsOf()).toEqual(recordsBefore);
    await chip(page).click();
    await expect(menuItem(page, wu.id)).toHaveText(itemText('戊', t('已推送'), t('未取回')));
    await expect(menuItem(page, ji.id)).toHaveAttribute('data-branch-state', 'in-review');
    await expect(menuItem(page, ji.id)).toHaveText(itemText('己', t('审核中')));
    await page.keyboard.press('Escape');
    // 两条变更请求：草稿显示为「未送审」，待审核的照常可用，讨论还在
    await openPr(page, itemText('戊', t('未送审')));
    await openPr(page, itemText('己', t('待审核')));
    await expect(page.getByTestId('space-page')).toContainText('数量再核对一下');

    // 在待审核那条的分支上取回并再推送：变更请求指向新版本，审核中不变
    await openBranch(page, '己');
    await expect(chip(page)).toHaveText(branchText('己', t('审核中')));
    await createRecord(page, '资产分类', { 分类名: '己的补充' });
    const head = await pushBranch(page);
    const [pr] = await rows<{ status: string; candidate_id: string }>(
      page,
      keys(fixture),
      `admin_prs?${scope(space)}&id=eq.${review}&select=status,candidate_id`
    );
    expect(pr.status).toBe('review');
    const [preview] = await rows<{ source: string }>(
      page,
      keys(fixture),
      `admin_candidates?${scope(space)}&id=eq.${pr.candidate_id}&select=source`
    );
    expect(preview.source).toBe(head);
    // 讨论与原有的批准、退回修改都还在（再推送之后旧的审核记录仍指向原来的合并预览）
    const [threads, comments, reviewsAfter] = await recordsOf();
    expect([threads, comments]).toEqual(recordsBefore.slice(0, 2));
    expect(reviewsAfter).toEqual(expect.arrayContaining(reviewsBefore));
  }
);

async function reenterWithLegacyRequest(
  page: Page,
  account: Account,
  fixture: RoleFixture,
  command: { readonly operationId: string }
): Promise<void> {
  const key = `admin-collaboration-pending:${account.id}`;
  await page.addInitScript(
    ({ key, raw, operationId }) => {
      const seeded = `seeded-legacy-request:${operationId}`;
      if (sessionStorage.getItem(seeded)) return;
      sessionStorage.setItem(seeded, 'true');
      sessionStorage.setItem(key, raw);
    },
    {
      key,
      operationId: command.operationId,
      raw: JSON.stringify({ workspace: fixture.workbench, command, createdAt: Date.now() })
    }
  );
  await reenter(page);
  expect(await page.evaluate(name => sessionStorage.getItem(name), key)).toBeNull();
}

const legacyAttention = (page: Page) => page.locator('[data-testid="attention-item"][data-kind="uncertain"]');

const pendingAction = (page: Page, action: string) =>
  legacyAttention(page).locator(`[data-testid="attention-action"][data-action="${action}"]`);

test('升级迁移旧合并请求，推送前核对原幂等键（ADMIN-US-274 AC#3）', bilingual, async ({ page }) => {
  const fixture = await roleFixture(page.request, 0, 'none');
  const account = fixture.accounts.editor;
  await login(page, account);
  await enterWorkbench(page);
  const branch = await legacyTask(page, fixture, account.id, '迁移甲');
  const other = await legacyTask(page, fixture, account.id, '迁移乙');
  const prId = await legacyPr(page, fixture, branch, 'review');
  const [{ candidate_id: candidateId }] = await rows<{ candidate_id: string }>(
    page,
    keys(fixture),
    `admin_prs?${scope(fixture.workbench)}&id=eq.${prId}&select=candidate_id`
  );
  const { head } = await state(page, keys(fixture), fixture.workbench);
  await reenter(page);
  await openBranch(page, branch.name);
  await createRecord(page, '资产分类', { 分类名: '甲的新改动' });
  const operationId = randomUUID();
  const command = { type: 'merge', prId, candidateId, expectedSource: branch.head, expectedTarget: head, operationId };
  await reenterWithLegacyRequest(page, account, fixture, command);
  await reenter(page);
  await openView(page, '我的修改');
  await expect(legacyAttention(page)).toHaveCount(1);
  await expect(legacyAttention(page)).toHaveAttribute('data-branch-id', branch.id);
  await expect(pendingAction(page, 'confirm')).toBeVisible();
  await expect(pendingAction(page, 'retry')).toBeVisible();

  const receipt = page.waitForRequest(request => {
    const url = new URL(request.url());
    return url.pathname.endsWith('/admin_receipts') && url.searchParams.get('operation_id') === `eq.${operationId}`;
  });
  expect(await pushBranch(page)).not.toBe(branch.head);
  await receipt;
  await expect(legacyAttention(page)).toHaveCount(0, { timeout: 30_000 });
  await openBranch(page, other.name);
  await createRecord(page, '资产分类', { 分类名: '乙的新改动' });
  expect(await pushBranch(page)).not.toBe(other.head);
  expect((await state(page, keys(fixture), fixture.workbench)).head).toBe(head);
});

test('升级迁移旧评论为工作台待确认请求，重试沿用原幂等键（ADMIN-US-274 AC#4）', bilingual, async ({ page }) => {
  const fixture = await roleFixture(page.request, 0, 'none');
  const account = fixture.accounts.editor;
  await login(page, account);
  await enterWorkbench(page);
  const branch = await legacyTask(page, fixture, account.id, '原来的评论');
  const prId = await legacyPr(page, fixture, branch, 'draft');
  const id = randomUUID();
  const operationId = randomUUID();
  const command = {
    type: 'thread',
    id,
    prId,
    candidateId: null,
    recordId: null,
    field: null,
    body: '升级前保留的评论',
    required: false,
    mentions: [],
    operationId
  };
  await reenterWithLegacyRequest(page, account, fixture, command);
  await openView(page, '我的修改');
  await expect(legacyAttention(page)).toHaveCount(1);
  await expect(legacyAttention(page)).not.toHaveAttribute('data-branch-id');
  await expect(pendingAction(page, 'confirm')).toBeVisible();
  const sent = page.waitForRequest(
    request => request.url().includes('/commands') && request.postDataJSON()?.operationId === operationId,
    { timeout: 30_000 }
  );
  await pendingAction(page, 'retry').click();
  expect((await sent).postDataJSON()).toEqual(command);
  await expect(legacyAttention(page)).toHaveCount(0, { timeout: 30_000 });
  const comments = await rows<{ body: string }>(
    page,
    keys(fixture),
    `admin_comments?${scope(fixture.workbench)}&thread_id=eq.${id}&select=body`
  );
  expect(comments).toEqual([{ body: '升级前保留的评论' }]);
});
