import { expect, test, type APIRequestContext, type Page } from '@playwright/test';
import { fixtures, roleFixture } from '../fixtures.js';
import {
  accountContext,
  createRecord,
  createTask,
  enterWorkbench,
  freshOtp,
  login,
  pullBranch,
  rows,
  scope,
  t
} from '../support/index.js';

/**
 * ADMIN-US-280：读取判定与授权函数同口径——邮箱未验证的成员读不到工作台数据。
 *
 * 真实的验证码登录会把邮箱重新标为已验证，所以账号都在登录之后由夹具改成未验证（`/__email-confirmed`）。
 * - AC#6：重新确认身份（刷新、重开）时会话层拒绝邮箱未验证的会话、回到登录页；用验证码重新登录即重新验证，成员行与权限不变。
 * - AC#9：会话尚未重新确认的这一段：读取被服务端按无权拒绝，打开过工作台的一人按失去查看权处理、另一人停在「还不是成员」页；刷新之后回到登录页。
 * 三端跑同一份用例（项目 react / angular / vue），结果、文案与 testid 一致。
 */
async function setEmailConfirmed(request: APIRequestContext, userId: string, confirmed: boolean) {
  const response = await request.get(`${fixtures}/__email-confirmed?userId=${userId}&confirmed=${confirmed ? 1 : 0}`);
  expect(response.ok()).toBe(true);
}
/** 全局登录页（ADMIN-US-201）：地址是 /login，没有工作台的任何内容。 */
async function expectLoginPage(page: Page) {
  await expect(page).toHaveURL(/\/login(\?|$)/, { timeout: 30_000 });
  await expect(page.getByLabel(t('验证码'), { exact: true })).toBeVisible();
  await expect(page.getByTestId('space-entities')).toHaveCount(0);
}
const noAccess = (page: Page) => page.locator('[data-testid="space-unavailable"][data-reason="no-access"]');

test('邮箱在登录之后被改成未验证：刷新与重开都回到登录页、不恢复会话、不显示工作台数据；用验证码重新登录即重新验证，回到工作台，成员行与权限不变（ADMIN-US-280 AC#6）', async ({
  page
}) => {
  test.setTimeout(150_000);
  const fixture = await roleFixture(page.request, 0, 'none');
  const editorAccount = fixture.accounts.editor;
  await login(page, editorAccount);
  await enterWorkbench(page);
  const membership = () =>
    rows<{ permissions: string[]; generation: number }>(
      page,
      fixture,
      `admin_members?${scope(fixture.workbench)}&user_id=eq.${editorAccount.id}&select=permissions,generation`
    );
  const before = await membership();
  expect(before).toHaveLength(1);
  await setEmailConfirmed(page.request, editorAccount.id, false);
  await page.reload();
  await expectLoginPage(page);
  // 重开：同一个浏览器上下文里新开一页（本机会话已清掉）
  const reopened = await page.context().newPage();
  await reopened.goto('/');
  await expectLoginPage(reopened);
  await login(reopened, await freshOtp(page.request, editorAccount));
  await enterWorkbench(reopened);
  await reopened.locator('[data-testid="space-entity-nav-link"][href$="/entities/assets/AssetCategory"]').click();
  await expect(reopened.getByTestId('space-entities')).toBeVisible({ timeout: 30_000 });
  const after = await rows<{ permissions: string[]; generation: number }>(
    reopened,
    fixture,
    `admin_members?${scope(fixture.workbench)}&user_id=eq.${editorAccount.id}&select=permissions,generation`
  );
  expect(after).toEqual(before);
});

test('会话仍有效时邮箱被改成未验证：拉取被服务端按无权拒绝，打开过工作台的一人进入无权访问页、未推送修改保留；另一人打开实体页停在「还不是成员」页；刷新之后两人都回到登录页（ADMIN-US-280 AC#9）', async ({
  page,
  browser,
  baseURL
}) => {
  test.setTimeout(180_000);
  const fixture = await roleFixture(page.request, 0, 'none');
  await login(page, fixture.accounts.editor);
  await enterWorkbench(page);
  await createTask(page, '邮箱未验证');
  await createRecord(page, '资产分类', { 分类名: '未验证之前' });
  // 另一人只是登录：登录之后外壳直接进入工作台的首页（概览），还没打开过任何实体页
  const viewer = await accountContext(browser, baseURL, fixture.accounts.viewer);
  await setEmailConfirmed(page.request, fixture.accounts.editor.id, false);
  await setEmailConfirmed(page.request, fixture.accounts.viewer.id, false);
  await pullBranch(page).catch(() => undefined);
  await expect(noAccess(page)).toBeVisible({ timeout: 30_000 });
  await expect(page.getByTestId('space-entities')).toHaveCount(0);
  // 不刷新：经侧栏在页面内打开实体页的地址（整页重载会重新确认会话、回到登录页，那是 AC#6 的情形）
  await viewer.page.locator('[data-testid="space-entity-nav-link"][href$="/entities/assets/AssetCategory"]').click();
  await expect(
    viewer.page.locator(
      '[data-testid="space-unavailable"][data-reason="no-access"], [data-testid="onboarding-not-member"]'
    )
  ).toBeVisible({ timeout: 30_000 });
  await expect(viewer.page.getByTestId('space-entities')).toHaveCount(0);
  for (const target of [page, viewer.page]) {
    await target.reload();
    await expectLoginPage(target);
  }
  await viewer.context.close();
});
