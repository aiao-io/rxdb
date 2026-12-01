import { expect, test } from '@playwright/test';
import { roleFixture } from '../fixtures.js';
import {
  branchChip,
  createPr,
  createRecord,
  expectList,
  login,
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
  await page.getByRole('button', { name: '送审', exact: true }).click();
  await expect(page.getByRole('button', { name: /· 待审核$/ })).toBeVisible();
  await page.getByRole('button', { name: '生成合并预览并检查', exact: true }).click();
  await expect(page.getByText('未解决冲突：0 · 检查错误：0', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: '合并到主干', exact: true }).click();
  await expect(page.getByRole('button', { name: /· 已合并$/ })).toBeVisible();
  // 只读成员不需操作：↓1；列表还是原来的数据
  await expect(pullable).toHaveText('1', { timeout: 30_000 });
  await expectList(viewer, '资产分类', 'name', []);
  await viewer.reload();
  await expect(pullable).toHaveText('1', { timeout: 30_000 });
  await expectList(viewer, '资产分类', 'name', []);
  await pullBranch(viewer);
  await expect(viewer.getByTestId('sync-result')).toContainText('已拉取 1 个主干版本');
  await expectList(viewer, '资产分类', 'name', ['合并后可见']);
  await expect(pullable).toHaveCount(0);
  await expect(branchChip(viewer)).toHaveAttribute('data-branch-state', 'trunk');
  await context.close();
});
