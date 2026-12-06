import { expect, test, type Page, type Request } from '@playwright/test';
import { testPointsKey } from '../../src/client/test-points.js';
import { roleFixture, type RoleFixture, type RoleSpace } from '../fixtures.js';
import {
  accountContext,
  anotherDevice,
  branchChip,
  checkUpdates,
  createRecord,
  createTask,
  deleteRecord,
  editRecord,
  enterWorkbench,
  expectList,
  fillSettled,
  holdRealtime,
  insertCategory,
  login,
  mergedElsewhere,
  openBranch,
  openView,
  pushBranch,
  pushRound,
  rows,
  scope,
  state,
  syncAction,
  syncGroup,
  t,
  tPattern
} from '../support/index.js';

/**
 * 顶栏显式推送（ADMIN-US-229）的三端用例：确认条、确认后存成一个版本并上传、推送期间的保存不混进这一次、
 * 结果未确认时在需要处理的条目上重试（ADMIN-US-232）、只用键盘完成。三端跑同一份（AC#9），文案与 testid 相同。
 */

const sheet = (page: Page) => page.getByTestId('push-confirm');
const pushButton = (page: Page) => syncAction(page);
const badge = (page: Page) => syncGroup(page).getByTestId('sync-pushable-count');
const round = async (page: Page) => Number(await syncGroup(page).getAttribute('data-sync-round'));

/** 记下页面发往命令入口的上传（幂等键与版本标识）。 */
function uploads(page: Page) {
  const sent: { operationId: string; commits: string[] }[] = [];
  page.on('request', (request: Request) => {
    if (request.method() !== 'POST' || !request.url().includes('/commands')) return;
    const body = request.postDataJSON() as {
      type?: string;
      operationId?: string;
      commits?: { commitId: string }[];
    } | null;
    if (body?.type === 'upload')
      sent.push({ operationId: body.operationId ?? '', commits: (body.commits ?? []).map(item => item.commitId) });
  });
  return sent;
}

/** 云端这条分支上的版本（父链之后的，按写入顺序）：标识、作者与说明。 */
async function branchVersions(page: Page, fixture: RoleFixture, space: RoleSpace, taskId: string) {
  const keys = { supabaseUrl: fixture.supabaseUrl, supabaseKey: fixture.supabaseKey };
  const workspace = await state(page, keys, space);
  const task = workspace.tasks.find(item => item.id === taskId)!;
  const commits = await rows<{ id: string; parent_ids: string[]; author_id: string; message: string }>(
    page,
    keys,
    `admin_commits?${scope(space)}&select=id,parent_ids,author_id,message`
  );
  const byId = new Map(commits.map(commit => [commit.id, commit]));
  const chain: { id: string; authorId: string; message: string }[] = [];
  for (let id: string | undefined = task.head; id && id !== workspace.head && byId.has(id);) {
    const commit: { id: string; parent_ids: string[]; author_id: string; message: string } = byId.get(id)!;
    if (commit.id === workspace.root) break;
    chain.unshift({ id: commit.id, authorId: commit.author_id, message: commit.message });
    id = commit.parent_ids[0];
  }
  return { head: task.head, mainHead: workspace.head, versions: chain };
}

/** 编辑者进入需要审核的空间，新建分支并推送两条分类作为起点。 */
async function editorOnBranch(page: Page, name: string) {
  const fixture = await roleFixture(page.request);
  const space = fixture.workbench;
  await login(page, fixture.accounts.editor);
  await enterWorkbench(page);
  await createTask(page, name);
  await createRecord(page, '资产分类', { 分类名: '办公' });
  await createRecord(page, '资产分类', { 分类名: '旧分类' });
  await pushBranch(page);
  const taskId = (
    await state(page, { supabaseUrl: fixture.supabaseUrl, supabaseKey: fixture.supabaseKey }, space)
  ).tasks.find(task => task.name === name)!.id;
  return { fixture, space, taskId };
}

test('确认条按实体分组列出每条记录与字段的改前改后，取消不发请求；确认后 3 条修改存成 1 个版本推到当前分支（ADMIN-US-229 AC#1、AC#2）', async ({
  page
}) => {
  const sent = uploads(page);
  const { fixture, space, taskId } = await editorOnBranch(page, '调整报价');
  const before = await branchVersions(page, fixture, space, taskId);
  // 新增、修改、删除各 1 条，分属 2 个实体
  await createRecord(page, '资产', { 名称: '笔记本' }, { 分类: '办公' });
  await editRecord(page, '资产分类', ['name', '办公'], { 分类名: ['办公', '办公设备'] });
  await deleteRecord(page, '资产分类', ['name', '旧分类']);
  await expect(badge(page)).toHaveText('3');
  const start = await round(page);
  const uploadsBefore = sent.length;

  await pushButton(page).click();
  await expect(sheet(page)).toBeVisible();
  await expect(sheet(page)).toContainText('推送到分支「调整报价」');
  await expect(sheet(page)).toContainText('推送后工作台有查看权的成员都能看到这个版本；主干不变');
  const listed = sheet(page).getByTestId('push-confirm-row');
  await expect(listed).toHaveCount(3);
  expect(
    (
      await listed.evaluateAll(nodes =>
        nodes.map(node => [(node as HTMLElement).dataset['entity'], (node as HTMLElement).dataset['operation']])
      )
    ).sort()
  ).toEqual([
    ['Asset', 'insert'],
    ['AssetCategory', 'delete'],
    ['AssetCategory', 'update']
  ]);
  // 展开修改的那一条：字段标签与改前 → 改后
  const updated = sheet(page).locator('[data-testid="push-confirm-row"][data-operation="update"]');
  await updated.locator('summary').click();
  await expect(updated).toContainText('名称：办公 → 办公设备');
  await expect(updated).not.toContainText('updatedAt');
  await expect(sheet(page).getByTestId('push-confirm-message')).toHaveValue('资产：新增 1；分类：修改 1、删除 1');
  // 取消：不产生版本、不发请求，↑3 与轮次号不变
  await sheet(page).getByTestId('push-confirm-cancel').click();
  await expect(sheet(page)).toHaveCount(0);
  await expect(badge(page)).toHaveText('3');
  expect(await round(page)).toBe(start);
  expect(sent.length).toBe(uploadsBefore);

  // 确认：说明改成「调整报价」
  const head = await pushBranch(page, '调整报价');
  const result = page.getByTestId('sync-result');
  // 下一步指向主动作（ADMIN-US-262）：需要审核时是送审
  await expect(result).toHaveText(/已推送 3 项到分支「调整报价」，主干未变。下一步：送审/);
  await expect(badge(page)).toHaveCount(0);
  expect(await round(page)).toBe(start + 1);
  const after = await branchVersions(page, fixture, space, taskId);
  expect(after.head).toBe(head);
  expect(after.mainHead).toBe(before.mainHead);
  expect(after.versions.slice(before.versions.length)).toEqual([
    { id: head, authorId: fixture.accounts.editor.id, message: '调整报价' }
  ]);
});

test('推送已确认、上传未完成时再保存 1 条：这次只推确认条里的 3 项，完成后 ↑1；再推一次只列这 1 条（ADMIN-US-229 AC#3）', async ({
  page
}) => {
  const { fixture, space, taskId } = await editorOnBranch(page, '推送期间保存');
  const before = await branchVersions(page, fixture, space, taskId);
  await createRecord(page, '资产分类', { 分类名: '甲' });
  await createRecord(page, '资产分类', { 分类名: '乙' });
  await createRecord(page, '资产分类', { 分类名: '丙' });
  await expect(badge(page)).toHaveText('3');
  // 把上传拖住，直到本页又保存了 1 条
  let release: () => void = () => undefined;
  const released = new Promise<void>(resolve => (release = resolve));
  await page.route('**/collaboration-api/workspaces/*/*/commands', async route => {
    const body = route.request().postDataJSON() as { type?: string } | null;
    if (body?.type === 'upload') await released;
    await route.continue();
  });
  const start = await round(page);
  await pushButton(page).click();
  await sheet(page).getByTestId('push-confirm-submit').click();
  // 进行中：同步按钮带 aria-busy 并停用
  await expect(syncAction(page)).toHaveAttribute('aria-busy', 'true');
  await expect(syncAction(page)).toHaveAttribute('aria-disabled', 'true');
  await createRecord(page, '资产分类', { 分类名: '推送期间新存的' });
  release();
  await expect(syncGroup(page)).toHaveAttribute('data-sync-round', String(start + 1));
  await expect(page.getByTestId('sync-result')).toHaveAttribute('data-kind', 'success');
  await page.unroute('**/collaboration-api/workspaces/*/*/commands');
  await expect(badge(page)).toHaveText('1');
  // 第二次：确认条只列这 1 条，确认后生成新的版本
  await pushButton(page).click();
  await expect(sheet(page).getByTestId('push-confirm-row')).toHaveCount(1);
  await sheet(page).getByTestId('push-confirm-submit').click();
  await expect(syncGroup(page)).toHaveAttribute('data-sync-round', String(start + 2));
  const after = await branchVersions(page, fixture, space, taskId);
  expect(after.versions.length - before.versions.length).toBe(2);
});

test('上传的回应丢失：修改不丢、↑N 不变、提示结果未确认；刷新之后推送不停用（D-29），在需要处理的条目上点「重试」按原幂等键确认，云端只多 1 个版本（ADMIN-US-229 AC#6，ADMIN-US-232 改为在条目上重试）', async ({
  page
}) => {
  const sent = uploads(page);
  const { fixture, space, taskId } = await editorOnBranch(page, '回应丢失');
  const before = await branchVersions(page, fixture, space, taskId);
  await createRecord(page, '资产分类', { 分类名: '回应丢失的分类' });
  await expect(badge(page)).toHaveText('1');
  // 请求送到了服务端，回应在路上丢了：转发后把回应换成断网
  await page.route(
    '**/collaboration-api/workspaces/*/*/commands',
    async route => {
      await route.fetch();
      await route.abort('connectionreset');
    },
    { times: 4 }
  );
  const failed = await pushRound(page);
  await expect(failed).toHaveAttribute('data-kind', 'failure');
  await expect(failed).toContainText('推送结果未确认');
  await expect(failed).toContainText('在「我的修改」页的需要处理里确认结果或重试');
  await expect(badge(page)).toHaveText('1');
  await page.unroute('**/collaboration-api/workspaces/*/*/commands');
  const first = sent.at(-1)!;
  // 刷新之后结果不确定的记录仍在，只作提示：推送不停用、不指向需要处理（D-29），条目在「我的修改」页
  await page.reload();
  await enterWorkbench(page);
  await openBranch(page, '回应丢失');
  await expect(badge(page)).toHaveText('1');
  await expect(pushButton(page)).not.toHaveAttribute('aria-disabled', 'true');
  await expect(syncGroup(page).getByTestId('sync-attention-link')).toHaveCount(0);
  await openView(page, '我的修改');
  const item = page.locator('[data-testid="attention-item"][data-kind="uncertain"]');
  await item.locator('[data-testid="attention-action"][data-action="retry"]').click();
  await expect(item).toHaveCount(0);
  await expect(badge(page)).toHaveCount(0);
  // 重试沿用同一个幂等键与同一个版本（回执已在时直接确认，不再发送）
  expect(
    new Set(sent.filter(item => item.commits.join() === first.commits.join()).map(item => item.operationId))
  ).toEqual(new Set([first.operationId]));
  const after = await branchVersions(page, fixture, space, taskId);
  expect(after.versions.length - before.versions.length).toBe(1);
  expect(after.head).toBe(first.commits.at(-1));
});

test('只用键盘：回车打开确认条，焦点在标题上；Esc 等同取消且焦点回到推送按钮；再打开，Tab 到「推送」回车确认（ADMIN-US-229 AC#10）', async ({
  page
}) => {
  const sent = uploads(page);
  await editorOnBranch(page, '键盘推送');
  await createRecord(page, '资产分类', { 分类名: '键盘' });
  await expect(badge(page)).toHaveText('1');
  const before = sent.length;
  await pushButton(page).focus();
  await page.keyboard.press('Enter');
  await expect(sheet(page)).toBeVisible();
  // 读屏读出它是对话框及标题：对话框以标题命名，焦点落在标题上
  await expect(page.getByRole('dialog', { name: '推送到分支「键盘推送」' })).toBeVisible();
  await expect(sheet(page).getByRole('heading', { name: '推送到分支「键盘推送」' })).toBeFocused();
  // 展开一条记录：Tab 到它的摘要，空格展开
  await page.keyboard.press('Tab');
  await expect(sheet(page).locator('summary').first()).toBeFocused();
  await page.keyboard.press('Space');
  await expect(sheet(page).locator('details').first()).toHaveAttribute('open', '');
  // 改说明后 Esc：等同取消，不发请求，焦点回到推送按钮
  await fillSettled(sheet(page).getByTestId('push-confirm-message'), '键盘改的说明');
  await page.keyboard.press('Escape');
  await expect(sheet(page)).toHaveCount(0);
  await expect(pushButton(page)).toBeFocused();
  expect(sent.length).toBe(before);
  // 再打开一次，Tab 到「推送」回车
  await page.keyboard.press('Enter');
  await expect(sheet(page)).toBeVisible();
  const submit = sheet(page).getByTestId('push-confirm-submit');
  for (let step = 0; step < 10 && !(await submit.evaluate(node => node === document.activeElement)); step++)
    await page.keyboard.press('Tab');
  await expect(submit).toBeFocused();
  const start = await round(page);
  await page.keyboard.press('Enter');
  await expect(syncGroup(page)).toHaveAttribute('data-sync-round', String(start + 1));
  await expect(page.getByTestId('sync-result')).toHaveAttribute('data-kind', 'success');
  await expect(pushButton(page)).toBeFocused();
});

test('推送不改主干：另一账号的 ↓N 不因此增加；我在第二台设备取回这条分支，得到同一个版本，标识、作者与说明一致（ADMIN-US-229 AC#2）', async ({
  page,
  browser,
  baseURL
}) => {
  const { fixture, space, taskId } = await editorOnBranch(page, '两台设备');
  const viewer = await accountContext(browser, baseURL, fixture.accounts.viewer);
  await enterWorkbench(viewer.page);
  await createRecord(page, '资产分类', { 分类名: '调整报价的' });
  await pushBranch(page, '调整报价');
  const pushed = await branchVersions(page, fixture, space, taskId);
  const last = pushed.versions.at(-1)!;
  expect(last).toMatchObject({ authorId: fixture.accounts.editor.id, message: '调整报价' });
  // 另一账号：主干没有变，↓N 不增加
  await expect(await checkUpdates(viewer.page)).toHaveAttribute('data-kind', 'success');
  await expect(syncGroup(viewer.page).getByTestId('sync-pullable-count')).toHaveCount(0);
  await viewer.context.close();
  // 第二台设备：取回这条分支，云端头就是这个版本
  const other = await anotherDevice(browser, page, baseURL);
  const device = await other.newPage();
  await device.goto('/');
  await enterWorkbench(device);
  await openBranch(device, '两台设备');
  await expectList(device, '资产分类', 'name', ['办公', '旧分类', '调整报价的']);
  const again = await branchVersions(device, fixture, space, taskId);
  expect(again.head).toBe(last.id);
  expect(again.versions.at(-1)).toEqual(last);
  await other.close();
});

test('仅在此设备的分支、本机还没检查到主干新版本时直接推送：不因本机落后被拒，分支在云端登记、起点是建分支时的主干版本，芯片为「已推送 · 落后 2」；检查之后同步按钮为「拉取 ↓2」；回应丢失后再推送，云端仍只有这一条分支、1 个版本（ADMIN-US-229 AC#4）', async ({
  page,
  browser,
  baseURL
}) => {
  const fixture = await roleFixture(page.request, 0, 'none');
  const space = fixture.workbench;
  const realtime = await holdRealtime(page);
  await login(page, fixture.accounts.editor);
  await enterWorkbench(page);
  const startedAt = (await state(page, fixture, space)).head;
  await createTask(page, '落后时推送');
  await createRecord(page, '资产分类', { 分类名: '落后时的修改' });
  // 本机还没检查到：实时通知压住，合并者在另一处合并 2 个主干版本
  realtime.mute({ pinWorkspaceRow: true });
  const merger = await accountContext(browser, baseURL, fixture.accounts.merger);
  for (const name of ['主干一', '主干二'])
    await mergedElsewhere(merger.page, fixture, fixture.accounts.merger.id, name, insertCategory(name));
  await merger.context.close();
  await expect(pushButton(page)).toHaveAttribute('data-action', 'push');
  // 第一次推送的回应丢失：请求送到了服务端，回应在路上断掉
  const sent = uploads(page);
  await page.route(
    '**/collaboration-api/workspaces/*/*/commands',
    async route => {
      await route.fetch();
      await route.abort('connectionreset');
    },
    { times: 4 }
  );
  await expect(await pushRound(page)).toHaveAttribute('data-kind', 'failure');
  await page.unroute('**/collaboration-api/workspaces/*/*/commands');
  await expect(await pushRound(page)).toHaveAttribute('data-kind', 'success');
  realtime.unmute();
  await expect(branchChip(page)).toHaveAttribute('data-branch-state', 'pushed');
  await expect(page.getByTestId('branch-chip-behind')).toContainText(t('落后 {v0}', { v0: 2 }), { timeout: 30_000 });
  const cloud = await state(page, fixture, space);
  const registered = cloud.tasks.filter(task => task.name === '落后时推送');
  expect(registered).toHaveLength(1);
  const [base] = await rows<{ base: string }>(
    page,
    fixture,
    `admin_tasks?${scope(space)}&id=eq.${registered[0]!.id}&select=base`
  );
  expect(base?.base).toBe(startedAt);
  const versions = await branchVersions(page, fixture, space, registered[0]!.id);
  expect(versions.versions).toHaveLength(1);
  expect(new Set(sent.map(item => item.operationId)).size).toBe(1);
  await expect(await checkUpdates(page)).toHaveAttribute('data-kind', 'success');
  await expect(pushButton(page)).toHaveAttribute('data-action', 'pull');
  await expect(syncGroup(page).getByTestId('sync-pullable-count')).toHaveText('2');
});

test('推送时本机存版本失败（注入）：不存版本、不发上传，修改原样保留、↑N 不变，提示写明没有推送成功、修改都在、可以再推一次；再推一次照常成功（ADMIN-US-229 AC#6 本机写入失败）', async ({
  page
}) => {
  // 注入只在准备好分支之后生效一次：准备阶段的那次推送也走存版本这一步，不能把注入消耗掉
  await page.addInitScript(key => {
    Object.assign(globalThis, {
      __failPushCommit: false,
      [key]: {
        'push-commit': () => {
          const flags = globalThis as unknown as { __failPushCommit: boolean };
          if (!flags.__failPushCommit) return;
          flags.__failPushCommit = false;
          throw new DOMException('Quota exceeded', 'QuotaExceededError');
        }
      }
    });
  }, testPointsKey);
  const sent = uploads(page);
  const { fixture, space, taskId } = await editorOnBranch(page, '写入失败');
  await page.evaluate(() => Object.assign(globalThis, { __failPushCommit: true }));
  const before = await branchVersions(page, fixture, space, taskId);
  const uploadsBefore = sent.length;
  await createRecord(page, '资产分类', { 分类名: '写入失败时的' });
  await expect(badge(page)).toHaveText('1');
  const failed = await pushRound(page);
  await expect(failed).toHaveAttribute('data-kind', 'failure');
  await expect(failed).toHaveText(tPattern('推送没有完成：{v0}。修改仍保留在此设备，可以再推送一次', { v0: '.+' }));
  await expect(badge(page)).toHaveText('1');
  expect(sent.length).toBe(uploadsBefore);
  expect((await branchVersions(page, fixture, space, taskId)).versions).toEqual(before.versions);
  await expect(await pushRound(page)).toHaveAttribute('data-kind', 'success');
  await expect(badge(page)).toHaveCount(0);
  expect((await branchVersions(page, fixture, space, taskId)).versions).toHaveLength(before.versions.length + 1);
});

test('修改超过单个版本的上限（用例把上限调小，使修改需要分 3 批）：确认条写明将分 3 批推送；拆成 3 个版本后逐批上传；第二批断网时写明已推送 1 批、还剩 2 批，已上传的不重复上传、未上传的仍计入 ↑N；再推送从剩下的批次继续，云端多出 3 个版本、记录与确认条清单相同（ADMIN-US-229 AC#7）', async ({
  page
}) => {
  await page.addInitScript(key => {
    // 每个版本最多 2 项；请求上限调到只装得下一个这样的版本，一批就是一个版本
    Object.assign(globalThis, { [key]: { 'push-max-changes': 2, 'push-max-bytes': 4096 + 1800 } });
  }, testPointsKey);
  const sent = uploads(page);
  const { fixture, space, taskId } = await editorOnBranch(page, '分批');
  const before = await branchVersions(page, fixture, space, taskId);
  for (const name of ['批一', '批二', '批三', '批四', '批五']) await createRecord(page, '资产分类', { 分类名: name });
  await expect(badge(page)).toHaveText('5');
  await pushButton(page).click();
  await expect(sheet(page)).toBeVisible();
  await expect(sheet(page).getByTestId('push-confirm-batches')).toHaveAttribute('data-batches', '3');
  // 第二批的上传断网：第一批照常上传
  let uploadsSeen = 0;
  await page.route('**/collaboration-api/workspaces/*/*/commands', async route => {
    const body = route.request().postDataJSON() as { type?: string } | null;
    if (body?.type !== 'upload') return route.fallback();
    uploadsSeen += 1;
    if (uploadsSeen >= 2) return route.abort('internetdisconnected');
    return route.fallback();
  });
  const start = await round(page);
  await sheet(page).getByTestId('push-confirm-submit').click();
  await expect(syncGroup(page)).toHaveAttribute('data-sync-round', String(start + 1), { timeout: 60_000 });
  const result = page.getByTestId('sync-result');
  await expect(result).toHaveAttribute('data-kind', 'failure');
  await expect(result).toHaveText(
    tPattern(
      '推送没有完成：已推送 {v0} 批，还剩 {v1} 批（{v2}）。修改都在此设备，联网后再点推送从剩下的批次继续',
      { v2: '.+' },
      { v0: 1, v1: 2 }
    )
  );
  await page.unroute('**/collaboration-api/workspaces/*/*/commands');
  expect((await branchVersions(page, fixture, space, taskId)).versions).toHaveLength(before.versions.length + 1);
  await expect(badge(page)).not.toHaveCount(0);
  const firstBatch = sent[0]!.commits;
  await expect(await pushRound(page)).toHaveAttribute('data-kind', 'success');
  const after = await branchVersions(page, fixture, space, taskId);
  expect(after.versions).toHaveLength(before.versions.length + 3);
  // 已上传的批次不重复上传：之后的上传里没有第一批的版本
  expect(
    sent
      .slice(1)
      .flatMap(item => item.commits)
      .filter(id => firstBatch.includes(id))
  ).toEqual([]);
  await expect(badge(page)).toHaveCount(0);
  await expectList(page, '资产分类', 'name', ['办公', '旧分类', '批一', '批二', '批三', '批四', '批五']);
});
