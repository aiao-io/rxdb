import { expect, test } from '@playwright/test';
import { roleFixture } from '../fixtures.js';
import {
  accountContext,
  act,
  createPr,
  createRecord,
  enterWorkbench,
  expectList,
  expectUnpushed,
  login,
  pullBranch,
  pushBranch,
  rpc,
  state,
  syncGroup
} from '../support/index.js';

/**
 * 拉取的读取权限（ADMIN-US-230 AC#8）：只读成员能拉取、不产生修改；被移出空间的账号与不属于这个空间的账号绕过界面直接调用
 * 版本下发与历史的读取函数，什么都读不到。三个 Playwright 项目跑同一份文件。
 */

test('只读成员拉取成功、不产生修改；被移出的成员与不属于这个空间的账号直接调用版本下发与历史，读不到任何版本、计数或分支头（AC#8）', async ({
  page,
  browser,
  baseURL,
  request
}) => {
  const fixture = await roleFixture(request, 1, 'none');
  const space = fixture.workbench;
  const { admin, merger, viewer, reviewer } = fixture.accounts;
  // 只读成员先进入工作台、完成首次载入（之后的合并才是待拉取的版本）
  const viewerSide = await accountContext(browser, baseURL, viewer);
  await enterWorkbench(viewerSide.page);
  // 合并者合并一个版本
  await login(page, merger);
  await enterWorkbench(page);
  await createRecord(page, '资产分类', { 分类名: '只读成员拉取' });
  await pushBranch(page);
  await createPr(page);
  const list = page.getByTestId('space-page');
  await page.getByRole('button', { name: '送审', exact: true }).click();
  await expect(list.getByRole('button', { name: /· 待审核$/ })).toBeVisible();
  await page.getByRole('button', { name: '生成合并预览并检查', exact: true }).click();
  await expect(page.getByText('未解决冲突：0 · 检查错误：0', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: '合并到主干', exact: true }).click();
  await expect(list.getByRole('button', { name: /· 已合并$/ })).toBeVisible();
  // 只读成员：拉取成功，看到新数据，没有修改
  await expect(syncGroup(viewerSide.page).getByTestId('sync-pullable-count')).toHaveText('1', { timeout: 30_000 });
  await pullBranch(viewerSide.page);
  await expectList(viewerSide.page, '资产分类', 'name', ['只读成员拉取']);
  await expectUnpushed(viewerSide.page, 0);
  await viewerSide.context.close();
  // 被移出空间的成员（审核者）与不属于这个空间的账号；移除成员要成员管理权限，由管理员来做（合并者没有 manage）
  const reviewerSide = await accountContext(browser, baseURL, reviewer);
  const adminSide = await accountContext(browser, baseURL, admin);
  await act(adminSide.page, space, {
    type: 'member',
    userId: reviewer.id,
    permissions: [],
    active: false,
    expectedGeneration: 1
  });
  const outsider = await accountContext(browser, baseURL, fixture.extra[0]!);
  const scope = { p_team_id: space.teamId, p_app_id: space.appId };
  const { head } = await state(page, fixture, space);
  for (const side of [reviewerSide.page, outsider.page]) {
    const exchange = await rpc(side, fixture, 'admin_commit_exchange', {
      ...scope,
      p_ref: 'shared',
      p_known: [],
      p_limit: 100
    }).catch((error: unknown) => ({ rejected: String(error) }));
    expect(exchange === null || 'rejected' in (exchange as object)).toBe(true);
    const history = await rpc(side, fixture, 'admin_commit_history', {
      ...scope,
      p_from: head,
      p_until: null,
      p_limit: 100
    }).catch((error: unknown) => ({ rejected: String(error) }));
    expect(
      history === null || (Array.isArray(history) && history.length === 0) || 'rejected' in (history as object)
    ).toBe(true);
  }
  await reviewerSide.context.close();
  await adminSide.context.close();
  await outsider.context.close();
});
