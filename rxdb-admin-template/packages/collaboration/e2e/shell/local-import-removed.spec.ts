import { expect, test, type Page, type Request } from '@playwright/test';
import { roleFixture } from '../fixtures.js';
import { bilingual, editor, enterWorkbench, entityTab, expectList, login, logout, t } from '../support/index.js';

/**
 * 「从本机数据导入…」已移除（D-28，接替 ADMIN-US-239 AC#5～AC#8 与 ADMIN-US-240 AC#2 里的导入入口）：设备的本机数据里有记录时，
 * 工作台的实体页、实体空态与预览都没有导入入口，空态只说明如何新增；工作台里不出现本机数据的记录，本机数据照常。三个 Playwright
 * 项目跑同一份文件，中文与英文各一遍。移除之后不再有这几句文案的词条，所以按两种语言的原文直接核对。
 */

const importText = /从本机数据导入|Import from local data/;
const emptyState = (page: Page) => page.getByTestId('space-empty-state');

/** 页面上没有任何导入入口：按钮、空态里的入口、预览对话框与文案都不在。 */
async function expectNoImport(page: Page) {
  await expect(page.getByRole('button', { name: importText })).toHaveCount(0);
  await expect(page.getByTestId('space-empty-import')).toHaveCount(0);
  await expect(page.getByTestId('import-preview')).toHaveCount(0);
  await expect(page.locator('body')).not.toContainText(importText);
}

/** 在本机数据（`/local`）的分类页存一条本机记录。 */
async function localCategory(page: Page, name: string) {
  await page.goto('/local/entities/assets/AssetCategory');
  await page.getByRole('button', { name: t('+ 新增'), exact: true }).click();
  await page
    .getByRole('group', { name: t('分类名') })
    .getByRole('textbox')
    .fill(name);
  await page.getByRole('button', { name: t('保存'), exact: true }).click();
  await expect(page.getByRole('tab', { name: t('基本信息'), exact: true })).toHaveCount(0);
}

/** 本机数据实体页列表里的名称（本机数据子树没有工作台的实体导航，直接读表格）。 */
const localNames = (page: Page) =>
  page
    .getByTestId('entity-shell')
    .locator('canvas')
    .first()
    .evaluate(canvas => {
      const table = (canvas as HTMLCanvasElement & { __vtable__?: { records?: { name?: string }[] } }).__vtable__;
      return table?.records?.map(record => record.name) ?? [];
    });

/** 发往命令入口、带着 `text` 的请求（本机数据有没有被带上云端）。 */
function leaks(page: Page, text: string) {
  const sent: string[] = [];
  page.on('request', (request: Request) => {
    if (request.method() === 'POST' && request.url().includes('/commands') && request.postData()?.includes(text))
      sent.push(request.url());
  });
  return sent;
}

test(
  '「从本机数据导入」已移除（D-28）：本机数据里有记录的设备上，编辑者的实体页与实体空态都没有导入入口，空态只说明用「+ 新增」录入；首次进入、断网再恢复联网，全程没有自动导入或上传，工作台里没有本机数据的记录；只读成员同样没有入口；本机数据照常（ADMIN-US-239 AC#5、AC#7、AC#8）',
  bilingual,
  async ({ page }) => {
    const fixture = await roleFixture(page.request, 0, 'none');
    await login(page, fixture.accounts.editor, '/local/entities/assets/AssetCategory');
    await localCategory(page, '只在本机的分类');
    const sent = leaks(page, '只在本机的分类');
    await enterWorkbench(page);
    // 断网再恢复联网：不自动导入、不上传
    await page.context().setOffline(true);
    await page.waitForTimeout(1000);
    await page.context().setOffline(false);
    await page.waitForTimeout(2000);
    // 编辑者：没有记录的实体给出空态，只说明如何新增
    await entityTab(page, '资产分类');
    await expect(emptyState(page)).toContainText(t('这个实体还没有记录'));
    await expect(emptyState(page)).toContainText(t('可以用列表的「+ 新增」录入第一条'));
    await expect(emptyState(page).getByRole('button')).toHaveCount(0);
    await expectNoImport(page);
    await expectList(page, '资产分类', 'name', []);
    expect(sent).toEqual([]);
    // 代表页 /entities/assets/Asset 同样没有入口
    await page.goto('/entities/assets/Asset');
    await expect(editor(page).locator('canvas').first()).toBeVisible();
    await expectNoImport(page);
    // 本机数据照常：记录还在本机数据里
    await page.goto('/local/entities/assets/AssetCategory');
    await expect(page.getByTestId('local-data-banner')).toBeVisible();
    await expect.poll(() => localNames(page)).toContain('只在本机的分类');
    // 只读成员：本机库按账号隔离，编辑者那条在这里看不到，先在自己的本机数据里存一条（AC#7 的前置）；
    // 空态写明有编辑权的成员可以添加，没有动作，也没有导入入口
    await logout(page);
    await login(page, fixture.accounts.viewer, '/local/entities/assets/AssetCategory');
    await localCategory(page, '只读成员本机的分类');
    await expect.poll(() => localNames(page)).toContain('只读成员本机的分类');
    await enterWorkbench(page);
    await entityTab(page, '资产分类');
    await expect(emptyState(page)).toContainText(t('有编辑权的成员可以添加记录'));
    await expect(emptyState(page).getByRole('button')).toHaveCount(0);
    await expectNoImport(page);
  }
);
