import { expect, test, type Page } from '@playwright/test';
import {
  chooseLocale,
  createCategory,
  expectActionIcon,
  expectListHasRows,
  expectStoredPreferences,
  openPreferences,
  resetE2eState
} from './e2e-utils.js';

const DB_NAME_KEY = '__aiao_e2e_db_name__';

async function setLocale(page: Page, locale: 'zh-Hans' | 'en'): Promise<void> {
  // 语言部件默认不在顶栏（D-26）：经偏好抽屉的语言选择切换
  await chooseLocale(page, locale);
  await expectStoredPreferences(page, { app: { locale } });
}

async function shareDatabase(source: Page, target: Page): Promise<void> {
  const dbName = await source.evaluate(key => sessionStorage.getItem(key) ?? localStorage.getItem(key), DB_NAME_KEY);
  if (dbName === null) throw new Error('e2e 隔离库名缺失');
  await target.addInitScript(
    ({ key, dbName }) => {
      sessionStorage.setItem(key, dbName);
      localStorage.setItem(key, dbName);
    },
    { key: DB_NAME_KEY, dbName }
  );
}

async function tableHeaders(page: Page): Promise<string[]> {
  return page
    .getByTestId('entity-shell')
    .locator('canvas')
    .first()
    .evaluate(element => {
      interface TableLike {
        columns: Array<{ title?: string }>;
      }
      return (element as unknown as { __vtable__: TableLike }).__vtable__.columns.map(column => column.title ?? '');
    });
}

async function categorySnapshot(page: Page, locale: string) {
  return page
    .getByTestId('entity-shell')
    .locator('canvas')
    .first()
    .evaluate((element, locale) => {
      interface TableLike {
        records: Array<Record<string, unknown>>;
        colCount: number;
        getHeaderField(col: number, row: number): unknown;
        getCellValue(col: number, row: number): unknown;
      }
      const table = (element as unknown as { __vtable__: TableLike }).__vtable__;
      const record = table.records[0];
      const column = Array.from({ length: table.colCount }, (_, index) => index).find(
        index => table.getHeaderField(index, 0) === 'createdAt'
      );
      if (!record || column === undefined) throw new Error('分类记录或创建时间列缺失');
      return {
        record: JSON.stringify(record),
        displayed: String(table.getCellValue(column, 1)),
        expected: new Intl.DateTimeFormat(locale, {
          year: 'numeric',
          month: 'numeric',
          day: 'numeric',
          hour: 'numeric',
          minute: 'numeric',
          second: 'numeric'
        }).format(new Date(record['createdAt'] as string))
      };
    }, locale);
}

async function downloadBackup(page: Page): Promise<string> {
  const downloading = page.waitForEvent('download');
  await page.getByTestId('backup-start').click();
  const download = await downloading;
  const archive = await download.path();
  if (archive === null) throw new Error('备份下载文件缺失');
  return archive;
}

test.describe('英文浏览器的语言偏好', () => {
  test.use({ locale: 'en-US' });

  test('首次访问跟随浏览器，保存中文后刷新，清除后恢复英文', async ({ page }) => {
    await resetE2eState(page);
    await page.goto('/local');
    const language = page.locator('html');
    const description = page.locator('meta[name="description"]');
    const englishHeading = page.getByRole('heading', { name: 'Get started with your workbench', exact: true });
    const englishDescription =
      'A local-first, model-driven RxDB workbench for creating, editing, filtering, backing up and restoring data.';
    await expect(englishHeading).toBeVisible();
    await expect(language).toHaveAttribute('lang', 'en');
    await expect(page).toHaveTitle('Model-driven data workbench');
    await expect(description).toHaveAttribute('content', englishDescription);

    await setLocale(page, 'zh-Hans');
    await page.reload();
    await expect(page.getByRole('heading', { name: '开始使用工作台', exact: true })).toBeVisible();
    await expect(language).toHaveAttribute('lang', 'zh-Hans');
    await expect(page).toHaveTitle('模型驱动数据工作台');
    await expect(description).toHaveAttribute('content', /模型驱动本地数据工作台/);

    const drawer = await openPreferences(page);
    await drawer.getByTestId('pref-tab-general').click();
    await drawer.getByTestId('pref-app.locale').selectOption('');
    await expect(language).toHaveAttribute('lang', 'en');
    await expectStoredPreferences(page, null);
    await page.reload();
    await expect(englishHeading).toBeVisible();
    await expect(language).toHaveAttribute('lang', 'en');
    await expect(page).toHaveTitle('Model-driven data workbench');
    await expect(description).toHaveAttribute('content', englishDescription);
  });
});

test.describe('工作台完整国际化', () => {
  test.beforeEach(async ({ page }) => {
    await resetE2eState(page);
  });

  test('同一语言切换更新首页、品牌、导航、模型字段和扩展偏好', async ({ page }) => {
    await page.goto('/local');
    await expect(page.getByRole('heading', { name: '开始使用工作台', exact: true })).toBeVisible();
    const origin = await page.evaluate(() => performance.timeOrigin);
    await setLocale(page, 'en');
    await expect(page.getByRole('heading', { name: 'Get started with your workbench' })).toBeVisible();
    await expect(page).toHaveTitle('Model-driven data workbench');
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      'content',
      'A local-first, model-driven RxDB workbench for creating, editing, filtering, backing up and restoring data.'
    );
    await expect(page.getByRole('link', { name: 'Workbench', exact: true })).toBeVisible();
    await expect(page.getByTestId('admin-menu').getByRole('link', { name: 'Asset categories' })).toBeVisible();
    await expect(page.getByTestId('backup-nav-link')).toContainText('Backup / Restore');
    expect(await page.evaluate(() => performance.timeOrigin)).toBe(origin);

    const drawer = await openPreferences(page);
    await expect(drawer.getByRole('heading', { name: 'Preferences', exact: true })).toBeVisible();
    await drawer.getByTestId('pref-tab-extension').click();
    await expect(drawer.getByTestId('pref-extension.searchPageSize')).toHaveValue('20');
    await expect(drawer).toContainText('Results per page');
    await expect(drawer).not.toContainText('全文搜索每页条数');
    await page.keyboard.press('Escape');

    await page.getByTestId('admin-menu').getByRole('link', { name: 'Asset categories' }).click();
    await expect(page.getByTestId('entity-empty-state')).toContainText('Asset categories');
    await page.getByRole('button', { name: '+ New', exact: true }).click();
    await expect(page.getByRole('tab', { name: 'Basic information', exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Save', exact: true }).click();
    await expect(page.getByText('Category name is required', { exact: true })).toBeVisible();
    await page.getByRole('group', { name: 'Category name' }).getByRole('textbox').fill('办公设备');
    await expect(page.getByRole('group', { name: 'Description', exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Save', exact: true }).click();
    await expect(page.getByRole('tab', { name: 'Basic information', exact: true })).toHaveCount(0);
    await expect
      .poll(() => tableHeaders(page))
      .toEqual(expect.arrayContaining(['Category name', 'Description', 'Actions']));
    await expect(async () => {
      const snapshot = await categorySnapshot(page, 'en');
      expect(snapshot.displayed).toBe(snapshot.expected);
    }).toPass({ timeout: 5000 });
    const originalRecord = (await categorySnapshot(page, 'en')).record;
    await setLocale(page, 'zh-Hans');
    await expect(async () => {
      const snapshot = await categorySnapshot(page, 'zh-Hans');
      expect(snapshot.displayed).toBe(snapshot.expected);
      expect(snapshot.record).toBe(originalRecord);
    }).toPass({ timeout: 5000 });
    await setLocale(page, 'en');

    await page.getByRole('button', { name: 'Filter', exact: true }).click();
    await page.getByRole('button', { name: 'Add the first condition', exact: true }).click();
    await page.locator('.rxdb-query-rule').first().locator('button[data-rxdb-query-picker]').first().click();
    await expect(page.locator('[role="treeitem"][data-rxdb-field="name"]')).toContainText('Category name');
    await page.locator('[role="treeitem"][data-rxdb-field="name"]').click();
    await page.keyboard.press('Escape');
    // 筛选弹层打开时整页是 inert：选择器关掉之后，弹层本身也要关掉才能点导航
    const filterDialog = page.getByRole('dialog', { name: 'Filter', exact: true });
    if (await filterDialog.isVisible()) await page.keyboard.press('Escape');
    await expect(filterDialog).toBeHidden();

    await page.getByTestId('search-nav-link').click();
    await page.getByTestId('search-input').fill('办公设备');
    await expect(page.getByTestId('search-result')).toHaveCount(1);
    await expect(page.getByTestId('search-result')).toContainText('Asset categories · Category name');
    await expect(page.getByTestId('search-result')).toContainText('办公设备');

    await page.keyboard.press('ControlOrMeta+k');
    await page.getByTestId('admin-palette-input').fill('办公设备');
    await expect(
      page.getByRole('group', { name: 'Records', exact: true }).getByTestId('admin-palette-option')
    ).toContainText('Asset categories · Category name');
    await page.keyboard.press('Escape');

    await page.getByTestId('admin-menu').getByRole('link', { name: 'Assets' }).click();
    await page.getByRole('button', { name: '+ New', exact: true }).click();
    await expect(page.getByRole('group', { name: 'Name' })).toBeVisible();
    // 关联下拉是自绘列表框：触发器只显示已选项（新建时为空），候选项要展开后才在页面里
    const category = page.getByRole('group', { name: 'Category' }).getByRole('combobox');
    await category.click();
    await expect(page.getByRole('option', { name: '办公设备' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('group', { name: 'Status', exact: true }).getByRole('textbox')).toHaveValue('在用');
  });

  test('搜索与既有页签即时翻译，刷新后保留语言', async ({ page }) => {
    await page.goto('/local/search');
    await expect(page.getByTestId('admin-tabbar')).toContainText('搜索');
    await page.getByTestId('backup-nav-link').click();
    await expect(page.getByTestId('admin-tabbar')).toContainText('备份 / 恢复');
    await setLocale(page, 'en');
    await expect(page.getByTestId('admin-tabbar')).toContainText('Search');
    await expect(page.getByTestId('admin-tabbar')).toContainText('Backup / Restore');
    await expect(page.getByTestId('admin-tabbar')).not.toContainText('备份 / 恢复');
    await expect(page.getByRole('heading', { name: 'Backup', exact: true })).toBeVisible();
    await expect(page.getByTestId('restore-input')).toHaveAttribute('aria-label', 'Choose a backup archive');

    await page.getByTestId('search-nav-link').click();
    await expect(page.getByTestId('search-input')).toHaveAttribute(
      'placeholder',
      'Search categories, assets, and maintenance records…'
    );
    await page.getByTestId('search-input').fill('no-such-workbench-record');
    await expect(page.getByTestId('search-results')).toContainText('No matching results');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.getByTestId('search-input')).toHaveAttribute(
      'placeholder',
      'Search categories, assets, and maintenance records…'
    );
    await setLocale(page, 'zh-Hans');
    await expect(page.getByTestId('admin-tabbar')).toContainText('搜索');
    await expect(page.getByTestId('admin-tabbar')).toContainText('备份 / 恢复');
    await expect(page).toHaveTitle('搜索 · 工作台');
    await page.goto('/local/entities/assets/Unknown');
    await setLocale(page, 'en');
    await expect(page.getByTestId('entity-load-failed')).toContainText('Loading failed');
    await expect(page.getByTestId('entity-load-failed')).toContainText('Entity assets/Unknown was not found.');
  });

  test('跨标签切换更新已打开的表单和标签，保留输入内容和关联选择', async ({ page, context }) => {
    await page.goto('/local/entities/assets/AssetCategory');
    await createCategory(page, '跨标签分类');
    await setLocale(page, 'en');
    const second = await context.newPage();
    await shareDatabase(page, second);
    await second.goto('/local/entities/assets/Asset');
    await expect(second.locator('html')).toHaveAttribute('lang', 'en');
    await second.getByRole('button', { name: '+ New', exact: true }).click();
    await second.getByRole('group', { name: 'Name' }).getByRole('textbox').fill('Untranslated user content');
    await second.getByRole('group', { name: 'Category' }).getByRole('combobox').click();
    await second.getByRole('option', { name: '跨标签分类', exact: true }).click();

    await setLocale(page, 'zh-Hans');
    await expect(second.locator('html')).toHaveAttribute('lang', 'zh-Hans');
    await expect(second.getByRole('button', { name: '保存', exact: true })).toBeVisible();
    await expect(second.getByRole('tab', { name: '基本信息', exact: true })).toBeVisible();
    await expect(second.getByRole('group', { name: '名称' }).getByRole('textbox')).toHaveValue(
      'Untranslated user content'
    );
    await expect(second.getByRole('group', { name: '分类' }).getByRole('combobox')).toHaveText('跨标签分类');
    await expect(second.getByRole('group', { name: '状态', exact: true }).getByRole('textbox')).toHaveValue('在用');
    await expect(second.getByTestId('admin-tabbar')).toContainText('资产');
    await second.close();
  });

  test('已有恢复错误在切换语言后重新翻译', async ({ page }) => {
    await page.goto('/local/backup');
    await setLocale(page, 'en');
    await page.getByTestId('restore-input').setInputFiles({
      name: 'corrupt.rxdb-backup',
      mimeType: 'application/octet-stream',
      buffer: Buffer.from('not a workbench backup')
    });
    await expect(page.getByTestId('restore-result').getByRole('alert')).toHaveText(
      'The archive is damaged or is not a valid workbench backup.'
    );
    await setLocale(page, 'zh-Hans');
    await expect(page.getByTestId('restore-result').getByRole('alert')).toContainText('归档文件损坏');
  });

  test('首页切换语言并刷新后仍可向空工作台恢复备份', async ({ page, browser }) => {
    await page.goto('/local/entities/assets/AssetCategory');
    await createCategory(page, '恢复后保留的中文内容');
    await page.goto('/local/backup');
    const archive = await downloadBackup(page);
    // 全新的浏览器上下文也要带上登录状态：全站都要登录
    const freshContext = await browser.newContext({ storageState: process.env['ADMIN_E2E_AUTH_STATE'] });
    const fresh = await freshContext.newPage();
    try {
      await resetE2eState(fresh);
      await fresh.goto('/local');
      await setLocale(fresh, 'en');
      await fresh.reload();
      await expect(fresh.locator('html')).toHaveAttribute('lang', 'en');
      await fresh.getByRole('link', { name: 'Restore from backup', exact: true }).click();
      await fresh.getByTestId('restore-input').setInputFiles(archive);
      await expect(fresh.getByTestId('restore-result')).toContainText('Restore complete');
      await fresh.getByTestId('admin-menu').getByRole('link', { name: 'Asset categories' }).click();
      await expect(fresh.getByRole('button', { name: '+ New', exact: true })).toBeVisible();
      await expect(fresh.getByTestId('entity-empty-state')).toHaveCount(0);
      await expect.poll(() => tableHeaders(fresh)).toEqual(expect.arrayContaining(['Category name', 'Actions']));
      await expectListHasRows(fresh, { name: '恢复后保留的中文内容' });
      const edit = await expectActionIcon(fresh, 'view-action');
      await fresh.mouse.click(edit.x, edit.y);
      // 记录是异步灌进表单的：先等原值出现再改，否则填值会撞在灌值中间（拼成「原值 + 新值」）
      const categoryName = fresh.getByRole('group', { name: 'Category name' }).getByRole('textbox');
      await expect(categoryName).toHaveValue('恢复后保留的中文内容');
      await categoryName.fill('恢复后继续编辑');
      await fresh.getByRole('button', { name: 'Save', exact: true }).click();
      await expect(fresh.getByRole('tab', { name: 'Basic information', exact: true })).toHaveCount(0);
      await expect(fresh.getByTestId('save-toast')).toContainText('Saved');
      await expectListHasRows(fresh, { name: '恢复后继续编辑' });
      await fresh.reload();
      await expectListHasRows(fresh, { name: '恢复后继续编辑' });
    } finally {
      await freshContext.close();
    }
  });
});
