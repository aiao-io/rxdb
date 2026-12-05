import {
  expect,
  test,
  type APIRequestContext,
  type Browser,
  type BrowserContext,
  type Page,
  type Route
} from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { roleFixture, type RoleFixture } from '../fixtures.js';
import {
  accountContext,
  act,
  bilingual,
  branchChip,
  branchMenuNames,
  closeBranchMenu,
  createRecord,
  createTask,
  editor,
  enterWorkbench,
  exchangeCommit,
  expectForbidden,
  expectList,
  expectUnpushed,
  firstOpenOnNewDevice,
  freshOtp,
  insertCategory,
  login,
  logout,
  mergedElsewhere,
  openBranch,
  openBranchMenu,
  openView,
  pushBranch,
  pushedElsewhere,
  rows,
  scope,
  state,
  syncAction,
  syncGroup,
  t,
  type Account
} from '../support/index.js';

/**
 * 离线开工（ADMIN-US-252）的三端用例：三个 Playwright 项目跑同一份文件（AC#10），中文与英文各一遍。
 *
 * 离线一律是先联网进入工作台、停在「我的修改」页等工作台标明可离线使用（`.collaboration[data-offline-ready="true"]`），再断网、
 * 关掉全部标签页后重开实体页（离线冷启动）。断网用浏览器上下文的离线开关；「浏览器报告在线、云端请求不通」用同一上下文的网络拦截
 * （AC#9）。联网提示是同步组下方的 `sync-reconnect`，不是一轮推拉：不改 `data-sync-round`。
 */

const workbench = (page: Page) => page.locator('.collaboration');
const syncStatus = (page: Page) => page.getByTestId('sync-status');
const reconnectNotice = (page: Page) => page.getByTestId('sync-reconnect');
const pushableCount = (page: Page) => syncGroup(page).getByTestId('sync-pushable-count');
const pullableCount = (page: Page) => syncGroup(page).getByTestId('sync-pullable-count');
const branchMenu = (page: Page) => page.getByTestId('branch-menu');
/** 芯片下拉里名为 `name` 的那条分支（一行是「名称 · 状态 · …」）。 */
const menuItem = (page: Page, name: string) =>
  branchMenu(page)
    .getByTestId('branch-menu-item')
    .filter({ hasText: new RegExp(`^${name} · `) });
/** 芯片与下拉第一行的文字（与 branch-chip.ts 同样拼法）：分支名是用户内容，不经翻译。 */
const branchText = (name: string, ...parts: string[]) => [t('分支：{v0}', { v0: name }), ...parts].join(' · ');
/** 系统给第一次保存起的分支名：「<邮箱 @ 之前>的修改」。 */
const autoName = (email: string) => t('{v0}的修改', { v0: email.split('@')[0]! });
/** 发往云端的请求：Supabase 的认证与读取（PostgREST），以及协作命令入口。 */
const cloudRequest = /\/auth\/v1\/|\/rest\/v1\/|\/collaboration-api\//;
const stackOf = (fixture: RoleFixture) => ({ supabaseUrl: fixture.supabaseUrl, supabaseKey: fixture.supabaseKey });

/** 离线冷启动之后的页面，与之后这个浏览器上下文发往云端的请求、发往命令入口的命令。 */
interface OfflinePage {
  page: Page;
  cloud: string[];
  commands: string[];
}

/** 某个元素经 `aria-describedby` 读出的原因。 */
async function describedReason(page: Page, target: ReturnType<Page['getByTestId']>) {
  const id = await target.getAttribute('aria-describedby');
  return id ? page.locator(`[id="${id}"]`).textContent() : null;
}

/** 停在「我的修改」页，等这一版应用预取完、工作台标明已可离线使用（离线冷启动要用到的页面代码都已缓存）。 */
async function readyForOffline(page: Page) {
  await openView(page, '我的修改');
  await expect(workbench(page)).toHaveAttribute('data-offline-ready', 'true', { timeout: 30_000 });
}

/** 联网登录、进入工作台并等它可离线使用。 */
async function onlineReady(page: Page, account: Account) {
  await login(page, account);
  await enterWorkbench(page);
  await readyForOffline(page);
}

/** 断网、关掉全部标签页后重开 `path`（离线冷启动），等分支芯片出现（位置已确定）。 */
async function reopenOffline(context: BrowserContext, path = '/entities/assets/AssetCategory'): Promise<OfflinePage> {
  await context.setOffline(true);
  const cloud: string[] = [];
  const commands: string[] = [];
  context.on('request', request => {
    if (cloudRequest.test(request.url())) cloud.push(`${request.method()} ${request.url()}`);
    if (request.method() === 'POST' && request.url().includes('/commands')) commands.push(request.url());
  });
  for (const open of context.pages()) await open.close();
  const page = await context.newPage();
  await page.goto(path);
  await expect(branchChip(page)).toBeVisible(firstOpenOnNewDevice);
  return { page, cloud, commands };
}

/** 离线冷启动停在「主干」，新建分支「盘点」并保存 `names` 这几条分类（都只在本机）。 */
async function offlineOnNewBranch(page: Page, names: readonly string[]): Promise<OfflinePage> {
  const offline = await reopenOffline(page.context());
  await expect(branchChip(offline.page)).toHaveAttribute('data-branch-state', 'trunk');
  await createTask(offline.page, '盘点');
  for (const name of names) await createRecord(offline.page, '资产分类', { 分类名: name });
  await expect(branchChip(offline.page)).toHaveText(
    branchText('盘点', t('仅在此设备'), t('未推送 {v0}', { v0: names.length }))
  );
  await expect(pushableCount(offline.page)).toHaveText(String(names.length));
  return offline;
}

/**
 * 管理员在自己的浏览器上下文里登录并进入工作台（每次换新的验证码）；用完由调用方关闭上下文。验证码经测试的请求上下文签出，
 * 不经编辑者那个可能已断网的浏览器上下文。
 */
async function adminSide(
  request: APIRequestContext,
  browser: Browser,
  baseURL: string | undefined,
  fixture: RoleFixture
) {
  const side = await accountContext(browser, baseURL, await freshOtp(request, fixture.accounts.admin));
  await enterWorkbench(side.page);
  return side;
}

/** 恢复联网，等状态标识写在线（以云端确认为准：会话层刷新成功、工作台页读到之后）。 */
async function goOnline(page: Page) {
  await page.context().setOffline(false);
  await expect(syncStatus(page)).toHaveText(t('在线'), { timeout: 30_000 });
}

/** 经芯片下拉切到「主干」。 */
async function switchToTrunk(page: Page) {
  await branchChip(page).click();
  await branchMenu(page).locator('[data-menu-key="trunk"]').click();
  await expect(branchChip(page)).toHaveAttribute('data-branch-state', 'trunk', firstOpenOnNewDevice);
}

/**
 * 点联网提示上的「推送」：打开推送确认条（提示不代替确认条），确认后等轮次号加一、结果为成功。
 * @returns 这一轮的结果提示
 */
async function pushFromNotice(page: Page) {
  const group = syncGroup(page);
  const round = Number(await group.getAttribute('data-sync-round'));
  await reconnectNotice(page).getByTestId('sync-reconnect-push').click();
  const sheet = page.getByTestId('push-confirm');
  await expect(sheet).toBeVisible();
  await sheet.getByTestId('push-confirm-submit').click();
  await expect(group).toHaveAttribute('data-sync-round', String(round + 1), { timeout: 30_000 });
  const result = page.getByTestId('sync-result');
  await expect(result).toHaveAttribute('data-kind', 'success');
  return result;
}

/** 此设备上这个账号的分支记录（有名称的分支：是否已登记、未上传的版本数）与全部待确认请求的键。 */
async function deviceRecords(page: Page, userId: string) {
  return page.evaluate(id => {
    const prefix = `admin-collaboration-branch-v1:${JSON.stringify([id]).slice(0, -1)},`;
    const keys = Object.keys(localStorage);
    const branches = keys
      .filter(key => key.startsWith(prefix))
      .map(key => JSON.parse(localStorage.getItem(key)!) as { name: string; registered: boolean; uploads: unknown[] })
      .filter(entry => entry.name)
      .map(entry => ({ registered: entry.registered, uploads: entry.uploads.length }));
    return { branches, pending: keys.filter(key => key.startsWith('admin-collaboration-pending-v2:')) };
  }, userId);
}

/** 云端名为 `name` 的分支（经只读投影，按页面里的会话读）：起点、所有者与分支头。 */
async function cloudBranches(page: Page, fixture: RoleFixture, name: string) {
  return rows<{ base: string; owner_id: string; head: string }>(
    page,
    stackOf(fixture),
    `admin_tasks?${scope(fixture.workbench)}&name=eq.${encodeURIComponent(name)}&select=base,owner_id,head`
  );
}

/** 管理员在自己的浏览器上下文里把编辑者的权限改成给定的几项（`member` 命令，带当前的成员代次）。 */
async function setEditorPermissions(
  request: APIRequestContext,
  browser: Browser,
  baseURL: string | undefined,
  fixture: RoleFixture,
  permissions: readonly string[]
) {
  const side = await adminSide(request, browser, baseURL, fixture);
  const userId = fixture.accounts.editor.id;
  const [membership] = await rows<{ generation: number }>(
    side.page,
    stackOf(fixture),
    `admin_members?${scope(fixture.workbench)}&user_id=eq.${userId}&select=generation`
  );
  await act(side.page, fixture.workbench, {
    type: 'member',
    userId,
    permissions,
    active: true,
    expectedGeneration: membership!.generation
  });
  await side.context.close();
}

/** 拦下这个浏览器上下文发往云端的全部请求（连着局域网却不通外网）；返回撤掉拦截的函数。 */
async function blockCloud(context: BrowserContext) {
  const matches = (url: URL) => cloudRequest.test(url.href);
  const handler = (route: Route) => route.abort('internetdisconnected');
  await context.route(matches, handler);
  return () => context.unroute(matches, handler);
}

/** 本机记下的身份（平台会话层的离线身份记录）改为已过期。 */
async function expireIdentity(page: Page) {
  await page.evaluate(() => {
    const key = Object.keys(localStorage).find(
      item => item.startsWith('admin-collaboration-session:') && item.endsWith(':identity')
    );
    if (!key) throw new Error('Missing offline identity record');
    const record = JSON.parse(localStorage.getItem(key)!) as { expiresAt: number };
    localStorage.setItem(key, JSON.stringify({ ...record, expiresAt: 1 }));
  });
}

test(
  '离线冷启动停在主干直接保存（AC#1）：芯片变为「分支：<邮箱 @ 之前>的修改 · 仅在此设备 · 未推送 1」，状态标识写离线、↑1；推送保留、可聚焦并读出离线原因，回车不存成版本、不排队，没有任何已推送或已同步的提示；全程不发云端请求；仍离线刷新后分支与修改都在',
  bilingual,
  async ({ page }) => {
    const fixture = await roleFixture(page.request);
    const account = fixture.accounts.editor;
    await onlineReady(page, account);
    const { page: offline, cloud } = await reopenOffline(page.context());
    await expect(branchChip(offline)).toHaveAttribute('data-branch-state', 'trunk');
    await createRecord(offline, '资产分类', { 分类名: '离线的第一条' });
    const chipText = branchText(autoName(account.email), t('仅在此设备'), t('未推送 {v0}', { v0: 1 }));
    await expect(branchChip(offline)).toHaveAttribute('data-branch-state', 'local');
    await expect(branchChip(offline)).toHaveText(chipText);
    await expect(syncStatus(offline)).toHaveText(t('离线'));
    await expect(pushableCount(offline)).toHaveText('1');
    // 推送保留、可聚焦并读出离线原因；回车不打开确认条、不计一轮
    const push = syncAction(offline);
    await expect(push).toHaveAttribute('data-action', 'push');
    await expect(push).toHaveAttribute('aria-disabled', 'true');
    await expect(push).toHaveAccessibleDescription(new RegExp(t('当前离线')));
    const round = await syncGroup(offline).getAttribute('data-sync-round');
    await push.focus();
    await expect(push).toBeFocused();
    await offline.keyboard.press('Enter');
    await expect(offline.getByTestId('push-confirm')).toHaveCount(0);
    await expect(syncGroup(offline)).toHaveAttribute('data-sync-round', round!);
    // 不存成版本、不排队：分支没登记、没有未上传的版本，也没有待确认的请求
    expect(await deviceRecords(offline, account.id)).toEqual({
      branches: [{ registered: false, uploads: 0 }],
      pending: []
    });
    await expect(branchChip(offline)).toHaveAttribute('data-branch-state', 'local');
    await expect(offline.getByTestId('sync-result')).toHaveCount(0);
    await expect(reconnectNotice(offline)).toHaveCount(0);
    expect(cloud).toEqual([]);
    await offline.reload();
    await expect(branchChip(offline)).toHaveText(chipText, firstOpenOnNewDevice);
    await expectList(offline, '资产分类', 'name', ['离线的第一条']);
    await expect(pushableCount(offline)).toHaveText('1');
    expect(cloud).toEqual([]);
    await offline.context().setOffline(false);
  }
);

test(
  '离线新建命名分支并在分支之间切换（AC#2）：新分支仅在此设备、数据是此设备上次拉取到的主干；在「盘点」、甲与主干之间切换，修改都在、项数不变；下拉写明当前离线、状态是上次联网时的值，甲仍是已推送；只在云端的丁保留、停用并写明需要联网；全程不发云端请求',
  bilingual,
  async ({ page, request, browser, baseURL }) => {
    test.slow();
    const fixture = await roleFixture(page.request, 0, 'none');
    const admin = await adminSide(request, browser, baseURL, fixture);
    await mergedElsewhere(admin.page, fixture, fixture.accounts.admin.id, '办公', insertCategory('办公'));
    await admin.context.close();
    const account = fixture.accounts.editor;
    await login(page, account);
    await enterWorkbench(page);
    // 甲：联网时推送过，之后又保存了 1 项
    await createTask(page, '甲');
    await createRecord(page, '资产分类', { 分类名: '甲一' });
    await pushBranch(page);
    await createRecord(page, '资产分类', { 分类名: '甲二' });
    await expectUnpushed(page, 1);
    // 丁：我名下、只在云端的分支（另一处推送），此设备没有取回；重读工作台页之后下拉里有它
    await pushedElsewhere(page, fixture, account.id, '丁', insertCategory('丁的分类'));
    await page.reload();
    await enterWorkbench(page);
    await expect.poll(() => branchMenuNames(page), { timeout: 30_000 }).toContain('丁');
    await switchToTrunk(page);
    await readyForOffline(page);
    const { page: offline, cloud } = await reopenOffline(page.context());
    await expect(branchChip(offline)).toHaveAttribute('data-branch-state', 'trunk');
    await branchChip(offline).click();
    await expect(branchMenu(offline).getByTestId('branch-menu-offline')).toHaveText(
      t('当前离线：各分支的状态是上次联网时的值')
    );
    await expect(menuItem(offline, '甲')).toHaveText(`甲 · ${t('已推送')} · ${t('未推送 {v0}', { v0: 1 })}`);
    await expect(menuItem(offline, '甲')).not.toHaveAttribute('aria-disabled', 'true');
    const ding = menuItem(offline, '丁');
    await expect(ding).toHaveText(`丁 · ${t('已推送')} · ${t('未取回')}`);
    await expect(ding).toHaveAttribute('aria-disabled', 'true');
    await expect(ding).toHaveAttribute('aria-description', t('需要联网才能取回这条分支'));
    // 停用的一项（`aria-disabled`）在 Playwright 看来不可用：强制点一下，证明点了不切换、仍停在主干
    await ding.click({ force: true });
    await expect(branchChip(offline)).toHaveAttribute('data-branch-state', 'trunk');
    await closeBranchMenu(offline);
    // 新建「盘点」：数据是此设备上次拉取到的主干
    await createTask(offline, '盘点');
    await expect(branchChip(offline)).toHaveText(branchText('盘点', t('仅在此设备')));
    await expectList(offline, '资产分类', 'name', ['办公']);
    await createRecord(offline, '资产分类', { 分类名: '盘点一' });
    await createRecord(offline, '资产分类', { 分类名: '盘点二' });
    await expect(pushableCount(offline)).toHaveText('2');
    // 在「盘点」、甲与主干之间切换
    await openBranch(offline, '甲');
    await expect(branchChip(offline)).toHaveAttribute('data-branch-state', 'pushed');
    await expectList(offline, '资产分类', 'name', ['办公', '甲一', '甲二']);
    await expectUnpushed(offline, 1);
    await openBranch(offline, '盘点');
    await expect(branchChip(offline)).toHaveAttribute('data-branch-state', 'local');
    await expectList(offline, '资产分类', 'name', ['办公', '盘点一', '盘点二']);
    await expectUnpushed(offline, 2);
    await switchToTrunk(offline);
    await expectList(offline, '资产分类', 'name', ['办公']);
    expect(cloud).toEqual([]);
    await offline.context().setOffline(false);
  }
);

test(
  '恢复联网之后（AC#3）：不自动上传、不自动拉取，云端没有这条分支、列表不变；状态标识变为在线，出现一次提示写明「盘点」有 2 项待推送，没有拉取入口；点提示上的推送打开确认条，确认后推送成功、芯片变为已推送、↑N 归零、提示结束；另一账号能看到这条分支，主干不变',
  bilingual,
  async ({ page, request, browser, baseURL }) => {
    test.slow();
    const fixture = await roleFixture(page.request);
    const admin = await adminSide(request, browser, baseURL, fixture);
    const mainBefore = (await state(admin.page, fixture, fixture.workbench)).head;
    await onlineReady(page, fixture.accounts.editor);
    const { page: offline, commands } = await offlineOnNewBranch(page, ['盘点一', '盘点二']);
    await goOnline(offline);
    const notice = reconnectNotice(offline);
    await expect(notice).toHaveCount(1, { timeout: 30_000 });
    await expect(notice).toHaveAttribute('data-pushable', '2');
    await expect(notice).toHaveAttribute('data-pullable', '0');
    await expect(notice).toContainText(t('已恢复联网，修改没有自动推送'));
    await expect(notice).toContainText(t('当前分支「{v0}」有 {v1} 项修改待推送', { v0: '盘点', v1: 2 }));
    await expect(notice.getByTestId('sync-reconnect-pull')).toHaveCount(0);
    // 等待、不做操作：不上传、不拉取、不计一轮
    const round = await syncGroup(offline).getAttribute('data-sync-round');
    await offline.waitForTimeout(2000);
    expect(commands).toEqual([]);
    await expect(syncGroup(offline)).toHaveAttribute('data-sync-round', round!);
    expect((await state(admin.page, fixture, fixture.workbench)).tasks.map(task => task.name)).not.toContain('盘点');
    await expectList(offline, '资产分类', 'name', ['盘点一', '盘点二']);
    await expect(notice).toHaveCount(1);
    await pushFromNotice(offline);
    await expect(branchChip(offline)).toHaveAttribute('data-branch-state', 'pushed');
    await expectUnpushed(offline, 0);
    await expect(pushableCount(offline)).toHaveCount(0);
    await expect(notice).toHaveCount(0);
    const after = await state(admin.page, fixture, fixture.workbench);
    expect(after.tasks.map(task => task.name)).toContain('盘点');
    expect(after.head).toBe(mainBefore);
    await admin.context.close();
  }
);

test(
  '离线期间主干前进 2 个版本、不拉取直接推送（AC#4）：提示同时写明 2 项待推送与主干有 2 个新版本，「拉取」排在「推送」之前、不替我选择；推送成功，分支的起点是离线时此设备上的主干版本，主干不变，↓2 待拉取',
  bilingual,
  async ({ page, request, browser, baseURL }) => {
    test.slow();
    const fixture = await roleFixture(page.request, 0, 'none');
    const admin = await adminSide(request, browser, baseURL, fixture);
    await onlineReady(page, fixture.accounts.editor);
    const offlineMain = (await state(admin.page, fixture, fixture.workbench)).head;
    const { page: offline, commands } = await offlineOnNewBranch(page, ['盘点一', '盘点二']);
    for (const name of ['主干甲', '主干乙'])
      await mergedElsewhere(admin.page, fixture, fixture.accounts.admin.id, name, insertCategory(name));
    const mainAfter = (await state(admin.page, fixture, fixture.workbench)).head;
    expect(mainAfter).not.toBe(offlineMain);
    await goOnline(offline);
    const notice = reconnectNotice(offline);
    await expect(notice).toHaveAttribute('data-pullable', '2', { timeout: 30_000 });
    await expect(notice).toHaveAttribute('data-pushable', '2');
    await expect(notice).toContainText(t('当前分支「{v0}」有 {v1} 项修改待推送', { v0: '盘点', v1: 2 }));
    await expect(notice).toContainText(t('主干有 {v0} 个新版本待拉取', { v0: 2 }));
    const actions = await notice
      .locator('[data-testid^="sync-reconnect-pu"]')
      .evaluateAll(nodes => nodes.map(node => (node as HTMLElement).dataset['testid']));
    expect(actions).toEqual(['sync-reconnect-pull', 'sync-reconnect-push']);
    expect(commands).toEqual([]);
    await expectList(offline, '资产分类', 'name', ['盘点一', '盘点二']);
    await pushFromNotice(offline);
    await expect(branchChip(offline)).toHaveAttribute('data-branch-state', 'pushed');
    await expectUnpushed(offline, 0);
    const [registered] = await cloudBranches(admin.page, fixture, '盘点');
    expect(registered?.base).toBe(offlineMain);
    expect(registered?.owner_id).toBe(fixture.accounts.editor.id);
    expect((await state(admin.page, fixture, fixture.workbench)).head).toBe(mainAfter);
    await expect(pullableCount(offline)).toHaveText('2');
    await expect(syncAction(offline)).toHaveAttribute('data-action', 'pull');
    await admin.context.close();
  }
);

test(
  '此设备从未进入过的工作台（AC#5，D-25 之后没有空间切换器）：离线打开写明首次进入需要联网，不空白、不显示数据；恢复联网后同一地址进入并开始载入',
  bilingual,
  async ({ page, browser, baseURL }) => {
    const fixture = await roleFixture(page.request);
    // 干净的浏览器上下文：登录但不进入工作台（停在本机数据），等离线外壳缓存好外壳文档。落在本机数据的分类页而不是首页：
    // 首页与备份页不由外壳抢先连库（opensLocalLibraryOnEntry），不连库就不准备离线外壳
    const context = await browser.newContext({ baseURL });
    const fresh = await context.newPage();
    await login(fresh, fixture.accounts.editor, '/local/entities/assets/AssetCategory');
    await expect(fresh.getByTestId('local-data-banner')).toBeVisible();
    await expect
      .poll(() =>
        fresh.evaluate(async () => {
          const name = (await caches.keys()).filter(key => key.startsWith('admin-collaboration-shell-v4:')).at(-1);
          if (!name) return false;
          return !!(await (await caches.open(name)).match(new URL('/', location.origin).href));
        })
      )
      .toBe(true);
    await context.setOffline(true);
    await fresh.goto('/');
    const unavailable = fresh.getByTestId('space-unavailable');
    await expect(unavailable).toHaveAttribute('data-reason', 'offline-first-entry');
    await expect(unavailable).toContainText(t('首次进入需要联网'));
    await expect(editor(fresh)).toHaveCount(0);
    await expect(syncGroup(fresh)).toHaveCount(0);
    await context.setOffline(false);
    await fresh.goto('/');
    await enterWorkbench(fresh);
    await expect(branchChip(fresh)).toHaveAttribute('data-branch-state', 'trunk');
    await context.close();
  }
);

test(
  '离线期间失去编辑权（AC#6）：联网后推送入口停用并读出没有编辑权，2 条修改仍在本机、仍计入 ↑N，不出联网提示；绕过界面直接登记分支并上传被服务端拒绝，云端没有新分支与新版本',
  bilingual,
  async ({ page, request, browser, baseURL }) => {
    test.slow();
    const fixture = await roleFixture(page.request);
    await onlineReady(page, fixture.accounts.editor);
    const { page: offline } = await offlineOnNewBranch(page, ['降权前一', '降权前二']);
    await setEditorPermissions(request, browser, baseURL, fixture, fixture.permissions.viewer);
    await goOnline(offline);
    await expect
      .poll(() => describedReason(offline, syncAction(offline)), { timeout: 30_000 })
      .toContain(t('你在工作台是{v0}，没有编辑权', { v0: t('只读成员') }));
    await expect(syncAction(offline)).toHaveAttribute('aria-disabled', 'true');
    await expect(pushableCount(offline)).toHaveText('2');
    await expectList(offline, '资产分类', 'name', ['降权前一', '降权前二']);
    await expect(branchChip(offline)).toHaveAttribute('data-branch-state', 'local');
    await expect(reconnectNotice(offline)).toHaveCount(0);
    const { head } = await state(offline, fixture, fixture.workbench);
    await expectForbidden(offline, stackOf(fixture), fixture.workbench, {
      type: 'upload',
      register: { name: '盘点', base: head },
      taskId: randomUUID(),
      expectedHead: head,
      commits: [exchangeCommit(randomUUID(), head, fixture.accounts.editor.id, '盘点', insertCategory('越权'))]
    });
    expect(await cloudBranches(offline, fixture, '盘点')).toEqual([]);
  }
);

test(
  '离线新建、从未联网的分支三种情形下都还在（AC#7）：关掉浏览器后离线重开直接回到「盘点」；本机身份过期后离线重开只有登录入口、不显示内容，联网登录后「盘点」与修改都在；离线时主动退出（选「仍然退出」），联网登录后「盘点」与修改都在；都仍是仅在此设备、没有被自动推送',
  bilingual,
  async ({ page }) => {
    test.slow();
    const fixture = await roleFixture(page.request);
    const account = fixture.accounts.editor;
    await onlineReady(page, account);
    const first = await offlineOnNewBranch(page, ['盘点一', '盘点二']);
    const kept = branchText('盘点', t('仅在此设备'), t('未推送 {v0}', { v0: 2 }));
    // 第一种：关掉浏览器后离线重开
    const { page: reopened, cloud } = await reopenOffline(first.page.context());
    await expect(branchChip(reopened)).toHaveText(kept);
    await expectList(reopened, '资产分类', 'name', ['盘点一', '盘点二']);
    expect([...first.cloud, ...cloud]).toEqual([]);
    // 第二种：本机记下的身份过期后离线重开：全站登录门禁带到登录页，不显示工作台内容
    await expireIdentity(reopened);
    await reopened.reload();
    await expect(reopened).toHaveURL(/\/login\?redirect=/);
    await expect(reopened.getByRole('button', { name: t('登录'), exact: true })).toBeVisible();
    await expect(reopened.getByText('盘点一', { exact: true })).toHaveCount(0);
    await expect(editor(reopened)).toHaveCount(0);
    await expect(branchChip(reopened)).toHaveCount(0);
    // 联网后登录页以本机会话确认同一账号，回到原来的地址（ADMIN-US-237）
    await reopened.context().setOffline(false);
    await reopened.reload();
    await expect(reopened).toHaveURL(/\/entities\/[^/]+\/[^/?#]+/, firstOpenOnNewDevice);
    await expect(branchChip(reopened)).toHaveText(kept, firstOpenOnNewDevice);
    await expectList(reopened, '资产分类', 'name', ['盘点一', '盘点二']);
    // 第三种：离线时主动退出账号（退出确认里选「仍然退出」），联网后重新登录
    await reopened.context().setOffline(true);
    await expect(syncStatus(reopened)).toHaveText(t('离线'));
    await logout(reopened);
    await reopened.context().setOffline(false);
    await login(reopened, await freshOtp(reopened.request, account));
    await enterWorkbench(reopened);
    await expect.poll(() => branchMenuNames(reopened), { timeout: 30_000 }).toContain('盘点');
    await openBranch(reopened, '盘点');
    await expect(branchChip(reopened)).toHaveText(kept);
    await expectList(reopened, '资产分类', 'name', ['盘点一', '盘点二']);
    expect(await cloudBranches(reopened, fixture, '盘点')).toEqual([]);
  }
);

test(
  '离线期间主干前进 2 个版本、先拉取再推送（AC#8，自动带入没有交付，按技术笔记改写的预期）：点提示上的拉取，分支菜单里的落后说明写明落后 2，修改原样留在「盘点」上、项数不变；再推送后芯片显示「已推送 · 落后 2」',
  bilingual,
  async ({ page, request, browser, baseURL }) => {
    test.slow();
    const fixture = await roleFixture(page.request, 0, 'none');
    const admin = await adminSide(request, browser, baseURL, fixture);
    await onlineReady(page, fixture.accounts.editor);
    const { page: offline } = await offlineOnNewBranch(page, ['盘点一', '盘点二']);
    for (const name of ['主干甲', '主干乙'])
      await mergedElsewhere(admin.page, fixture, fixture.accounts.admin.id, name, insertCategory(name));
    await admin.context.close();
    await goOnline(offline);
    const notice = reconnectNotice(offline);
    await expect(notice).toHaveAttribute('data-pullable', '2', { timeout: 30_000 });
    const group = syncGroup(offline);
    const round = Number(await group.getAttribute('data-sync-round'));
    await notice.getByTestId('sync-reconnect-pull').click();
    await expect(group).toHaveAttribute('data-sync-round', String(round + 1), { timeout: 30_000 });
    await expect(offline.getByTestId('sync-result')).toHaveAttribute('data-kind', 'success');
    // 落后说明在分支菜单里（D-28），紧挨着「主干」一项
    await expect((await openBranchMenu(offline)).getByTestId('branch-behind')).toHaveAttribute('data-behind', '2');
    await closeBranchMenu(offline);
    await expect(branchChip(offline)).toHaveAttribute('data-branch-state', 'local');
    await expect(offline.getByTestId('branch-chip-behind')).toContainText(t('落后 {v0}', { v0: 2 }));
    await expectList(offline, '资产分类', 'name', ['盘点一', '盘点二']);
    await expectUnpushed(offline, 2);
    await pushBranch(offline);
    await expect(branchChip(offline)).toHaveText(branchText('盘点', t('已推送'), t('落后 {v0}', { v0: 2 })));
  }
);

test(
  '网络抖动（AC#9 前一种）：联网后又断开再联网、第一次的提示没有关闭，只有一条提示、写明的项数是最新的；断网期间不显示；关闭之后不再出现，下一次由离线转为在线才再出',
  bilingual,
  async ({ page }) => {
    test.slow();
    const fixture = await roleFixture(page.request);
    await onlineReady(page, fixture.accounts.editor);
    const { page: offline } = await offlineOnNewBranch(page, ['盘点一', '盘点二']);
    await goOnline(offline);
    const notice = reconnectNotice(offline);
    await expect(notice).toHaveAttribute('data-pushable', '2', { timeout: 30_000 });
    await offline.context().setOffline(true);
    await expect(syncStatus(offline)).toHaveText(t('离线'));
    await expect(notice).toHaveCount(0);
    await createRecord(offline, '资产分类', { 分类名: '盘点三' });
    await goOnline(offline);
    await expect(notice).toHaveAttribute('data-pushable', '3', { timeout: 30_000 });
    await expect(notice).toHaveCount(1);
    await expect(notice).toContainText(t('当前分支「{v0}」有 {v1} 项修改待推送', { v0: '盘点', v1: 3 }));
    await notice.getByTestId('sync-reconnect-dismiss').click();
    await expect(notice).toHaveCount(0);
    await offline.waitForTimeout(1000);
    await expect(notice).toHaveCount(0);
    await offline.context().setOffline(true);
    await expect(syncStatus(offline)).toHaveText(t('离线'));
    await goOnline(offline);
    await expect(notice).toHaveAttribute('data-pushable', '3', { timeout: 30_000 });
  }
);

test(
  '浏览器报告在线、云端请求不通（AC#9 后一种）：状态标识仍写离线，不出联网提示，推送按离线停用并读出原因；撤掉拦截后才变为在线并出现提示',
  bilingual,
  async ({ page }) => {
    test.slow();
    const fixture = await roleFixture(page.request);
    await onlineReady(page, fixture.accounts.editor);
    const { page: offline } = await offlineOnNewBranch(page, ['盘点一', '盘点二']);
    const unblock = await blockCloud(offline.context());
    await offline.context().setOffline(false);
    expect(await offline.evaluate(() => navigator.onLine)).toBe(true);
    await offline.waitForTimeout(3000);
    await expect(syncStatus(offline)).toHaveText(t('离线'));
    await expect(reconnectNotice(offline)).toHaveCount(0);
    const push = syncAction(offline);
    await push.focus();
    await expect(push).toBeFocused();
    await expect(push).toHaveAttribute('aria-disabled', 'true');
    await expect(push).toHaveAccessibleDescription(new RegExp(t('当前离线')));
    await unblock();
    await expect(syncStatus(offline)).toHaveText(t('在线'), { timeout: 30_000 });
    await expect(reconnectNotice(offline)).toHaveAttribute('data-pushable', '2', { timeout: 30_000 });
  }
);
