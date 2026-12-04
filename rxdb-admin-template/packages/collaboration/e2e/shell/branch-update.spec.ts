import { expect, test, type Browser, type Page, type Request } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { diffRecords } from '../../src/changes.js';
import type { Records } from '../../src/model.js';
import { roleFixture, type RoleFixture } from '../fixtures.js';
import {
  accountContext,
  act,
  api,
  bilingual,
  branchChip,
  cancelConflicts,
  cancelUpdate,
  chooseConflict,
  closeBranchMenu,
  confirmConflicts,
  confirmUpdate,
  conflictItem,
  createRecord,
  createTask,
  editor,
  editRecord,
  enterWorkbench,
  entityTab,
  expectList,
  expectUnpushed,
  fillField,
  freshOtp,
  login,
  mergedElsewhere,
  openBranchMenu,
  pullBranch,
  pushBranch,
  rows,
  scope,
  secondTab,
  state,
  syncGroup,
  t,
  unsavedInput,
  updateBranch,
  updateConfirm,
  updateConfirmLines,
  updateConflicts,
  updateEntry,
  whileOffline
} from '../support/index.js';

/**
 * 更新分支（ADMIN-US-256 步骤二）的三端用例：三个 Playwright 项目跑同一份文件，入口、冲突处理、确认框、结果提示与 testid 三端相同。
 * 三方推导、重放、接替登记与回退都在协作包内核里，三端没有各自的代码；内核单测见 `src/client/branch-update.spec.ts`、
 * `src/client/team-tasks.spec.ts`「更新分支：本机重放与接替登记（ADMIN-US-256 步骤三、四）」与 `src/client/sync-workbench.spec.ts`
 * 「更新分支（ADMIN-US-256 步骤二、三）」。
 */

const category = (name: string, description: string | null = null) => ({
  entity: 'AssetCategory',
  fields: { name, description }
});
/** 按原文匹配的正则（译文里的标点不当作正则语法）。 */
const literal = (text: string) => new RegExp(text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
/** 分支下拉旁芯片上的落后数。 */
const behindCount = (page: Page) => page.getByTestId('branch-chip-behind');

/**
 * 记下页面发往云端的写请求与版本下发（命令入口的 POST、读取函数的 POST），离线用例断言一条都没有。会话层的联网探测（ADMIN-US-252
 * 的重试）是 GET，不算。
 */
function cloudRequests(page: Page) {
  const sent: string[] = [];
  page.on('request', (request: Request) => {
    const url = request.url();
    if (request.method() === 'POST' && (url.includes('/commands') || url.includes('/rest/v1/rpc/'))) sent.push(url);
  });
  return sent;
}

/** 管理员的浏览器上下文（准备主干、让主干前进；无需审核的工作台里管理员有合并权）。 */
async function adminSide(browser: Browser, baseURL: string | undefined, fixture: RoleFixture) {
  const admin = await accountContext(browser, baseURL, fixture.accounts.admin);
  return { ...admin, id: fixture.accounts.admin.id };
}

/** 以管理员的会话绕过界面把主干从 `before` 改成 `after`（一键合并，主干前进 1 个版本）。 */
async function advanceMain(admin: { page: Page; id: string }, fixture: RoleFixture, before: Records, after: Records) {
  await mergedElsewhere(
    admin.page,
    fixture,
    admin.id,
    `主干-${randomUUID().slice(0, 8)}`,
    diffRecords(before, after, () => 'assets')
  );
}

/** 等 ↓N 跟上再拉取，之后分支菜单与芯片写明落后 `behind`。 */
async function pullBehind(page: Page, behind: number) {
  await expect(syncGroup(page).getByTestId('sync-pullable-count')).toHaveText(String(behind), { timeout: 30_000 });
  await pullBranch(page);
  await expect(behindCount(page)).toContainText(t('落后 {v0}', { v0: behind }));
}

test.describe('仅在此设备的分支（ADMIN-US-256 步骤二前半）', () => {
  test('更新仅在此设备的分支（离线）：冲突处理恰好列出 2 处，取消零变化；按所选完成后不发云端请求、分支名与状态不变，↑N 等于仍与主干不同的记录数（AC#2）', async ({
    page,
    browser,
    baseURL
  }) => {
    const fixture = await roleFixture(page.request, 0, 'none');
    const admin = await adminSide(browser, baseURL, fixture);
    const [a, b, c] = [randomUUID(), randomUUID(), randomUUID()];
    const main0: Records = {
      [a]: category('办公', '旧说明'),
      [b]: category('仓储', '旧仓储'),
      [c]: category('闲置', '没人动')
    };
    await advanceMain(admin, fixture, {}, main0);
    await login(page, fixture.accounts.editor);
    await enterWorkbench(page);
    await createTask(page, '调价');
    // 4 项修改：办公与仓储的说明（主干也改了同一字段）、闲置的名称（主干改了它的说明）、新增一条
    await editRecord(page, '资产分类', ['name', '办公'], { 说明: ['旧说明', '我的说明'] });
    await editRecord(page, '资产分类', ['name', '仓储'], { 说明: ['旧仓储', '我的仓储'] });
    await editRecord(page, '资产分类', ['name', '闲置'], { 分类名: ['闲置', '闲置二'] });
    await createRecord(page, '资产分类', { 分类名: '新增的' });
    await expectUnpushed(page, 4);
    await advanceMain(admin, fixture, main0, {
      [a]: category('办公', '主干A'),
      [b]: category('仓储', '主干B'),
      [c]: category('闲置', '主干C')
    });
    await admin.context.close();
    await pullBehind(page, 1);
    const sent = cloudRequests(page);
    await whileOffline(page, async () => {
      // 等页面认出离线再点：第一段在点击时按在线状态决定取不取回云端主干
      await expect(page.getByTestId('sync-status')).toHaveText(t('离线'));
      // 仅在此设备的分支离线照常可用
      await updateBranch(page);
      await expect(updateConflicts(page)).toBeVisible();
      await expect(updateConflicts(page).getByTestId('conflict-item')).toHaveCount(2);
      await expect(conflictItem(page, `${a}/description`)).toBeVisible();
      await expect(conflictItem(page, `${b}/description`)).toBeVisible();
      // 取消：列表、↑N、芯片都不变
      await cancelConflicts(page);
      await expectUnpushed(page, 4);
      await expect(behindCount(page)).toContainText(t('落后 {v0}', { v0: 1 }));
      await expectList(page, '资产分类', 'name', ['办公', '仓储', '闲置二', '新增的']);
      // 重新进入：1 处用我的、1 处用主干的
      await updateBranch(page);
      await chooseConflict(page, `${a}/description`, 'source');
      await chooseConflict(page, `${b}/description`, 'target');
      await confirmConflicts(page);
      await expect(updateConfirm(page)).toHaveAttribute('data-kind', 'local');
      const lines = await updateConfirmLines(page);
      expect(lines).toContain(t('主干的 {v0} 个新版本将并进分支「{v1}」', { v0: 1, v1: '调价' }));
      expect(lines).toContain(t('不会推送，修改仍只存在于此设备'));
      expect(lines).toContain(t('当前离线：只并入此设备已有的主干版本'));
      const result = await confirmUpdate(page);
      await expect(result).toHaveAttribute('data-outcome', 'done');
      await expect(result).toHaveAttribute('data-kind', 'local');
      await expect(result).toContainText(t('已并入主干的 {v0} 个版本', { v0: 1 }));
      await expect(result).toContainText(t('修改仍只存在于此设备，没有推送'));
      // 最新主干加我的修改：用我的那处是我的值，用主干的那处是主干的值，闲置两人改的不同字段都在
      await expectList(page, '资产分类', 'name', ['办公', '仓储', '闲置二', '新增的']);
      await expectList(page, '资产分类', 'description', ['我的说明', '主干B', '主干C', null]);
      // 仍与主干不同的记录：办公、闲置、新增的（仓储已与主干相同）
      await expectUnpushed(page, 3);
      await expect(behindCount(page)).toHaveCount(0);
      await expect(branchChip(page)).toHaveAttribute('data-branch-state', 'local');
      await expect(branchChip(page)).toContainText(t('分支：{v0}', { v0: '调价' }));
      // 在离线期间断言：恢复联网之后的重读不算进这次更新
      expect(sent).toEqual([]);
    });
  });

  test('更新做不成时零变化：未保存输入定位到表单，本机写入被拒时写明撞了主干的哪条记录并能跳过去（AC#6）', async ({
    page,
    browser,
    baseURL
  }) => {
    const fixture = await roleFixture(page.request, 0, 'none');
    const admin = await adminSide(browser, baseURL, fixture);
    await login(page, fixture.accounts.editor);
    await enterWorkbench(page);
    await createTask(page, '调价');
    await createRecord(page, '资产分类', { 分类名: '同名分类' });
    // 同事把同名的分类合进主干（分类名唯一）
    await advanceMain(admin, fixture, {}, { [randomUUID()]: category('同名分类') });
    await admin.context.close();
    await pullBehind(page, 1);
    // 未保存的输入：被拦下，焦点回到表单，不打开冲突处理与确认框
    await entityTab(page, '资产分类');
    await editor(page)
      .getByRole('button', { name: t('+ 新增'), exact: true })
      .click();
    await fillField(page, '分类名', '没保存的分类');
    await expect(unsavedInput(page)).toBeVisible();
    // 对话框是模态的：鼠标点不到顶栏，这里直接派发点击
    await branchChip(page).dispatchEvent('click');
    await page.getByTestId('branch-update').dispatchEvent('click');
    await expect(page.getByText(t('先在编辑界面里保存或取消未保存的输入'), { exact: true }).first()).toBeVisible();
    await expect(updateConfirm(page)).toHaveCount(0);
    const input = page.getByRole('group', { name: new RegExp(`^${t('分类名')}( \\*)?$`) }).locator('input');
    await expect(input).toBeFocused();
    await expect(input).toHaveValue('没保存的分类');
    await page.getByRole('button', { name: t('取消'), exact: true }).click();
    await expect(unsavedInput(page)).toHaveCount(0);
    // 本机写入被拒（定向检查撞了唯一键）：没有冲突，直接是确认框；确认后结果提示写明撞了主干上的哪条，分支与 ↑N 不变
    await updateBranch(page);
    const result = await confirmUpdate(page);
    await expect(result).toHaveAttribute('data-outcome', 'refused');
    await expect(result).toContainText(t('更新分支没有完成：合并之后有检查不通过，分支与修改都没有变'));
    const problem = result.getByTestId('branch-update-problem');
    await expect(problem).toHaveCount(1);
    // 字段标签取应用传给协作界面的标签：分类的名称在协作界面里写「名称」（apps/*/collaboration-labels.ts），表单上的「分类名」不是它
    await expect(problem).toContainText(
      t('「{v0}」的「{v1}」与主干上的「{v2}」撞了：{v3}', {
        v0: '同名分类',
        v1: t('名称'),
        v2: '同名分类',
        v3: t('名称必须唯一')
      })
    );
    await expect(result).toContainText(t('改掉其中一方后再更新分支'));
    await expectUnpushed(page, 1);
    await expect(behindCount(page)).toContainText(t('落后 {v0}', { v0: 1 }));
    await expect(branchChip(page)).toContainText(t('分支：{v0}', { v0: '调价' }));
    await problem.getByRole('button', { name: t('转到这条记录'), exact: true }).click();
    await expect(page).toHaveURL(/\/entities\/assets\/AssetCategory\?filter=/);
  });
});

test.describe('已推送的分支（ADMIN-US-256 步骤二后半）', () => {
  /**
   * 无需审核的工作台：管理员先把「办公」合进主干；编辑者建分支「调价」、推送 2 个版本，再新增 1 项不推送；管理员随后让主干前进
   * `mainVersions` 个版本（每个新增一条分类，与分支不冲突），编辑者拉取，分支落后 `mainVersions`。
   */
  async function pushedBehind(page: Page, browser: Browser, baseURL: string | undefined, mainVersions = 3) {
    const fixture = await roleFixture(page.request, 0, 'none');
    const admin = await adminSide(browser, baseURL, fixture);
    const office = randomUUID();
    await advanceMain(admin, fixture, {}, { [office]: category('办公', '旧说明') });
    await login(page, fixture.accounts.editor);
    await enterWorkbench(page);
    await createTask(page, '调价');
    await createRecord(page, '资产分类', { 分类名: '第一个版本' });
    await pushBranch(page);
    await createRecord(page, '资产分类', { 分类名: '第二个版本' });
    await pushBranch(page);
    await createRecord(page, '资产分类', { 分类名: '只在此设备' });
    await expectUnpushed(page, 1);
    for (let index = 1; index <= mainVersions; index++)
      await advanceMain(admin, fixture, {}, { [randomUUID()]: category(`主干${index}`) });
    await admin.context.close();
    await pullBehind(page, mainVersions);
    return { fixture, office };
  }

  test(
    '更新已推送的分支：确认框写明并入 3 个主干版本、推送到哪条分支、谁能看到与 1 项只在此设备的修改，取消零变化；确认后不刷新即是最新主干加我的修改，芯片已推送且不落后，轮次不变，第二个标签页跟随（AC#1）',
    bilingual,
    async ({ page, browser, baseURL }) => {
      const { fixture } = await pushedBehind(page, browser, baseURL);
      const before = await state(page, fixture, fixture.workbench);
      const original = before.tasks.find(task => task.name === '调价')!;
      const round = await syncGroup(page).getAttribute('data-sync-round');
      const other = await secondTab(page);
      // 等第二个标签页进入完、停在同一条分支上：它进入时占着独占段，这时点更新会以「另一个标签页正在进入工作台」被拒
      await expect(branchChip(other)).toHaveAttribute('data-branch-state', 'pushed', { timeout: 30_000 });
      await expect(behindCount(other)).toContainText(t('落后 {v0}', { v0: 3 }));
      await updateBranch(page);
      await expect(updateConfirm(page)).toHaveAttribute('data-kind', 'pushed');
      expect(await updateConfirmLines(page)).toEqual([
        t('会把主干的 {v0} 个版本并进分支并一并推送', { v0: 3 }),
        t('推送到「{v0}」', { v0: '调价' }),
        t('本工作台有查看权的成员都能看到'),
        t('其中 {v0} 项是未推送、只存在于此设备的修改', { v0: 1 }),
        t('原来的 {v0} 个版本收进「更新前的历史」，更新后的分支从 1 个版本开始', { v0: 2 })
      ]);
      // 取消：零变化
      await cancelUpdate(page);
      await expectUnpushed(page, 1);
      await expect(behindCount(page)).toContainText(t('落后 {v0}', { v0: 3 }));
      expect((await state(page, fixture, fixture.workbench)).tasks).toEqual(before.tasks);
      // 确认
      await updateBranch(page);
      const result = await confirmUpdate(page);
      await expect(result).toHaveAttribute('data-outcome', 'done');
      await expect(result).toHaveAttribute('data-kind', 'pushed');
      await expect(result).toContainText(t('已并入主干的 {v0} 个版本', { v0: 3 }));
      await expect(result).toContainText(t('已推送到「{v0}」', { v0: '调价' }));
      await expect(syncGroup(page)).toHaveAttribute('data-sync-round', round!);
      await expectList(page, '资产分类', 'name', [
        '办公',
        '第一个版本',
        '第二个版本',
        '只在此设备',
        '主干1',
        '主干2',
        '主干3'
      ]);
      await expect(branchChip(page)).toHaveAttribute('data-branch-state', 'pushed');
      await expect(branchChip(page)).toContainText(t('分支：{v0}', { v0: '调价' }));
      await expectUnpushed(page, 0);
      await expect(behindCount(page)).toHaveCount(0);
      // 云端：原分支已被接替，接替分支以最新主干为起点、只有 1 个版本，作者是我，说明写明并入了几个主干版本；主干不变
      const after = await state(page, fixture, fixture.workbench);
      expect(after.head).toBe(before.head);
      const [successor] = await rows<{ id: string; base: string; head: string; succeeded_from: string }>(
        page,
        fixture,
        `admin_tasks?${scope(fixture.workbench)}&succeeded_from=eq.${original.id}&select=id,base,head,succeeded_from`
      );
      expect(successor.base).toBe(before.head);
      const [version] = await rows<{ parent_ids: string[]; author_id: string; message: string }>(
        page,
        fixture,
        `admin_commits?${scope(fixture.workbench)}&id=eq.${encodeURIComponent(successor.head)}&select=parent_ids,author_id,message`
      );
      expect(version).toEqual({
        parent_ids: [before.head],
        author_id: fixture.accounts.editor.id,
        // 版本说明按更新时的界面语言写下（successionMessage 经 tx）：英文项目里是英文
        message: t('更新分支：并入主干的 {v0} 个版本', { v0: 3 })
      });
      const [replaced] = await rows<{ succeeded_by: string | null }>(
        page,
        fixture,
        `admin_tasks?${scope(fixture.workbench)}&id=eq.${original.id}&select=succeeded_by`
      );
      expect(replaced.succeeded_by).toBe(successor.id);
      // 第二个标签页不刷新即跟随：同样的数据与芯片
      await expect(branchChip(other)).toHaveAttribute('data-branch-state', 'pushed', { timeout: 30_000 });
      await expect(behindCount(other)).toHaveCount(0);
      await expectList(other, '资产分类', 'name', [
        '办公',
        '第一个版本',
        '第二个版本',
        '只在此设备',
        '主干1',
        '主干2',
        '主干3'
      ]);
      await other.close();
    }
  );

  test('更新已推送的分支：主干已含分支的全部修改时照常接替，确认框写明更新后没有修改，云端接替分支以最新主干为起点、没有版本（AC#1）', async ({
    page,
    browser,
    baseURL
  }) => {
    const fixture = await roleFixture(page.request, 0, 'none');
    const admin = await adminSide(browser, baseURL, fixture);
    const office = randomUUID();
    const main0: Records = { [office]: category('办公', '旧说明') };
    await advanceMain(admin, fixture, {}, main0);
    await login(page, fixture.accounts.editor);
    await enterWorkbench(page);
    await createTask(page, '调价');
    await editRecord(page, '资产分类', ['name', '办公'], { 说明: ['旧说明', '同一个说明'] });
    await pushBranch(page);
    // 主干的新版本里已有同样的取值
    await advanceMain(admin, fixture, main0, { [office]: category('办公', '同一个说明') });
    await admin.context.close();
    await pullBehind(page, 1);
    const before = await state(page, fixture, fixture.workbench);
    const original = before.tasks.find(task => task.name === '调价')!;
    await updateBranch(page);
    expect(await updateConfirmLines(page)).toContain(t('更新后这条分支没有修改'));
    const result = await confirmUpdate(page);
    await expect(result).toHaveAttribute('data-outcome', 'done');
    await expect(result).toContainText(t('更新后这条分支没有修改'));
    await expect(branchChip(page)).toHaveAttribute('data-branch-state', 'pushed');
    await expectUnpushed(page, 0);
    const [successor] = await rows<{ base: string; head: string }>(
      page,
      fixture,
      `admin_tasks?${scope(fixture.workbench)}&succeeded_from=eq.${original.id}&select=base,head`
    );
    expect(successor).toEqual({ base: before.head, head: before.head });
  });

  test(
    '更新已推送的分支：冲突按所选完成后云端只有 1 个版本、↑N 为 0，送审生成的合并预览没有冲突（AC#2）',
    bilingual,
    async ({ page, browser, baseURL }) => {
      const fixture = await roleFixture(page.request, 0, 'none');
      const admin = await adminSide(browser, baseURL, fixture);
      const [a, b] = [randomUUID(), randomUUID()];
      const main0: Records = { [a]: category('办公', '旧说明'), [b]: category('仓储', '旧仓储') };
      await advanceMain(admin, fixture, {}, main0);
      await login(page, fixture.accounts.editor);
      await enterWorkbench(page);
      await createTask(page, '调价');
      await editRecord(page, '资产分类', ['name', '办公'], { 说明: ['旧说明', '我的说明'] });
      await editRecord(page, '资产分类', ['name', '仓储'], { 说明: ['旧仓储', '我的仓储'] });
      await pushBranch(page);
      await advanceMain(admin, fixture, main0, { [a]: category('办公', '主干A'), [b]: category('仓储', '主干B') });
      await admin.context.close();
      await pullBehind(page, 1);
      await updateBranch(page);
      await expect(updateConflicts(page).getByTestId('conflict-item')).toHaveCount(2);
      await chooseConflict(page, `${a}/description`, 'source');
      await chooseConflict(page, `${b}/description`, 'target');
      await confirmConflicts(page);
      await expect(updateConfirm(page)).toHaveAttribute('data-kind', 'pushed');
      const result = await confirmUpdate(page);
      await expect(result).toHaveAttribute('data-outcome', 'done');
      await expectList(page, '资产分类', 'description', ['我的说明', '主干B']);
      await expectUnpushed(page, 0);
      // 云端：同名的接替分支以最新主干为起点、只有 1 个版本
      const current = await state(page, fixture, fixture.workbench);
      const [successor] = await rows<{ id: string; name: string; base: string; head: string }>(
        page,
        fixture,
        `admin_tasks?${scope(fixture.workbench)}&succeeded_from=not.is.null&select=id,name,base,head`
      );
      expect(successor.name).toBe('调价');
      expect(successor.base).toBe(current.head);
      const [version] = await rows<{ parent_ids: string[] }>(
        page,
        fixture,
        `admin_commits?${scope(fixture.workbench)}&id=eq.${encodeURIComponent(successor.head)}&select=parent_ids`
      );
      expect(version.parent_ids).toEqual([current.head]);
      // 接替分支送审：合并预览没有冲突
      const submitted = await act(page, fixture.workbench, {
        type: 'submit',
        id: randomUUID(),
        taskId: successor.id,
        title: '调价',
        description: '',
        expectedSource: successor.head
      });
      expect(Number(submitted['conflictCount'])).toBe(0);
    }
  );

  test('更新入口停用并读出原因：已推送而离线、有进行中的变更请求；失去编辑权后入口不出现（AC#6、AC#8）', async ({
    page,
    browser,
    baseURL
  }) => {
    const { fixture } = await pushedBehind(page, browser, baseURL, 1);
    // 已推送而离线：入口保留、可聚焦，读出离线的出路
    await whileOffline(page, async () => {
      const entry = await updateEntry(page);
      await expect(entry).toHaveAttribute('aria-disabled', 'true');
      await expect(entry).toHaveAttribute('data-disabled-reason', 'offline');
      await expect(entry).toHaveAttribute('aria-description', literal(t('联网后再试：更新已推送的分支要一并推送')));
      // 停用的入口 Playwright 不点（aria-disabled）：直接派发点击，走真实的点击处理，证明它不打开确认框
      await entry.dispatchEvent('click');
      await expect(updateConfirm(page)).toHaveCount(0);
      await closeBranchMenu(page);
    });
    // 有进行中的变更请求（审核中）：change-request-open，点击不发请求
    const current = await state(page, fixture, fixture.workbench);
    const branch = current.tasks.find(task => task.name === '调价')!;
    await act(page, fixture.workbench, {
      type: 'submit',
      id: randomUUID(),
      taskId: branch.id,
      title: '调价',
      description: '',
      expectedSource: branch.head
    });
    await expect(async () => {
      const entry = await updateEntry(page);
      await expect(entry).toHaveAttribute('data-disabled-reason', 'change-request-open', { timeout: 2_000 });
    }).toPass({ timeout: 30_000 });
    await expect(await updateEntry(page)).toHaveAttribute(
      'aria-description',
      literal(t('在变更请求里处理冲突，或先撤回变更请求后再更新'))
    );
    await closeBranchMenu(page);
    // 绕过界面以有效会话直接调用接替登记：服务端以 state 拒绝，云端没有新分支，变更请求仍指向原分支
    const head = (await state(page, fixture, fixture.workbench)).head;
    const refused = await api(page, fixture.workbench, {
      type: 'succeed',
      id: randomUUID(),
      taskId: branch.id,
      expectedHead: branch.head,
      base: head,
      commits: []
    });
    expect(refused.status, JSON.stringify(refused.body)).toBe(409);
    expect(refused.body['error']).toBe('state');
    const afterRefusal = await state(page, fixture, fixture.workbench);
    expect(afterRefusal.tasks.map(task => task.id)).toEqual(current.tasks.map(task => task.id));
    expect(afterRefusal.prs.at(-1)?.taskId).toBe(branch.id);
    // 失去编辑权：管理员把编辑者降为只读成员，入口不出现（管理员在准备主干时已登录过一次，验证码用过即失效，再登录要新的）
    const admin = await accountContext(browser, baseURL, await freshOtp(page.request, fixture.accounts.admin));
    const [member] = await rows<{ generation: number }>(
      admin.page,
      fixture,
      `admin_members?${scope(fixture.workbench)}&user_id=eq.${fixture.accounts.editor.id}&select=generation`
    );
    await act(admin.page, fixture.workbench, {
      type: 'member',
      userId: fixture.accounts.editor.id,
      permissions: fixture.permissions.viewer,
      active: true,
      expectedGeneration: member.generation
    });
    await admin.context.close();
    await expect(async () => {
      await expect(await updateEntry(page)).toHaveCount(0, { timeout: 2_000 });
    }).toPass({ timeout: 30_000 });
    await closeBranchMenu(page);
    await expectUnpushed(page, 1);
  });
});

// 按 AC#8 的情形走一遍，只是结构性的：这两种角色名下不会有分支，停在「主干」位置上，入口在判定权限之前就因位置不出现。功能权限表
// 藏起入口的那道门由上面「失去编辑权后入口不出现」的降权一步与 role-bypass 的 `update-branch › succeed` 探针断言
test('只读成员与审核者打开分支菜单没有「更新分支」（AC#8）', bilingual, async ({ page, browser, baseURL }) => {
  const fixture = await roleFixture(page.request);
  for (const role of ['viewer', 'reviewer'] as const) {
    const side = await accountContext(browser, baseURL, fixture.accounts[role]);
    await enterWorkbench(side.page);
    const menu = await openBranchMenu(side.page);
    await expect(menu.getByTestId('branch-menu-item').first()).toBeVisible();
    await expect(menu.getByTestId('branch-update')).toHaveCount(0);
    await closeBranchMenu(side.page);
    await side.context.close();
  }
});
