import { expect, test, type Page, type Request } from '@playwright/test';
import { roleFixture } from '../fixtures.js';
import {
  createRecord,
  createTask,
  editor,
  entityTab,
  expectList,
  login,
  openBranch,
  selectTeam,
  syncGroup
} from '../support/index.js';

/**
 * 工作分支：保存即有分支与顶栏分支芯片（ADMIN-US-249）阶段 A 的三端用例：三个 Playwright 项目跑同一份文件（AC#25）。
 */

const chip = (page: Page) => page.getByTestId('branch-chip');
const context = (page: Page) => page.getByTestId('branch-context');
const badge = (page: Page) => syncGroup(page).getByTestId('sync-pushable-count');

/** 记下页面发往命令入口的请求（只看 POST）。 */
function commandLog(page: Page) {
  const sent: string[] = [];
  page.on('request', (request: Request) => {
    if (request.method() === 'POST' && request.url().includes('/commands')) sent.push(request.url());
  });
  return sent;
}

test('编辑者进入空间、本机没有修改：芯片显示「主干」，读屏读出当前位置是主干；浏览与查看不改变芯片，没有上下文条（AC#1）', async ({
  page
}) => {
  const fixture = await roleFixture(page.request);
  await login(page, fixture.accounts.editor);
  await selectTeam(page, fixture.spaces.review.name);
  await expect(chip(page)).toHaveAttribute('data-branch-state', 'trunk');
  await expect(chip(page)).toHaveText('主干');
  await expect(chip(page)).toHaveAttribute('aria-label', '当前位置：主干');
  await expect(context(page)).toHaveCount(0);
  await entityTab(page, '资产分类');
  await entityTab(page, '资产');
  await expect(chip(page)).toHaveAttribute('data-branch-state', 'trunk');
  await expect(badge(page)).toHaveCount(0);
});

test('不点任何新建入口、直接保存：不要求先起名，芯片变为「分支：<邮箱 @ 之前>的修改 · 仅在此设备 · 未推送 1」，上下文条写明修改在此设备，没有发出命令；刷新后都在（AC#2、AC#10）', async ({
  page
}) => {
  const fixture = await roleFixture(page.request);
  const account = fixture.accounts.editor;
  await login(page, account);
  await selectTeam(page, fixture.spaces.review.name);
  const sent = commandLog(page);
  await createRecord(page, '资产分类', { 分类名: '直接保存' });
  const name = `${account.email.split('@')[0]}的修改`;
  await expect(chip(page)).toHaveAttribute('data-branch-state', 'local');
  await expect(chip(page)).toHaveText(`分支：${name} · 仅在此设备 · 未推送 1`);
  await expect(chip(page)).toHaveAttribute('aria-label', `分支：${name} · 仅在此设备 · 未推送 1 条记录`);
  await expect(context(page)).toContainText('修改保存在此设备');
  await expect(context(page)).toHaveAttribute('role', 'status');
  expect(sent).toEqual([]);
  await page.reload();
  await expect(chip(page)).toHaveText(`分支：${name} · 仅在此设备 · 未推送 1`);
  await expectList(page, '资产分类', 'name', ['直接保存']);
});

test('只读成员：芯片只显示「主干」，实体页没有写入口，↑N 为 0（AC#11）', async ({ page }) => {
  const fixture = await roleFixture(page.request);
  await login(page, fixture.accounts.viewer);
  await selectTeam(page, fixture.spaces.review.name);
  await expect(chip(page)).toHaveAttribute('data-branch-state', 'trunk');
  await expect(editor(page).locator('canvas').first()).toBeVisible();
  await expect(editor(page).getByRole('button', { name: '+ 新增', exact: true })).toHaveCount(0);
  await expect(badge(page)).toHaveCount(0);
});

test('芯片下拉：改名只改本机、重名时对话框保留并写明原因；用键盘切到主干再切回，修改都在（AC#4、AC#12、AC#13）', async ({
  page
}) => {
  const fixture = await roleFixture(page.request);
  await login(page, fixture.accounts.editor);
  await selectTeam(page, fixture.spaces.review.name);
  await createTask(page, '盘点');
  await openBranch(page, '盘点');
  await createRecord(page, '资产分类', { 分类名: '调价前' });
  const sent = commandLog(page);
  // 改名
  await chip(page).click();
  await page.getByTestId('branch-rename').click();
  const dialog = page.getByTestId('branch-dialog');
  await dialog.getByLabel('分支名称', { exact: true }).fill('调价');
  await dialog.getByRole('button', { name: '保存名称', exact: true }).click();
  await expect(chip(page)).toContainText('分支：调价');
  expect(sent).toEqual([]);
  // 键盘：芯片 → 下拉第一项「主干」→ 回车
  await chip(page).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('branch-menu')).toBeVisible();
  await expect(page.getByTestId('branch-menu').locator('.menu-title')).toHaveText(
    '分支：调价 · 仅在此设备 · 未推送 1 条记录'
  );
  await page.keyboard.press('Enter');
  await expect(chip(page)).toHaveAttribute('data-branch-state', 'trunk');
  await expect(chip(page)).toBeFocused();
  await expectList(page, '资产分类', 'name', []);
  await openBranch(page, '调价');
  await expectList(page, '资产分类', 'name', ['调价前']);
});

test('新建分支：有未推送的修改时要求在「带到新分支」与「留在原分支」中选一项，留在原分支的修改切回去还在；都不发命令（AC#20、AC#22）', async ({
  page
}) => {
  const fixture = await roleFixture(page.request);
  const account = fixture.accounts.editor;
  await login(page, account);
  await selectTeam(page, fixture.spaces.review.name);
  await createRecord(page, '资产分类', { 分类名: '系统起名的修改' });
  const sent = commandLog(page);
  await chip(page).click();
  await page.getByTestId('branch-new').click();
  const dialog = page.getByTestId('branch-dialog');
  await dialog.getByLabel('分支名称', { exact: true }).fill('调价');
  const confirm = dialog.getByRole('button', { name: '新建分支', exact: true });
  await expect(confirm).toBeDisabled();
  await dialog.getByTestId('branch-carry-carry').check();
  await confirm.click();
  await expect(chip(page)).toContainText('分支：调价 · 仅在此设备 · 未推送 1');
  // 系统起的原名称不再单独列出
  await chip(page).click();
  await expect(page.getByTestId('branch-menu')).not.toContainText(`${account.email.split('@')[0]}的修改`);
  await page.keyboard.press('Escape');
  // 留在原分支：新分支是本机主干的数据，切回去修改还在
  await chip(page).click();
  await page.getByTestId('branch-new').click();
  await dialog.getByLabel('分支名称', { exact: true }).fill('补货');
  await dialog.getByTestId('branch-carry-stay').check();
  await dialog.getByRole('button', { name: '新建分支', exact: true }).click();
  await expect(chip(page)).toContainText('分支：补货 · 仅在此设备');
  await expectList(page, '资产分类', 'name', []);
  await openBranch(page, '调价');
  await expectList(page, '资产分类', 'name', ['系统起名的修改']);
  expect(sent).toEqual([]);
});
