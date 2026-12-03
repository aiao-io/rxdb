import { expect, test, type Browser, type Page } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { diffRecords } from '../../src/changes.js';
import { roleFixture, type RoleFixture } from '../fixtures.js';
import {
  act,
  anotherDevice,
  api,
  bilingual,
  countCommands,
  createPr,
  createRecord,
  createTask,
  enterWorkbench,
  exchangeCommit,
  expectList,
  failNextCommands,
  login,
  loseReceipts,
  openBranch,
  openView,
  pullBranch,
  pushBranch,
  pushRound,
  state,
  syncAction,
  syncGroup,
  t
} from '../support/index.js';

/**
 * 需要处理：分叉、结果不确定与会话过期（ADMIN-US-232）的三端用例：三个 Playwright 项目跑同一份文件（AC#9），条目、动作与停用原因的
 * 文案和 testid 相同；任一端缺入口即在那一端失败。条目卡片挂在「我的修改」页需要处理区块里（`attention-item`，动作
 * `attention-action`，技术详情 `attention-details`），侧栏「我的修改」入口上是需要处理数 `sync-attention-count`。
 * 侧栏链接按 testid 找：菜单项带着「未推送 N 条记录」「需要处理 N 项」的读屏文字。
 */

const keys = (fixture: RoleFixture) => ({ supabaseUrl: fixture.supabaseUrl, supabaseKey: fixture.supabaseKey });
const myChanges = (page: Page) => page.getByTestId('my-changes');
const attention = (page: Page) => myChanges(page).getByTestId('my-changes-attention');
const items = (page: Page) => attention(page).getByTestId('attention-item');
const itemOf = (page: Page, kind: 'diverged' | 'uncertain') =>
  attention(page).locator(`[data-testid="attention-item"][data-kind="${kind}"]`);
const actionOf = (page: Page, kind: 'diverged' | 'uncertain', action: string) =>
  itemOf(page, kind).locator(`[data-testid="attention-action"][data-action="${action}"]`);
/** 侧栏「我的修改」入口上的需要处理数。 */
const attentionCount = (page: Page) => page.getByTestId('space-my-changes').first().getByTestId('sync-attention-count');

/** 某个元素经 `aria-describedby` 读出的原因。 */
async function describedReason(page: Page, target: ReturnType<Page['getByTestId']>) {
  const id = await target.getAttribute('aria-describedby');
  return id ? page.locator(`[id="${id}"]`).textContent() : null;
}

/** 编辑者进入工作台（主干保护：无需审核），新建一条分支、存一条分类并推送，作为两台设备共同的起点。 */
async function pushedBranch(page: Page, name: string) {
  const fixture = await roleFixture(page.request, 0, 'none');
  await login(page, fixture.accounts.editor);
  await enterWorkbench(page);
  await createTask(page, name);
  await createRecord(page, '资产分类', { 分类名: '起点' });
  await pushBranch(page);
  const task = (await state(page, keys(fixture), fixture.workbench)).tasks.find(item => item.name === name)!;
  return { fixture, task };
}

/** 同一账号的另一台设备在同一条分支上推了一个版本（保存一条分类）。 */
async function pushFromAnotherDevice(browser: Browser, page: Page, baseURL: string | undefined, branch: string) {
  const other = await anotherDevice(browser, page, baseURL);
  const device = await other.newPage();
  await device.goto('/');
  await enterWorkbench(device);
  await openBranch(device, branch);
  await createRecord(device, '资产分类', { 分类名: '另一台设备的' });
  await pushBranch(device);
  await other.close();
}

/**
 * 让下一次上传得到明确的拒绝（409 `stale`，不是结果不确定）：版本已在本机存成、云端没有收到，它成为「上次未完成上传的版本」，
 * 不产生待确认记录。
 */
async function rejectNextUpload(page: Page) {
  const pattern = '**/collaboration-api/workspaces/*/*/commands';
  let done = false;
  await page.route(pattern, async route => {
    const body = route.request().postDataJSON() as { type?: string } | null;
    if (done || body?.type !== 'upload') return route.fallback();
    done = true;
    await route.fulfill({
      status: 409,
      contentType: 'application/json',
      body: JSON.stringify({ error: 'stale', message: '版本已变化，请刷新后重试', details: {} })
    });
  });
  return () => page.unroute(pattern);
}

/**
 * 合并者在自己的上下文里经命令入口往主干合并一个版本（建分支、上传、送审、生成合并预览、合并），与界面上的推送与合并同一条写路径；
 * 编辑者那边随之有一个待拉取的主干版本。
 */
async function mainVersion(browser: Browser, baseURL: string | undefined, fixture: RoleFixture) {
  const context = await browser.newContext({ baseURL });
  const merger = await context.newPage();
  await login(merger, fixture.accounts.merger);
  const space = fixture.workbench;
  const head = (await state(merger, keys(fixture), space)).head;
  const id = randomUUID();
  const record = randomUUID();
  await act(merger, space, { type: 'task', id, name: `main-${id.slice(0, 8)}`, expectedHead: head });
  const commit = exchangeCommit(
    `main-${id}`,
    head,
    fixture.accounts.merger.id,
    '主干的新版本',
    diffRecords({}, { [record]: { entity: 'AssetCategory', fields: { name: '主干的新版本' } } }, () => 'assets')
  );
  await act(merger, space, { type: 'upload', register: null, taskId: id, expectedHead: head, commits: [commit] });
  await act(merger, space, { type: 'pr', id, taskId: id, title: id, description: '', target: 'shared' });
  await act(merger, space, { type: 'pr_state', prId: id, status: 'review', expectedRevision: 0 });
  const candidate = await act(merger, space, { type: 'candidate', prId: id, expectedRevision: 1, resolutions: [] });
  const current = await state(merger, keys(fixture), space);
  await act(merger, space, {
    type: 'merge',
    prId: id,
    candidateId: candidate['candidateId'],
    expectedSource: current.tasks.find(task => task.id === id)!.head,
    expectedTarget: current.head
  });
  await context.close();
}

/** 经侧栏打开「我的修改」，等清单载入完。 */
async function openMyChanges(page: Page) {
  await openView(page, '我的修改');
  await expect(myChanges(page)).toBeVisible();
  await expect(myChanges(page).locator('[data-loading]')).toHaveCount(0);
}

test('推送时云端这条分支在另一台设备上已有新版本：推送与绕过界面的上传都被拒、云端分支头不变；侧栏需要处理数加一，「我的修改」页多出分叉条目（分支名、云端新版本的作者与时间、两条出路）；之后同步按钮停用并给出前往需要处理的入口，再推送不发请求；保存照常，切到另一条分支后推送照常（AC#1）', async ({
  page,
  browser,
  baseURL
}) => {
  const { fixture, task } = await pushedBranch(page, '两台设备');
  await pushFromAnotherDevice(browser, page, baseURL, '两台设备');
  const remote = (await state(page, keys(fixture), fixture.workbench)).tasks.find(item => item.id === task.id)!;
  // 本机在旧分支头上有 2 条修改，还没检查到云端的新版本
  await createRecord(page, '资产分类', { 分类名: '本机甲' });
  await createRecord(page, '资产分类', { 分类名: '本机乙' });
  await expect(attentionCount(page)).toHaveCount(0);
  const rejected = await pushRound(page);
  await expect(rejected).toHaveAttribute('data-kind', 'failure');
  await expect(rejected).toHaveText(
    t(
      '推送没有完成：这条分支在另一台设备上已有新版本。修改都在此设备；在「我的修改」页的需要处理里另存为新分支，或放弃本机修改并跟上'
    )
  );
  // 绕过界面：以旧分支头为预期头直接上传，同样被拒
  const record = randomUUID();
  const bypass = await api(page, fixture.workbench, {
    type: 'upload',
    register: null,
    taskId: task.id,
    expectedHead: task.head,
    commits: [
      exchangeCommit(
        `bypass-${record}`,
        task.head,
        fixture.accounts.editor.id,
        '绕过界面',
        diffRecords({}, { [record]: { entity: 'AssetCategory', fields: { name: '绕过界面' } } }, () => 'assets')
      )
    ]
  });
  expect(bypass.status).toBe(409);
  expect(bypass.body['error']).toBe('diverged');
  expect((await state(page, keys(fixture), fixture.workbench)).tasks.find(item => item.id === task.id)!.head).toBe(
    remote.head
  );
  // ↑2 不变，不显示已推送；侧栏需要处理数为 1
  await expect(syncGroup(page).getByTestId('sync-pushable-count')).toHaveText('2');
  await expect(attentionCount(page)).toHaveAttribute('data-count', '1');
  await openMyChanges(page);
  await expect(attention(page).getByTestId('my-changes-attention-count')).toHaveText('1');
  const item = itemOf(page, 'diverged');
  await expect(item).toHaveAttribute('data-branch-id', task.id);
  await expect(item.getByTestId('attention-branch')).toContainText('两台设备');
  await expect(item.getByTestId('attention-remote')).toContainText(fixture.accounts.editor.email);
  await expect(item.locator('[data-testid="attention-remote"] time')).toHaveAttribute('datetime', /T/);
  expect(
    await item
      .getByTestId('attention-action')
      .evaluateAll(nodes => nodes.map(node => (node as HTMLElement).dataset['action']))
  ).toEqual(['fork', 'discard-follow']);
  // 同步按钮停用（此分支已分叉），给出前往需要处理的入口；再推送不发请求
  const action = syncAction(page);
  await expect(action).toHaveAttribute('data-action', 'push');
  await expect(action).toHaveAttribute('aria-disabled', 'true');
  expect(await describedReason(page, action)).toContain(t('此分支已分叉'));
  await expect(syncGroup(page).getByTestId('sync-attention-link')).toHaveAttribute('data-code', 'diverged');
  const commands = countCommands(page.context());
  await action.click();
  expect(commands()).toBe(0);
  // 保存照常
  await openView(page, '分支');
  await createRecord(page, '资产分类', { 分类名: '分叉后保存' });
  await expect(syncGroup(page).getByTestId('sync-pushable-count')).toHaveText('3');
  // 切到另一条分支后推送照常
  await createTask(page, '另一条');
  await createRecord(page, '资产分类', { 分类名: '另一条上的' });
  await expect(syncAction(page)).not.toHaveAttribute('aria-disabled', 'true');
  await pushBranch(page);
  await expect(attentionCount(page)).toHaveAttribute('data-count', '1');
});

test('另存为新分支：确认框写明上传的项数与谁能看到；回执丢失期间原分支的推送与再次另存被拦下并指向结果不确定的条目；重试后新分支落地、原分支跟上云端，两条条目都消失，结果写明新分支名与下一步（AC#2）', async ({
  page,
  browser,
  baseURL
}) => {
  const { fixture, task } = await pushedBranch(page, '原分支');
  await createPr(page);
  await pushFromAnotherDevice(browser, page, baseURL, '原分支');
  await createRecord(page, '资产分类', { 分类名: '本机甲' });
  await createRecord(page, '资产分类', { 分类名: '本机乙' });
  await pushRound(page);
  await openMyChanges(page);
  await actionOf(page, 'diverged', 'fork').click();
  const dialog = page.getByTestId('attention-fork-dialog');
  await expect(dialog).toContainText(
    t(
      '将把这条分支上 {v0} 项未推送的修改上传成一条新分支，并切到新分支；新分支一经上传，工作台里有查看权的成员都能看到。原分支随后跟上云端，原变更请求仍对应原分支。',
      { v0: 2 }
    )
  );
  await expect(dialog.getByTestId('attention-fork-name')).toHaveValue(t('{v0}（分叉）', { v0: '原分支' }));
  await dialog.getByTestId('attention-fork-name').fill('保留本机');
  // 让这次另存的回执丢失：请求送到服务端、响应在路上断掉（连同自动重发共 4 次）
  await loseReceipts(page.context(), 4);
  await dialog.getByTestId('attention-fork-confirm').click();
  await expect(myChanges(page).getByTestId('attention-result')).toHaveAttribute('data-kind', 'failure');
  await expect(itemOf(page, 'uncertain')).toHaveAttribute('data-branch-id', task.id);
  // 原分支的推送与再次另存被拦下，指向结果不确定的条目
  await expect(syncAction(page)).toHaveAttribute('aria-disabled', 'true');
  await expect(syncGroup(page).getByTestId('sync-attention-link')).toHaveAttribute('data-code', 'pending-request');
  await expect(actionOf(page, 'diverged', 'fork')).toHaveAttribute('aria-disabled', 'true');
  // 重试：按原幂等键查到回执，不重复建分支
  await actionOf(page, 'uncertain', 'retry').click();
  const result = myChanges(page).getByTestId('attention-result');
  await expect(result).toHaveAttribute('data-kind', 'success');
  await expect(result).toHaveText(
    t('已另存为新分支「{v0}」，原分支已跟上云端，原变更请求仍对应原分支。下一步：为新分支创建变更请求', {
      v0: '保留本机'
    })
  );
  await expect(items(page)).toHaveCount(0);
  await expect(attentionCount(page)).toHaveCount(0);
  await expect(page.getByTestId('branch-chip')).toContainText('保留本机');
  const after = await state(page, keys(fixture), fixture.workbench);
  const forked = after.tasks.filter(item => item.originTaskId === task.id);
  expect(forked.map(item => item.name)).toEqual(['保留本机']);
  expect(after.prs.filter(pr => pr.taskId === forked[0].id)).toEqual([]);
  expect(after.prs.some(pr => pr.taskId === task.id)).toBe(true);
  // 原分支在本机跟上云端分支头：切回去是另一台设备的内容
  await openBranch(page, '原分支');
  await expectList(page, '资产分类', 'name', ['另一台设备的', '起点']);
});

test('放弃本机修改并跟上：确认框逐条列出将丢失的 3 条记录与字段的改前→改后，写明云端的版本保留；取消零变化；确认后数据等于云端分支头、↑N 为 0、条目消失，不发任何变更命令（AC#3）', async ({
  page,
  browser,
  baseURL
}) => {
  const { fixture, task } = await pushedBranch(page, '跟上云端');
  await pushFromAnotherDevice(browser, page, baseURL, '跟上云端');
  // 本机：1 个未上传的版本（含 1 条其他记录，上传被明确拒绝）加 2 条修改
  await createRecord(page, '资产分类', { 分类名: '版本里的' });
  const release = await rejectNextUpload(page);
  await expect(await pushRound(page)).toHaveAttribute('data-kind', 'failure');
  await release();
  await createRecord(page, '资产分类', { 分类名: '本机甲' });
  await createRecord(page, '资产分类', { 分类名: '本机乙' });
  // 拉取发现分叉
  await pullBranch(page);
  await openMyChanges(page);
  await expect(itemOf(page, 'diverged')).toBeVisible();
  const commands = countCommands(page.context());
  await actionOf(page, 'diverged', 'discard-follow').click();
  const dialog = page.getByTestId('attention-discard-dialog');
  await expect(dialog.getByTestId('attention-discard-row')).toHaveCount(3);
  await expect(dialog).toContainText(
    t(
      '这条分支在此设备上的修改与没推送的版本都会丢掉，分支跟上云端；云端这条分支上的版本保留。放弃后不能恢复，不会向云端发送任何修改。'
    )
  );
  await dialog.getByTestId('attention-discard-cancel').click();
  await expect(syncGroup(page).getByTestId('sync-pushable-count')).toHaveText('3');
  await expect(itemOf(page, 'diverged')).toBeVisible();
  await actionOf(page, 'diverged', 'discard-follow').click();
  await page.getByTestId('attention-discard-confirm').click();
  await expect(myChanges(page).getByTestId('attention-result')).toHaveAttribute('data-kind', 'success');
  await expect(itemOf(page, 'diverged')).toHaveCount(0);
  await expect(syncGroup(page).getByTestId('sync-pushable-count')).toHaveCount(0);
  await expect(myChanges(page).getByTestId('my-changes-unfinished')).toHaveCount(0);
  expect(commands()).toBe(0);
  await openView(page, '分支');
  await expectList(page, '资产分类', 'name', ['另一台设备的', '起点']);
  expect((await state(page, keys(fixture), fixture.workbench)).tasks.find(item => item.id === task.id)!.head).not.toBe(
    task.head
  );
});

test('结果不确定的推送只拦同一条分支：另一条分支照常推送，评论照常发表；这条分支的推送停用并指向需要处理里的那一条，带「确认结果」与「重试」（AC#4）', async ({
  page
}) => {
  const fixture = await roleFixture(page.request, 0, 'none');
  // 编辑者（没有合并权）：无需审核时主动作是请求合并，分支甲有一条审核中的变更请求可以评论；合并者的主动作是一键合并到主干
  // （ADMIN-US-262 步骤四），合并之后分支是终态，不能再推送
  await login(page, fixture.accounts.editor);
  await enterWorkbench(page);
  await createTask(page, '分支甲');
  await createRecord(page, '资产分类', { 分类名: '甲' });
  await pushBranch(page);
  await createPr(page);
  // 分支甲再推一次，回执丢失
  await openView(page, '分支');
  await createRecord(page, '资产分类', { 分类名: '甲二' });
  await loseReceipts(page.context(), 4);
  await pushRound(page);
  await openMyChanges(page);
  await expect(itemOf(page, 'uncertain')).toBeVisible();
  expect(
    await itemOf(page, 'uncertain')
      .getByTestId('attention-action')
      .evaluateAll(nodes => nodes.map(node => (node as HTMLElement).dataset['action']))
  ).toEqual(['confirm', 'retry']);
  // 分支甲的推送被拦下，不发请求
  await openView(page, '分支');
  await createRecord(page, '资产分类', { 分类名: '甲三' });
  await expect(syncAction(page)).toHaveAttribute('aria-disabled', 'true');
  expect(await describedReason(page, syncAction(page))).toContain(t('这条分支上一次发往云端的操作还没收到结果'));
  // 评论照常
  await openView(page, '变更请求');
  await page
    .getByRole('button', { name: /分支甲/ })
    .first()
    .click();
  await page.getByLabel(t('新评论'), { exact: true }).fill('看一下');
  await page.getByRole('button', { name: t('发表评论'), exact: true }).click();
  await expect(page.getByText('看一下', { exact: true }).first()).toBeVisible();
  // 分支乙的推送照常
  await createTask(page, '分支乙');
  await createRecord(page, '资产分类', { 分类名: '乙' });
  await pushBranch(page);
  await expect(attentionCount(page)).toHaveAttribute('data-count', '1');
});

test('离线：需要处理的条目与计数照常，每个动作保留、可聚焦并读出离线原因，点击不发请求、不产生新的待确认记录；状态标识是「离线」。恢复联网后自动查一次回执，服务端没有收到的保留并写明这一点，不自动重发（AC#7）', async ({
  page,
  browser,
  baseURL
}) => {
  await pushedBranch(page, '离线分支');
  await pushFromAnotherDevice(browser, page, baseURL, '离线分支');
  await createRecord(page, '资产分类', { 分类名: '本机' });
  await pushRound(page);
  // 再造一条服务端没收到的推送：先另存一个新分支的推送被拦在发出之前（连同自动重发共 4 次都断开）
  await createTask(page, '没送到');
  await createRecord(page, '资产分类', { 分类名: '没送到的' });
  await page.route('**/collaboration-api/workspaces/*/*/commands', route => route.abort('internetdisconnected'));
  await pushRound(page);
  await page.unroute('**/collaboration-api/workspaces/*/*/commands');
  await openMyChanges(page);
  await expect(items(page)).toHaveCount(2);
  const commands = countCommands(page.context());
  await page.context().setOffline(true);
  await expect(page.getByTestId('sync-status')).toHaveText(t('离线'));
  await expect(attentionCount(page)).toHaveAttribute('data-count', '2');
  await expect(attention(page).getByTestId('my-changes-attention-count')).toHaveText('2');
  for (const [kind, action] of [
    ['diverged', 'fork'],
    ['diverged', 'discard-follow'],
    ['uncertain', 'confirm'],
    ['uncertain', 'retry']
  ] as const) {
    const node = actionOf(page, kind, action);
    await node.focus();
    await expect(node).toBeFocused();
    await expect(node).toHaveAttribute('aria-disabled', 'true');
    expect(await describedReason(page, node)).toBe(t('当前离线。联网后可用；离线时不会发出请求'));
    await node.click();
  }
  expect(commands()).toBe(0);
  await expect(items(page)).toHaveCount(2);
  // 恢复联网：自动查一次回执，查不到的保留并写明服务端没有收到；不自动重发、不自动推送
  await page.context().setOffline(false);
  await expect(itemOf(page, 'uncertain')).toContainText(
    t('服务端没有收到这次{v0}：可以按原请求重试', { v0: t('推送') })
  );
  await expect(actionOf(page, 'uncertain', 'retry')).not.toHaveAttribute('aria-disabled', 'true');
  expect(commands()).toBe(0);
});

test(
  '错误文案：分叉、网络中断与服务暂不可用（连同自动重发共发送 4 次）都写可读原因与下一步，技术详情默认折叠、展开后有错误码与版本标识；任何位置都不出现原始错误消息与未翻译的词条（AC#8）',
  bilingual,
  async ({ page, browser, baseURL }) => {
    await pushedBranch(page, '文案');
    // 服务暂不可用：命令入口连续 4 次 503
    await createRecord(page, '资产分类', { 分类名: '不可用' });
    await failNextCommands(page, { count: 4, status: 503 });
    const unavailable = await pushRound(page);
    await expect(unavailable).toHaveAttribute('data-kind', 'failure');
    await expect(unavailable).toHaveText(
      t('推送结果未确认：{v0}。修改都在此设备；在「我的修改」页的需要处理里确认结果或重试', {
        v0: t('服务暂时不可用，请稍后按原请求重试')
      })
    );
    await expect(page.locator('body')).not.toContainText('Failed to fetch');
    await openMyChanges(page);
    const uncertain = itemOf(page, 'uncertain');
    await expect(uncertain).toBeVisible();
    const details = uncertain.getByTestId('attention-details');
    await expect(details).not.toHaveAttribute('open', /.*/);
    await details.locator('summary').click();
    await expect(details).toContainText('unavailable');
    await expect(details).toContainText(t('版本标识'));
    // 重试送达后再造一次分叉
    await actionOf(page, 'uncertain', 'retry').click();
    await expect(items(page)).toHaveCount(0);
    await pushFromAnotherDevice(browser, page, baseURL, '文案');
    await openView(page, '分支');
    await createRecord(page, '资产分类', { 分类名: '分叉' });
    const diverged = await pushRound(page);
    await expect(diverged).toHaveText(
      t(
        '推送没有完成：这条分支在另一台设备上已有新版本。修改都在此设备；在「我的修改」页的需要处理里另存为新分支，或放弃本机修改并跟上'
      )
    );
    await openMyChanges(page);
    await expect(itemOf(page, 'diverged')).toContainText('文案');
    await expect(page.locator('body')).not.toContainText(/collaboration\.|Failed to fetch|TypeError/);
  }
);

test('同步按钮先拉取：本机已检查到云端这条分支的新版本时按钮是「拉取 ↓1」并显示 ↑2；拉取之后主干照常落地，这条分支不存成新版本、不发上传请求，需要处理多出分叉条目，按钮随后按「此分支已分叉」停用，↑2 不变（AC#10）', async ({
  page,
  browser,
  baseURL
}) => {
  const { fixture } = await pushedBranch(page, '先拉取');
  await pushFromAnotherDevice(browser, page, baseURL, '先拉取');
  await mainVersion(browser, baseURL, fixture);
  await createRecord(page, '资产分类', { 分类名: '版本里的' });
  const release = await rejectNextUpload(page);
  await expect(await pushRound(page)).toHaveAttribute('data-kind', 'failure');
  await release();
  await createRecord(page, '资产分类', { 分类名: '本机的修改' });
  await syncGroup(page).getByTestId('sync-action-menu').click();
  await syncGroup(page).getByTestId('sync-check').click();
  await expect(syncAction(page)).toHaveAttribute('data-action', 'pull');
  await expect(syncGroup(page).getByTestId('sync-pushable-count')).toHaveText('2');
  const uploads: string[] = [];
  page.on('request', request => {
    if (request.method() === 'POST' && request.url().includes('/commands'))
      uploads.push(String((request.postDataJSON() as { type?: string } | null)?.type));
  });
  await syncAction(page).click();
  await expect(syncAction(page)).toHaveAttribute('data-action', 'push');
  await expect(syncAction(page)).toHaveAttribute('aria-disabled', 'true');
  expect(await describedReason(page, syncAction(page))).toContain(t('此分支已分叉'));
  await expect(syncGroup(page).getByTestId('sync-pushable-count')).toHaveText('2');
  expect(uploads).not.toContain('upload');
  await expect(attentionCount(page)).toHaveAttribute('data-count', '1');
});
