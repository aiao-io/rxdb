import { expect, test, type Page } from '@playwright/test';
import { roleFixture } from '../fixtures.js';
import {
  bilingual,
  branchChip,
  createPr,
  createRecord,
  createTask,
  editor,
  enterWorkbench,
  entityTab,
  expectList,
  expectUnpushed,
  fillField,
  login,
  openBranch,
  openPr,
  pullBranch,
  pushBranch,
  syncAction,
  t,
  unsavedInput
} from '../support/index.js';

/**
 * 工作分支（ADMIN-US-249）切换与新建前的拦截：三个 Playwright 项目跑同一份文件（AC#25）。
 */

const unsavedNotice = (page: Page) =>
  page.getByText(t('先在编辑界面里保存或取消未保存的输入'), { exact: true }).first();
const formInput = (page: Page) =>
  page.getByRole('group', { name: new RegExp(`^${t('分类名')}( \\*)?$`) }).locator('input');
/** 芯片下拉里的「主干」那一项。 */
const trunkItem = (page: Page) =>
  page
    .getByTestId('branch-menu')
    .getByTestId('branch-menu-item')
    .filter({ hasText: new RegExp(`^${t('主干')}$`) });

test(
  '实体表单里有未保存的输入：在芯片下拉里切换分支与「新建分支…」都被拦下，位置不变，焦点回到表单、输入原样；取消后可以切换（AC#19）',
  bilingual,
  async ({ page }) => {
    const fixture = await roleFixture(page.request);
    await login(page, fixture.accounts.editor);
    await enterWorkbench(page);
    await createTask(page, '调价');
    await entityTab(page, '资产分类');
    await editor(page)
      .getByRole('button', { name: t('+ 新增'), exact: true })
      .click();
    await fillField(page, '分类名', '没保存的分类');
    await expect(unsavedInput(page)).toBeVisible();
    // 对话框是模态的：鼠标点不到顶栏，这里直接派发点击
    await branchChip(page).dispatchEvent('click');
    await trunkItem(page).dispatchEvent('click');
    await expect(unsavedNotice(page)).toBeVisible();
    await expect(branchChip(page)).toContainText(t('分支：{v0}', { v0: '调价' }));
    await expect(formInput(page)).toBeFocused();
    await expect(formInput(page)).toHaveValue('没保存的分类');
    await branchChip(page).dispatchEvent('click');
    await page.getByTestId('branch-new').dispatchEvent('click');
    await expect(page.getByTestId('branch-dialog')).toHaveCount(0);
    await expect(branchChip(page)).toContainText(t('分支：{v0}', { v0: '调价' }));
    await expect(formInput(page)).toBeFocused();
    await expect(formInput(page)).toHaveValue('没保存的分类');
    // 取消输入之后切换成功
    await page.getByRole('button', { name: t('取消'), exact: true }).click();
    await expect(unsavedInput(page)).toHaveCount(0);
    await branchChip(page).click();
    await trunkItem(page).click();
    await expect(branchChip(page)).toHaveAttribute('data-branch-state', 'trunk');
  }
);

test(
  '分支的变更请求被别人合并、本机拉取之后：芯片标「已合并」，推送停用并读出原因与出路，上下文条写明不能再推送；切到主干再切回，未推送的修改还在（AC#17）',
  bilingual,
  async ({ page, browser, baseURL }) => {
    const fixture = await roleFixture(page.request, 0, 'none');
    await login(page, fixture.accounts.editor);
    await enterWorkbench(page);
    await createTask(page, '乙');
    await createRecord(page, '资产分类', { 分类名: '已推送的' });
    await pushBranch(page);
    await createPr(page);
    await page.getByRole('button', { name: t('送审'), exact: true }).click();
    await expect(
      page.getByTestId('space-page').getByRole('button', { name: `乙 · ${t('待审核')}`, exact: true })
    ).toBeVisible();
    await createRecord(page, '资产分类', { 分类名: '未推送的' });
    await expectUnpushed(page, 1);
    // 合并者在另一个上下文里合并它
    const context = await browser.newContext({ baseURL });
    const merger = await context.newPage();
    await login(merger, fixture.accounts.merger);
    await enterWorkbench(merger);
    await openPr(merger, `乙 · ${t('待审核')}`);
    await merger.getByRole('button', { name: t('生成合并预览并检查'), exact: true }).click();
    await expect(
      merger.getByText(t('未解决冲突：{v0} · 检查错误：{v1}', { v0: 0, v1: 0 }), { exact: true })
    ).toBeVisible();
    await merger.getByRole('button', { name: t('合并到主干'), exact: true }).click();
    await expect(
      merger.getByTestId('space-page').getByRole('button', { name: `乙 · ${t('已合并')}`, exact: true })
    ).toBeVisible();
    await context.close();
    await pullBranch(page);
    await expect(branchChip(page)).toHaveAttribute('data-branch-state', 'merged', { timeout: 30_000 });
    await expect(branchChip(page)).toContainText(t('已合并'));
    const push = syncAction(page);
    await expect(push).toHaveAttribute('data-action', 'push');
    await expect(push).toHaveAttribute('aria-disabled', 'true');
    await expect(push).toHaveAttribute('title', new RegExp(t('此分支已合并，不能再推送')));
    await expect(page.getByTestId('branch-context')).toContainText(t('此分支已合并，不能再推送'));
    await branchChip(page).click();
    await trunkItem(page).click();
    await expect(branchChip(page)).toHaveAttribute('data-branch-state', 'trunk');
    await openBranch(page, '乙');
    await expectUnpushed(page, 1);
    await expectList(page, '资产分类', 'name', ['已推送的', '未推送的']);
  }
);
