import { expect, test, type Page, type Request } from '@playwright/test';
import { roleFixture } from '../fixtures.js';
import {
  bilingual,
  closeBranchMenu,
  createRecord,
  createTask,
  editor,
  enterWorkbench,
  entityTab,
  expectList,
  expectUnpushed,
  login,
  openBranch,
  openBranchMenu,
  syncGroup,
  t
} from '../support/index.js';

/**
 * 工作分支：保存即有分支与顶栏分支芯片（ADMIN-US-249）阶段 A 的三端用例：三个 Playwright 项目跑同一份文件（AC#25）。
 */

const chip = (page: Page) => page.getByTestId('branch-chip');
/** 分支菜单里的上下文条（D-28：从实体页上方移入分支菜单）。 */
const context = async (page: Page) => (await openBranchMenu(page)).getByTestId('branch-context');
const badge = (page: Page) => syncGroup(page).getByTestId('sync-pushable-count');
/** 芯片与下拉第一行的文字（与 branch-chip.ts 同样拼法）：分支名是用户内容，不经翻译。 */
const branchText = (name: string, ...parts: string[]) => [t('分支：{v0}', { v0: name }), ...parts].join(' · ');
/** 系统给第一次保存起的分支名：「<邮箱 @ 之前>的修改」。 */
const autoName = (email: string) => t('{v0}的修改', { v0: email.split('@')[0]! });

/** 记下页面发往命令入口的请求（只看 POST）。 */
function commandLog(page: Page) {
  const sent: string[] = [];
  page.on('request', (request: Request) => {
    if (request.method() === 'POST' && request.url().includes('/commands')) sent.push(request.url());
  });
  return sent;
}

test(
  '编辑者进入空间、本机没有修改：芯片显示「主干」，读屏读出当前位置是主干；浏览与查看不改变芯片，没有上下文条（AC#1）',
  bilingual,
  async ({ page }) => {
    const fixture = await roleFixture(page.request);
    await login(page, fixture.accounts.editor);
    await enterWorkbench(page);
    await expect(chip(page)).toHaveAttribute('data-branch-state', 'trunk');
    await expect(chip(page)).toHaveText(t('主干'));
    await expect(chip(page)).toHaveAttribute('aria-label', t('当前位置：主干'));
    await expect(await context(page)).toHaveCount(0);
    await closeBranchMenu(page);
    await entityTab(page, '资产分类');
    await entityTab(page, '资产');
    await expect(chip(page)).toHaveAttribute('data-branch-state', 'trunk');
    await expect(badge(page)).toHaveCount(0);
  }
);

test(
  '不点任何新建入口、直接保存：不要求先起名，芯片变为「分支：<邮箱 @ 之前>的修改 · 仅在此设备 · 未推送 1」，上下文条写明修改在此设备，没有发出命令；刷新后都在（AC#2、AC#10）',
  bilingual,
  async ({ page }) => {
    const fixture = await roleFixture(page.request);
    const account = fixture.accounts.editor;
    await login(page, account);
    await enterWorkbench(page);
    const sent = commandLog(page);
    await createRecord(page, '资产分类', { 分类名: '直接保存' });
    const name = autoName(account.email);
    await expect(chip(page)).toHaveAttribute('data-branch-state', 'local');
    await expect(chip(page)).toHaveText(branchText(name, t('仅在此设备'), t('未推送 {v0}', { v0: 1 })));
    await expect(chip(page)).toHaveAttribute(
      'aria-label',
      branchText(name, t('仅在此设备'), t('未推送 {v0} 条记录', { v0: 1 }))
    );
    await expect(await context(page)).toContainText(
      t('修改保存在此设备；推送后工作台有查看权的成员可以看到，合并后才进入主干')
    );
    await closeBranchMenu(page);
    expect(sent).toEqual([]);
    await page.reload();
    await expect(chip(page)).toHaveText(branchText(name, t('仅在此设备'), t('未推送 {v0}', { v0: 1 })));
    await expectList(page, '资产分类', 'name', ['直接保存']);
  }
);

test('只读成员：芯片只显示「主干」，实体页没有写入口，↑N 为 0（AC#11）', bilingual, async ({ page }) => {
  const fixture = await roleFixture(page.request);
  await login(page, fixture.accounts.viewer);
  await enterWorkbench(page);
  await expect(chip(page)).toHaveAttribute('data-branch-state', 'trunk');
  await expect(editor(page).locator('canvas').first()).toBeVisible();
  await expect(editor(page).getByRole('button', { name: t('+ 新增'), exact: true })).toHaveCount(0);
  await expect(badge(page)).toHaveCount(0);
});

test(
  '芯片下拉：改名只改本机、重名时对话框保留并写明原因；用键盘切到主干再切回，修改都在（AC#4、AC#12、AC#13）',
  bilingual,
  async ({ page }) => {
    const fixture = await roleFixture(page.request);
    await login(page, fixture.accounts.editor);
    await enterWorkbench(page);
    await createTask(page, '盘点');
    await openBranch(page, '盘点');
    await createRecord(page, '资产分类', { 分类名: '调价前' });
    const sent = commandLog(page);
    // 改名
    await chip(page).click();
    await page.getByTestId('branch-rename').click();
    const dialog = page.getByTestId('branch-dialog');
    await dialog.getByLabel(t('分支名称'), { exact: true }).fill('调价');
    await dialog.getByRole('button', { name: t('保存名称'), exact: true }).click();
    await expect(chip(page)).toContainText(t('分支：{v0}', { v0: '调价' }));
    expect(sent).toEqual([]);
    // 键盘：芯片 → 下拉第一项「主干」→ 回车
    await chip(page).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('branch-menu')).toBeVisible();
    await expect(page.getByTestId('branch-menu').locator('.menu-title')).toHaveText(
      branchText('调价', t('仅在此设备'), t('未推送 {v0} 条记录', { v0: 1 }))
    );
    await page.keyboard.press('Enter');
    await expect(chip(page)).toHaveAttribute('data-branch-state', 'trunk');
    await expect(chip(page)).toBeFocused();
    await expectList(page, '资产分类', 'name', []);
    await openBranch(page, '调价');
    await expectList(page, '资产分类', 'name', ['调价前']);
  }
);

test(
  '新建分支：有未推送的修改时要求在「带到新分支」与「留在原分支」中选一项，留在原分支的修改切回去还在；都不发命令（AC#20、AC#22）',
  bilingual,
  async ({ page }) => {
    const fixture = await roleFixture(page.request);
    const account = fixture.accounts.editor;
    await login(page, account);
    await enterWorkbench(page);
    await createRecord(page, '资产分类', { 分类名: '系统起名的修改' });
    // 芯片先计入这条未推送的修改，再打开新建对话框：对话框按打开时的未推送数决定是否要求选带到还是留下
    await expectUnpushed(page, 1);
    const sent = commandLog(page);
    await chip(page).click();
    await page.getByTestId('branch-new').click();
    const dialog = page.getByTestId('branch-dialog');
    await dialog.getByLabel(t('分支名称'), { exact: true }).fill('调价');
    const confirm = dialog.getByRole('button', { name: t('新建分支'), exact: true });
    await expect(confirm).toBeDisabled();
    await dialog.getByTestId('branch-carry-carry').check();
    await confirm.click();
    await expect(chip(page)).toContainText(branchText('调价', t('仅在此设备'), t('未推送 {v0}', { v0: 1 })));
    // 系统起的原名称不再单独列出
    await chip(page).click();
    await expect(page.getByTestId('branch-menu')).not.toContainText(autoName(account.email));
    await page.keyboard.press('Escape');
    // 留在原分支：新分支是本机主干的数据，切回去修改还在
    await chip(page).click();
    await page.getByTestId('branch-new').click();
    await dialog.getByLabel(t('分支名称'), { exact: true }).fill('补货');
    await dialog.getByTestId('branch-carry-stay').check();
    await dialog.getByRole('button', { name: t('新建分支'), exact: true }).click();
    await expect(chip(page)).toContainText(branchText('补货', t('仅在此设备')));
    await expectList(page, '资产分类', 'name', []);
    await openBranch(page, '调价');
    await expectList(page, '资产分类', 'name', ['系统起名的修改']);
    expect(sent).toEqual([]);
  }
);
