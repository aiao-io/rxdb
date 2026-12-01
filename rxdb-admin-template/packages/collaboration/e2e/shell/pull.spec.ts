import { expect, test, type Page } from '@playwright/test';
import { roleFixture } from '../fixtures.js';
import {
  branchChip,
  createPr,
  createRecord,
  createTask,
  expectList,
  expectUnpushed,
  login,
  openBranch,
  pullBranch,
  pushBranch,
  selectTeam,
  syncGroup
} from '../support/index.js';

/**
 * 顶栏显式拉取：主干落地并立即可见（ADMIN-US-230）的三端用例：三个 Playwright 项目跑同一份文件。
 */

test('另一账号合并之后不需操作「拉取」变为 ↓1、刷新后仍在；点拉取后不刷新即看到新数据，↓ 归零（AC#1、AC#2）', async ({
  page,
  browser,
  baseURL
}) => {
  const fixture = await roleFixture(page.request);
  const space = fixture.spaces.direct;
  const context = await browser.newContext({ baseURL });
  const viewer = await context.newPage();
  await login(viewer, fixture.accounts.viewer);
  await selectTeam(viewer, space.name);
  await expect(branchChip(viewer)).toHaveAttribute('data-branch-state', 'trunk');
  const pullable = syncGroup(viewer).getByTestId('sync-pullable-count');
  await expect(pullable).toHaveCount(0);
  // 合并者在另一个上下文里保存、推送、发起并合并
  await login(page, fixture.accounts.merger);
  await selectTeam(page, space.name);
  await createRecord(page, '资产分类', { 分类名: '合并后可见' });
  await pushBranch(page);
  await createPr(page);
  await mergeOwnBranch(page);
  // 只读成员不需操作：↓1；列表还是原来的数据
  await expect(pullable).toHaveText('1', { timeout: 30_000 });
  await expectList(viewer, '资产分类', 'name', []);
  await viewer.reload();
  await expect(pullable).toHaveText('1', { timeout: 30_000 });
  await expectList(viewer, '资产分类', 'name', []);
  await pullBranch(viewer);
  const result = viewer.getByTestId('sync-result');
  await expect(result).toContainText('已拉取 1 个主干版本');
  await expectList(viewer, '资产分类', 'name', ['合并后可见']);
  await expect(pullable).toHaveCount(0);
  await expect(branchChip(viewer)).toHaveAttribute('data-branch-state', 'trunk');
  // 摘要：主干版本写「合并：〈变更请求标题〉」并标合并人与时间，没有服务端的英文前缀；增删改条数；结果提示带落地后的主干头
  const merger = fixture.accounts.merger.email;
  await expect(result).toContainText('新增 1 条、修改 0 条、删除 0 条记录');
  const version = result.getByTestId('pull-version');
  await expect(version).toHaveCount(1);
  await expect(version).toContainText(`合并：${merger.split('@')[0]}的修改`);
  await expect(version).toContainText(`合并人：${merger}`);
  await expect(version).not.toContainText('Merge');
  await expect(version.locator('time')).toHaveCount(1);
  await expect(version).toHaveAttribute('data-version-id', (await result.getAttribute('data-main-head'))!);
  await expect(syncGroup(viewer).getByTestId('sync-pull')).toHaveAttribute('data-checked-at', /T/);
  // 「查看本次更新」：当前列表只显示本次新增或修改的记录
  await result.getByTestId('pull-show-updates').click();
  await expect(viewer).toHaveURL(/[?&]filter=/);
  await expectList(viewer, '资产分类', 'name', ['合并后可见']);
  await context.close();
});

test('↓0 时点拉取：提示「已是最新」并更新上次检查时间，本机数据不变；离线时入口停用、写明原因与上次检查时间（AC#6）', async ({
  page
}) => {
  const fixture = await roleFixture(page.request);
  await login(page, fixture.accounts.editor);
  await selectTeam(page, fixture.spaces.review.name);
  const pull = syncGroup(page).getByTestId('sync-pull');
  await expect(pull).toHaveAttribute('data-checked-at', /T/, { timeout: 30_000 });
  const before = (await pull.getAttribute('data-checked-at'))!;
  await pullBranch(page);
  await expect(page.getByTestId('sync-result')).toContainText('已是最新');
  await expect(page.getByTestId('sync-result').getByTestId('pull-version')).toHaveCount(0);
  await expect.poll(async () => (await pull.getAttribute('data-checked-at'))! > before).toBe(true);
  await expect(branchChip(page)).toHaveAttribute('data-branch-state', 'trunk');
  await page.context().setOffline(true);
  await expect(pull).toHaveAttribute('aria-disabled', 'true');
  await expect(pull).toHaveAttribute('title', /离线.*上次检查：/);
  await page.context().setOffline(false);
});

test('分支上有修改时拉取：修改原样保留，芯片显示落后，实体页上方常驻提示还有几个主干版本未并入与下一步；刷新后仍在；「查看主干」后看到最新主干，切回分支提示仍在（AC#3、AC#4）', async ({
  page,
  browser,
  baseURL
}) => {
  const fixture = await roleFixture(page.request);
  const space = fixture.spaces.direct;
  await login(page, fixture.accounts.editor);
  await selectTeam(page, space.name);
  await createTask(page, '调价');
  await createRecord(page, '资产分类', { 分类名: '我的修改' });
  // 合并者在另一个上下文里合并一条
  const context = await browser.newContext({ baseURL });
  const merger = await context.newPage();
  await login(merger, fixture.accounts.merger);
  await selectTeam(merger, space.name);
  await createRecord(merger, '资产分类', { 分类名: '主干的新版本' });
  await pushBranch(merger);
  await createPr(merger);
  await mergeOwnBranch(merger);
  await context.close();
  await expect(syncGroup(page).getByTestId('sync-pullable-count')).toHaveText('1', { timeout: 30_000 });
  await pullBranch(page);
  const behind = page.getByTestId('branch-behind');
  await expect(behind).toHaveAttribute('data-behind', '1');
  await expect(behind).toContainText('正在显示旧主干加你的修改，还有 1 个主干版本未并入');
  await expect(behind).toContainText('可以继续修改并推送；合并时这些主干版本一并并入，同一字段的冲突在合并预览里选择');
  await expect(page.getByTestId('branch-chip-behind')).toContainText('落后 1');
  await expectList(page, '资产分类', 'name', ['我的修改']);
  await expectUnpushed(page, 1);
  await page.reload();
  await expect(page.getByTestId('branch-behind')).toHaveAttribute('data-behind', '1', { timeout: 30_000 });
  await page.getByTestId('branch-behind-view-main').click();
  await expect(branchChip(page)).toHaveAttribute('data-branch-state', 'trunk');
  await expectList(page, '资产分类', 'name', ['主干的新版本']);
  await expect(page.getByTestId('branch-behind')).toHaveCount(0);
  await openBranch(page, '调价');
  await expect(page.getByTestId('branch-behind')).toHaveAttribute('data-behind', '1');
  await expectList(page, '资产分类', 'name', ['我的修改']);
});

/** 在变更请求页上送审、生成合并预览并合并（合并者自己的变更请求）。 */
async function mergeOwnBranch(page: Page) {
  const list = page.getByTestId('space-page');
  await page.getByRole('button', { name: '送审', exact: true }).click();
  await expect(list.getByRole('button', { name: /· 待审核$/ })).toBeVisible();
  await page.getByRole('button', { name: '生成合并预览并检查', exact: true }).click();
  await expect(page.getByText('未解决冲突：0 · 检查错误：0', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: '合并到主干', exact: true }).click();
  await expect(list.getByRole('button', { name: /· 已合并$/ })).toBeVisible();
}
