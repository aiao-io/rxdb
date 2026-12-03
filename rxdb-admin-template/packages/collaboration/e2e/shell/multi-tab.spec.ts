import { expect, test, type Browser, type Locator, type Page } from '@playwright/test';
import { testPointsKey } from '../../src/client/test-points.js';
import { roleFixture, type Protection, type RoleFixture } from '../fixtures.js';
import {
  branchChip,
  checkUpdates,
  commitOf,
  countCommands,
  createRecord,
  createTask,
  editor,
  enterWorkbench,
  entityTab,
  expectList,
  expectUnpushed,
  fillField,
  listRecords,
  login,
  mergeToMain,
  openBranch,
  pushBranch,
  pushRound,
  state,
  syncAction,
  syncGroup
} from '../support/index.js';

/**
 * 本机一致性保护（ADMIN-US-250）的双标签页用例：同一账号在同一浏览器里开两个标签页，三个 Playwright 项目跑同一份文件（AC#15）。
 */

const gate = (page: Page) => page.getByTestId('space-gate');
const notice = (page: Page) => page.getByTestId('space-notice');

/** 两个标签页停在同一个空间的同一条分支「调价」上（上面有一条未推送的修改）；另有一条分支「补货」。`protection` 是工作台的初始主干保护。 */
async function twoTabs(page: Page, protection: Protection = 'review') {
  const fixture = await roleFixture(page.request, 0, protection);
  await login(page, fixture.accounts.editor);
  await enterWorkbench(page);
  await createTask(page, '补货');
  await createTask(page, '调价');
  await createRecord(page, '资产分类', { 分类名: '调价上的修改' });
  const other = await page.context().newPage();
  await other.goto(page.url());
  await expect(branchChip(other)).toContainText('分支：调价', { timeout: 20_000 });
  return { other, fixture };
}

/** 另一账号（无需审核的合并者）向主干合并 1 个版本：在自己的浏览器上下文里保存、推送并一键合并到主干。 */
async function mainVersion(browser: Browser, baseURL: string | undefined, fixture: RoleFixture, name: string) {
  const context = await browser.newContext({ baseURL });
  const merger = await context.newPage();
  await login(merger, fixture.accounts.merger);
  await enterWorkbench(merger);
  await createRecord(merger, '资产分类', { 分类名: name });
  await pushBranch(merger);
  await mergeToMain(merger);
  await context.close();
}

/**
 * 在页面加载之前挂上 `pull-landing` 注入点：拉取切到主干镜像之后停住，页面上记一个标记供用例等待；`release` 为 true 时
 * 用例可以经 `globalThis.__releasePullLanding()` 放行，否则一直停着（模拟落地途中被关掉）。
 */
async function holdPullLanding(page: Page, release: boolean) {
  await page.addInitScript(
    ({ key, release }) => {
      Object.assign(globalThis, {
        [key]: {
          'pull-landing': () =>
            new Promise<void>(resolve => {
              document.documentElement.dataset['testPoint'] = 'pull-landing';
              if (release) Object.assign(globalThis, { __releasePullLanding: resolve });
            })
        }
      });
    },
    { key: testPointsKey, release }
  );
}

/** 点同步按钮的「拉取」（同步按钮还不是拉取时先检查更新），等内核停在注入点上。 */
async function startPull(page: Page) {
  const action = syncAction(page);
  if ((await action.getAttribute('data-action')) !== 'pull') await checkUpdates(page);
  await expect(action).toHaveAttribute('data-action', 'pull');
  await action.click();
  await expect(page.locator('html')).toHaveAttribute('data-test-point', 'pull-landing');
}

/** 被遮罩挡住：点不到（遮罩之外的内容 inert，点击超时）。 */
async function blocked(target: Locator) {
  await expect(target.click({ timeout: 1000 })).rejects.toThrow();
}

test('甲切到另一条分支、乙没有未保存的输入：乙不刷新即跟随到「补货」，常驻提示写明另一个标签页已切换，点「知道了」消失（AC#1）', async ({
  page
}) => {
  const { other } = await twoTabs(page);
  await openBranch(page, '补货');
  await expect(branchChip(other)).toContainText('分支：补货', { timeout: 20_000 });
  await expect(notice(other)).toHaveAttribute('data-kind', 'followed');
  await expect(notice(other)).toContainText('另一个标签页已切换到分支：补货');
  await expectList(other, '资产分类', 'name', []);
  await notice(other).getByTestId('space-notice-dismiss').click();
  await expect(notice(other)).toHaveCount(0);
  await expect(gate(other)).toHaveCount(0);
});

test('乙的表单里有未保存的输入：甲切走时乙不跟随，遮罩写明表单在哪条分支上打开；选「切回」后乙回到原分支、输入还在，甲随之跟随（AC#2）', async ({
  page
}) => {
  const { other } = await twoTabs(page);
  await entityTab(other, '资产分类');
  await editor(other).getByRole('button', { name: '+ 新增', exact: true }).click();
  await fillField(other, '分类名', '还没保存');
  await openBranch(page, '补货');
  await expect(gate(other)).toHaveAttribute('data-reason', 'moved', { timeout: 20_000 });
  await expect(gate(other)).toContainText('这张表单是在「调价」上打开的，另一个标签页已切到「补货」');
  await expect(other.getByRole('group', { name: '分类名' }).locator('input')).toHaveValue('还没保存');
  await gate(other).locator('[data-action="switch-back"]').click();
  await expect(gate(other)).toHaveCount(0);
  await expect(branchChip(other)).toContainText('分支：调价');
  await expect(other.getByRole('group', { name: '分类名' }).locator('input')).toHaveValue('还没保存');
  await expect(branchChip(page)).toContainText('分支：调价', { timeout: 20_000 });
});

test('乙的表单里有未保存的输入，选「放弃输入并跟随」：二次确认后表单关闭，乙显示「补货」的数据，没有任何内容被保存（AC#2）', async ({
  page
}) => {
  const { other } = await twoTabs(page);
  await entityTab(other, '资产分类');
  await editor(other).getByRole('button', { name: '+ 新增', exact: true }).click();
  await fillField(other, '分类名', '不要保存');
  await openBranch(page, '补货');
  await expect(gate(other)).toHaveAttribute('data-reason', 'moved', { timeout: 20_000 });
  // 遮罩期间保存按钮点不到
  await blocked(other.getByRole('button', { name: '保存', exact: true }));
  // 二次确认在遮罩里：「返回」回到两个出路，确认之后才放弃
  await gate(other).locator('[data-action="discard-follow"]').click();
  await expect(gate(other)).toContainText('放弃这张表单里未保存的输入，跟随到「补货」？放弃的输入不能恢复');
  await gate(other).locator('[data-action="discard-cancel"]').click();
  await expect(gate(other).locator('[data-action="switch-back"]')).toBeVisible();
  await gate(other).locator('[data-action="discard-follow"]').click();
  await gate(other).locator('[data-action="discard-confirm"]').click();
  await expect(gate(other)).toHaveCount(0);
  await expect(other.getByRole('tab', { name: '基本信息', exact: true })).toHaveCount(0);
  await expect(branchChip(other)).toContainText('分支：补货', { timeout: 20_000 });
  await expectList(other, '资产分类', 'name', []);
  await openBranch(page, '调价');
  await expectList(page, '资产分类', 'name', ['调价上的修改']);
});

test('甲拉取落地期间（注入延长）：两页都起遮罩写明正在拉取、由谁发起，乙的同步与分支控件点不到、没有命令发出；结束后两页遮罩自动消失、计数与列表一致，乙随后保存的记录落在芯片标明的分支上（AC#3）', async ({
  page,
  browser,
  baseURL
}) => {
  await holdPullLanding(page, true);
  const { other, fixture } = await twoTabs(page, 'none');
  await mainVersion(browser, baseURL, fixture, '主干的新分类');
  const commands = countCommands(page.context());
  await startPull(page);
  await expect(gate(page)).toHaveAttribute('data-reason', 'busy');
  await expect(gate(other)).toHaveAttribute('data-reason', 'busy', { timeout: 10_000 });
  await expect(gate(other)).toContainText('另一个标签页正在拉取');
  await expect(gate(other).getByTestId('space-gate-elapsed')).toBeVisible();
  const before = commands();
  await blocked(syncAction(other));
  await blocked(branchChip(other));
  expect(commands()).toBe(before);
  await page.evaluate(() => (globalThis as unknown as { __releasePullLanding: () => void }).__releasePullLanding());
  await expect(gate(page)).toHaveCount(0, { timeout: 30_000 });
  await expect(gate(other)).toHaveCount(0, { timeout: 30_000 });
  await expect(syncGroup(other).getByTestId('sync-pullable-count')).toHaveCount(0);
  await expect(branchChip(other)).toHaveText(await branchChip(page).innerText());
  await entityTab(page, '资产分类');
  const names = ((await listRecords(page, ['name'])) ?? []).map(record => String(record['name']));
  await expectList(other, '资产分类', 'name', names);
  await createRecord(other, '资产分类', { 分类名: '落地之后乙保存的' });
  await expect(branchChip(other)).toContainText('分支：调价');
  await expectList(page, '资产分类', 'name', [...names, '落地之后乙保存的'].sort());
});

test('甲拉取落地途中被关掉（注入）：乙的遮罩自动解除，回到拉取前的分支而不是主干镜像，修改都在、↓N 写明尚未拉取的数量；再开一页同样先回到这条分支（AC#4、AC#6）', async ({
  page,
  browser,
  baseURL
}) => {
  await holdPullLanding(page, false);
  const { other, fixture } = await twoTabs(page, 'none');
  await mainVersion(browser, baseURL, fixture, '没拉下来的分类');
  await startPull(page);
  await expect(gate(other)).toHaveAttribute('data-reason', 'busy', { timeout: 10_000 });
  await page.close();
  await expect(gate(other)).toHaveCount(0, { timeout: 30_000 });
  await expect(branchChip(other)).toContainText('分支：调价', { timeout: 30_000 });
  await expectList(other, '资产分类', 'name', ['调价上的修改']);
  await expect(syncGroup(other).getByTestId('sync-pullable-count')).toHaveText('1', { timeout: 30_000 });
  const again = await other.context().newPage();
  await again.goto(other.url());
  await expect(branchChip(again)).toContainText('分支：调价', { timeout: 30_000 });
  await expectList(again, '资产分类', 'name', ['调价上的修改']);
});

test('甲推送期间（上传注入延长）不起遮罩：乙照常保存并计入 ↑N；乙的推送、拉取与切换写明「另一个标签页正在推送」、不发起；甲完成后两页 ↑N 都是 1、芯片一致，云端这条分支只多一个版本（AC#5）', async ({
  page
}) => {
  const { other, fixture } = await twoTabs(page);
  const before = await state(page, fixture, fixture.workbench);
  await createRecord(page, '资产分类', { 分类名: '调价上的第二条' });
  await expectUnpushed(page, 2);
  // 甲的上传命令停住，直到用例放行（只拦甲这一页的上传）；等它真的发出，甲的版本已存成、推送正在进行
  let release: () => void = () => undefined;
  let uploading: () => void = () => undefined;
  const held = new Promise<void>(resolve => (release = resolve));
  const uploaded = new Promise<void>(resolve => (uploading = resolve));
  await page.route('**/collaboration-api/workspaces/*/*/commands', async route => {
    const body = route.request().postDataJSON() as { type?: string } | null;
    if (body?.type === 'upload') {
      uploading();
      await held;
    }
    await route.fallback();
  });
  const pushing = pushRound(page);
  await uploaded;
  await expect(gate(page)).toHaveCount(0);
  await createRecord(other, '资产分类', { 分类名: '推送期间乙保存的' });
  await expect(gate(other)).toHaveCount(0);
  const commands = countCommands(other.context());
  const sent = commands();
  // 乙的推送：确认之后被拒，写明另一个标签页正在推送
  await syncAction(other).click();
  await other.getByTestId('push-confirm').getByTestId('push-confirm-submit').click();
  await expect(other.getByTestId('sync-result')).toContainText('另一个标签页正在推送');
  expect(commands()).toBe(sent);
  release();
  await expect(await pushing).toHaveAttribute('data-kind', 'success');
  await expectUnpushed(page, 1);
  await expectUnpushed(other, 1);
  await expect(branchChip(other)).toHaveText(await branchChip(page).innerText());
  const after = await state(page, fixture, fixture.workbench);
  const task = after.tasks.find(item => item.name === '调价');
  expect(task).toBeDefined();
  expect((await commitOf(page, { ...fixture, ...fixture.workbench }, task!.head)).parentIds).toEqual([before.head]);
});

test('拉取的下载停住、不报错（注入）：乙的遮罩写明正在拉取、由另一个标签页发起、已进行多久；超过上限后甲按中途失败结束并写明原因，两页遮罩自动解除、回到原分支，修改都在（AC#13）', async ({
  page,
  browser,
  baseURL
}) => {
  await page.addInitScript(key => Object.assign(globalThis, { [key]: { 'pull-stall-ms': 4000 } }), testPointsKey);
  const { other, fixture } = await twoTabs(page, 'none');
  await mainVersion(browser, baseURL, fixture, '下载停住时的分类');
  const action = syncAction(page);
  if ((await action.getAttribute('data-action')) !== 'pull') await checkUpdates(page);
  await expect(action).toHaveAttribute('data-action', 'pull');
  // 甲这一页的版本下载从此不返回
  await page.route('**/rest/v1/rpc/admin_commit_exchange', () => new Promise<void>(() => undefined));
  await action.click();
  await expect(gate(other)).toHaveAttribute('data-reason', 'busy', { timeout: 10_000 });
  await expect(gate(other)).toContainText('另一个标签页正在拉取');
  await expect(gate(other).getByTestId('space-gate-elapsed')).toContainText(/已进行 [1-9]\d* 秒/, { timeout: 5000 });
  await expect(page.getByTestId('sync-result')).toContainText('拉取长时间没有进展，已停止；修改都在，可以再拉取一次', {
    timeout: 30_000
  });
  await expect(gate(page)).toHaveCount(0);
  await expect(gate(other)).toHaveCount(0, { timeout: 30_000 });
  await expect(branchChip(page)).toContainText('分支：调价');
  await expect(branchChip(other)).toContainText('分支：调价');
  await expectList(other, '资产分类', 'name', ['调价上的修改']);
});
