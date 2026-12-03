import { expect, test, type BrowserContext, type Page, type Request } from '@playwright/test';
import { testPointsKey } from '../../src/client/test-points.js';
import { roleFixture } from '../fixtures.js';
import {
  bilingual,
  editRecord,
  editor,
  enterWorkbench,
  expectList,
  login,
  logout,
  openView,
  syncGroup,
  t,
  uiLanguage
} from '../support/index.js';

/**
 * 从本机数据导入（ADMIN-US-239 步骤三：AC#5～AC#8）的三端用例，中文与英文各一遍（AC#13）。导入写进当前分支、不新建分支、不推送；
 * 预览比对当前分支，离线冷启动同样可用。分批与中途失败靠测试上限 `import-batch-size`（每批 1 条）与注入点 `import-batch` 观察。
 */

const preview = (page: Page) => page.getByTestId('import-preview');
const entityRows = (page: Page) => preview(page).getByTestId('import-preview-entity');
const confirm = (page: Page) => preview(page).getByTestId('import-preview-confirm');
const pushable = (page: Page) => syncGroup(page).getByTestId('sync-pushable-count');
const openImport = (page: Page) => page.getByRole('button', { name: t('从本机数据导入…'), exact: true }).click();

/** 在本机数据（`/local`）的分类页存几条本机记录。 */
async function localCategories(page: Page, names: readonly string[]) {
  await page.goto('/local/entities/assets/AssetCategory');
  for (const name of names) {
    await page.getByRole('button', { name: t('+ 新增'), exact: true }).click();
    await page
      .getByRole('group', { name: t('分类名') })
      .getByRole('textbox')
      .fill(name);
    await page.getByRole('button', { name: t('保存'), exact: true }).click();
    await expect(page.getByRole('tab', { name: t('基本信息'), exact: true })).toHaveCount(0);
  }
}

/** 发往命令入口的请求（推送、登记分支都经它）。 */
function commandLog(page: Page) {
  const sent: string[] = [];
  page.on('request', (request: Request) => {
    if (request.method() === 'POST' && request.url().includes('/commands')) sent.push(request.url());
  });
  return sent;
}

/** 每批 1 条；`import-batch` 停住时页面上 `data-import-batch` 记下停在第几批之后，`__releaseBatch()` 放行；`failAt` 那一批之后抛错。 */
async function batchesOfOne(context: BrowserContext, options: { hold: boolean; failAt?: number }) {
  await context.addInitScript(
    ({ key, hold, failAt }) => {
      let reached = 0;
      const waiting: (() => void)[] = [];
      Object.assign(globalThis, {
        __releaseBatch: () => waiting.splice(0).forEach(resolve => resolve()),
        [key]: {
          'import-batch-size': 1,
          'import-batch': () => {
            reached++;
            document.documentElement.dataset['importBatch'] = String(reached);
            if (reached === failAt) throw new Error('本机写入失败（注入）');
            if (!hold) return undefined;
            return new Promise<void>(resolve => waiting.push(resolve));
          }
        }
      });
    },
    { key: testPointsKey, hold: options.hold, failAt: options.failAt }
  );
}

test(
  '预览与确认（AC#5）：按实体列出将导入的条数，取消不改分支；确认后成为当前分支的修改、↑N 增量等于条数、不推送；同标识而内容不同的记录逐条或一次全部选覆盖或跳过，没选完不能确认；离线冷启动的预览同样可用；界面不出现「匿名」',
  bilingual,
  async ({ page }) => {
    const fixture = await roleFixture(page.request, 0, 'none');
    await login(page, fixture.accounts.editor, '/local/entities/assets/AssetCategory');
    await localCategories(page, ['本机的分类']);
    await enterWorkbench(page);
    const sent = commandLog(page);
    await openImport(page);
    await expect(entityRows(page)).toHaveCount(1);
    await expect(entityRows(page).first()).toHaveAttribute('data-entity', 'AssetCategory');
    await expect(entityRows(page).first()).toHaveAttribute('data-count', '1');
    await expect(entityRows(page).first()).toContainText(t('资产分类'));
    await expect(page.locator('body')).not.toContainText(uiLanguage() === 'zh' ? '匿名' : /anonymous/i);
    // 取消：分支与 ↑N 不变
    await preview(page)
      .getByRole('button', { name: t('取消'), exact: true })
      .click();
    await expect(preview(page)).toHaveCount(0);
    await expect(pushable(page)).toHaveCount(0);
    await openImport(page);
    await confirm(page).click();
    await expect(preview(page)).toHaveCount(0);
    await expectList(page, '资产分类', 'name', ['本机的分类']);
    await expect(pushable(page)).toHaveText('1');
    // 同标识而内容不同：在分支上改了它，本机数据里还是原样
    await editRecord(page, '资产分类', ['name', '本机的分类'], { 分类名: ['本机的分类', '分支上改过的分类'] });
    await openImport(page);
    const duplicate = preview(page).getByTestId('import-preview-duplicate');
    await expect(duplicate).toHaveCount(1);
    await expect(duplicate).toHaveAttribute('data-choice', '');
    await expect(confirm(page)).toBeDisabled();
    await duplicate.getByRole('button', { name: t('跳过'), exact: true }).click();
    await expect(duplicate).toHaveAttribute('data-choice', 'skip');
    await preview(page)
      .getByTestId('import-preview-choose-all')
      .getByRole('button', { name: t('全部覆盖'), exact: true })
      .click();
    await expect(duplicate).toHaveAttribute('data-choice', 'overwrite');
    await expect(entityRows(page).first()).toHaveAttribute('data-count', '1');
    await confirm(page).click();
    await expect(preview(page)).toHaveCount(0);
    await expectList(page, '资产分类', 'name', ['本机的分类']);
    expect(sent).toEqual([]);
    // 离线冷启动：本机数据里再存一条，等离线就绪后断网重开工作台，预览照样可用、标签相同
    await localCategories(page, ['离线导入的分类']);
    await enterWorkbench(page);
    await expect(page.locator('.collaboration')).toHaveAttribute('data-offline-ready', 'true', { timeout: 30_000 });
    const context = page.context();
    await context.setOffline(true);
    for (const open of context.pages()) await open.close();
    const offline = await context.newPage();
    await offline.goto('/entities/assets/AssetCategory');
    await expect(editor(offline).locator('canvas').first()).toBeVisible({ timeout: 20_000 });
    await openImport(offline);
    await expect(entityRows(offline).first()).toHaveAttribute('data-count', '1');
    await expect(entityRows(offline).first()).toContainText(t('资产分类'));
    await confirm(offline).click();
    await expect(preview(offline)).toHaveCount(0);
    await expectList(offline, '资产分类', 'name', ['本机的分类', '离线导入的分类']);
    await context.setOffline(false);
  }
);

test(
  '分批写入（AC#6）：预览写明分几批；写入时显示第几批、共几批与已导入的条数，另一个标签页被遮罩挡住；中途失败时写明已导入与剩余的条数，再导入一次只补剩余的、不重复；放弃修改把导入的记录一起撤回',
  bilingual,
  async ({ page }) => {
    const fixture = await roleFixture(page.request, 0, 'none');
    const context = page.context();
    await batchesOfOne(context, { hold: true, failAt: 2 });
    await login(page, fixture.accounts.editor, '/local/entities/assets/AssetCategory');
    await localCategories(page, ['批一', '批二', '批三']);
    await enterWorkbench(page);
    const other = await context.newPage();
    await other.goto(page.url());
    await enterWorkbench(other);
    await openImport(page);
    await expect(preview(page).getByTestId('import-preview-batches')).toContainText(
      t('将分 {v0} 批写入当前分支。', { v0: 3 })
    );
    await confirm(page).click();
    // 停在第一批之后：进度写明第 1 / 3 批，另一个标签页被遮罩挡住
    await expect(page.locator('html')).toHaveAttribute('data-import-batch', '1', { timeout: 15_000 });
    const progress = preview(page).getByTestId('import-progress');
    await expect(progress).toHaveAttribute('data-batch', '1');
    await expect(progress).toHaveAttribute('data-batches', '3');
    await expect(progress).toHaveAttribute('data-imported', '1');
    await expect(other.getByTestId('space-gate')).toHaveAttribute('data-reason', 'busy', { timeout: 10_000 });
    await expect(other.getByTestId('space-gate')).toContainText(t('另一个标签页正在从本机数据导入'));
    // 放行第一批之后的等待；第二批之后注入写入失败
    await page.evaluate(() => (globalThis as unknown as { __releaseBatch(): void }).__releaseBatch());
    await expect(progress).toHaveAttribute('data-state', 'failed', { timeout: 15_000 });
    await expect(progress).toContainText(
      t('导入没有完成：已导入 {v0} 条，剩余 {v1} 条。关闭后再导入一次，只补剩余的记录', { v0: 2, v1: 1 })
    );
    await preview(page)
      .getByRole('button', { name: t('取消'), exact: true })
      .click();
    await expect(other.getByTestId('space-gate')).toHaveCount(0, { timeout: 10_000 });
    // 再导入一次：只列剩余的 1 条，不要求逐条选择
    await openImport(page);
    await expect(entityRows(page).first()).toHaveAttribute('data-count', '1');
    await expect(preview(page).getByTestId('import-preview-duplicate')).toHaveCount(0);
    await confirm(page).click();
    await expect(preview(page)).toHaveCount(0);
    await expectList(page, '资产分类', 'name', ['批一', '批二', '批三']);
    await expect(pushable(page)).toHaveText('3');
    // 放弃修改：导入的记录一起撤回
    await openView(page, '我的修改');
    await page.getByTestId('my-changes-discard').click();
    await page.getByTestId('my-changes-discard-dialog').getByTestId('my-changes-discard-confirm').click();
    await expect(pushable(page)).toHaveCount(0);
    await expectList(page, '资产分类', 'name', []);
  }
);

test(
  '权限与不自动导入（AC#7、AC#8）：账号的本机数据里有记录，首次进入工作台、断网再恢复联网，全程不点导入：工作台里没有本机数据的记录、不发命令，本机数据照常；只读成员没有导入入口',
  bilingual,
  async ({ page }) => {
    const fixture = await roleFixture(page.request, 0, 'none');
    await login(page, fixture.accounts.editor, '/local/entities/assets/AssetCategory');
    await localCategories(page, ['只在本机的分类']);
    const sent = commandLog(page);
    await enterWorkbench(page);
    await page.context().setOffline(true);
    await page.waitForTimeout(1000);
    await page.context().setOffline(false);
    await page.waitForTimeout(2000);
    await expectList(page, '资产分类', 'name', []);
    expect(sent).toEqual([]);
    await page.goto('/local/entities/assets/AssetCategory');
    await expect(page.getByTestId('local-data-banner')).toBeVisible();
    await logout(page);
    await login(page, fixture.accounts.viewer);
    await enterWorkbench(page);
    await expect(editor(page).locator('canvas').first()).toBeVisible();
    await expect(page.getByRole('button', { name: t('从本机数据导入…'), exact: true })).toHaveCount(0);
  }
);
