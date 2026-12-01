import { expect, test, type Page } from '@playwright/test';
import { roleFixture } from '../fixtures.js';
import {
  branchChip,
  createRecord,
  createTask,
  editor,
  entityTab,
  expectList,
  fillField,
  login,
  openBranch,
  selectTeam
} from '../support/index.js';

/**
 * 本机一致性保护（ADMIN-US-250）的双标签页用例：同一账号在同一浏览器里开两个标签页，三个 Playwright 项目跑同一份文件（AC#15）。
 */

const gate = (page: Page) => page.getByTestId('space-gate');
const notice = (page: Page) => page.getByTestId('space-notice');

/** 两个标签页停在同一个空间的同一条分支「调价」上；另有一条分支「补货」。 */
async function twoTabs(page: Page) {
  const fixture = await roleFixture(page.request);
  await login(page, fixture.accounts.editor);
  await selectTeam(page, fixture.spaces.review.name);
  await createTask(page, '补货');
  await createTask(page, '调价');
  await createRecord(page, '资产分类', { 分类名: '调价上的修改' });
  const other = await page.context().newPage();
  await other.goto(page.url());
  await expect(branchChip(other)).toContainText('分支：调价', { timeout: 20_000 });
  return { other };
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
