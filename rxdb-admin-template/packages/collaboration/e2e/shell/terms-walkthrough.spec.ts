import { expect, test, type Page } from '@playwright/test';
import { roleFixture, type Role } from '../fixtures.js';
import { createRecord, createTask, login, openView, selectTeam, syncGroup } from '../support/index.js';
import { expectNoRetiredTerms } from '../support/terms.js';

/**
 * 停用词走查（ADMIN-US-228 AC#1、AC#8）：五个角色各走一遍团队空间的分区，页面与可访问名称里不出现停用说法；
 * 三个 Playwright 项目跑同一份文件。用户录入的内容（分支名、标题、记录值）不查。
 */

const roles: readonly Role[] = ['admin', 'merger', 'editor', 'reviewer', 'viewer'];

/** 走过这个角色能进的每个分区；成员与权限只有管理员有菜单项。 */
async function walk(page: Page, role: Role) {
  await expectNoRetiredTerms(page);
  for (const view of ['变更请求', '历史与审计', '通知'] as const) {
    await openView(page, view);
    await expectNoRetiredTerms(page);
  }
  if (role === 'admin') {
    await openView(page, '成员与权限');
    await expect(page.getByTestId('space-page')).toBeVisible();
    await expectNoRetiredTerms(page);
  }
  // 打开拉取与推送的停用说明（悬停提示与读屏描述都在可访问名称里）
  await expect(syncGroup(page)).toBeVisible();
  await expectNoRetiredTerms(page);
}

for (const role of roles)
  test(`停用词走查：${role} 走过空间的实体页、变更请求、历史与审计、通知（管理员另有成员与权限），没有停用说法（AC#1）`, async ({
    page
  }) => {
    const fixture = await roleFixture(page.request);
    await login(page, fixture.accounts[role]);
    await selectTeam(page, fixture.spaces.review.name);
    await walk(page, role);
  });

test('停用词走查：分支上有未推送的修改、芯片下拉与新建分支对话框、离线时，没有停用说法（AC#1）', async ({ page }) => {
  const fixture = await roleFixture(page.request);
  await login(page, fixture.accounts.editor);
  await selectTeam(page, fixture.spaces.review.name);
  await createTask(page, '走查');
  await createRecord(page, '资产分类', { 分类名: '走查的记录' });
  await expectNoRetiredTerms(page);
  await page.getByTestId('branch-chip').click();
  await expect(page.getByTestId('branch-menu')).toBeVisible();
  await expectNoRetiredTerms(page);
  await page.getByTestId('branch-new').click();
  await expect(page.getByTestId('branch-dialog')).toBeVisible();
  await expectNoRetiredTerms(page);
  await page.keyboard.press('Escape');
  await page.context().setOffline(true);
  await expect(syncGroup(page).getByTestId('sync-status')).toHaveText('离线');
  await expectNoRetiredTerms(page);
  await page.context().setOffline(false);
});
