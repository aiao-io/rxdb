import { expect, test } from '@playwright/test';
import {
  createAsset,
  createCategory,
  expectActionIcon,
  expectFilteredCount,
  expectListEmpty,
  expectListHasRows,
  fillField,
  openCreateDialog,
  resetE2eState,
  selectRelationOption
} from './e2e-utils.js';

/**
 * US-526 工作台闭环的组合验收（domain/ 目录硬约束的领域测试应用）：
 * 预置 schema → 导航 → 录入 / 编辑 / 筛选 → 刷新 / 重开持久化，
 * 以及加载、失败与空态的断言覆盖。
 */
test.describe('模型驱动数据工作台', () => {
  test.beforeEach(async ({ page }) => {
    await resetE2eState(page);
  });

  test('首页可选择打开工作台，刷新后仍可继续编辑已有数据', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: '打开工作台', exact: true }).click();
    await page.waitForURL('**/entities/assets/Asset');
    await page.getByTestId('admin-menu').getByRole('link', { name: '资产分类' }).click();
    await createCategory(page, '首页持久化分类');
    await page.goto('/');
    await page.reload();
    await page.getByRole('link', { name: '打开工作台', exact: true }).click();
    await page.getByTestId('admin-menu').getByRole('link', { name: '资产分类' }).click();
    const edit = await expectActionIcon(page, 'view-action');
    await page.mouse.click(edit.x, edit.y);
    await expect(page.getByRole('group', { name: '分类名' }).getByRole('textbox')).toHaveValue('首页持久化分类');
  });

  test('AC#1 导航只显示声明可见的实体，点击切换列表', async ({ page }) => {
    await page.goto('/entities');
    await page.waitForURL('**/entities/assets/Asset');
    const catalog = page.getByTestId('admin-menu');
    // 计数徽标会在适配器连接后并入链接文本（如「资产0」），用子串匹配而非全文精确匹配
    await expect(catalog.getByTestId('entity-nav-link')).toContainText(['资产', '资产分类', '维护记录']);
    await catalog.getByRole('link', { name: '资产分类' }).click();
    await page.waitForURL('**/entities/assets/AssetCategory');
  });

  test('移动端导航是抽屉：打开后选择菜单项跳转并自动收起，刷新后入口仍可用', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/backup');
    const menuToggle = page.getByTestId('admin-menu-toggle');
    const sidebar = page.getByTestId('admin-sidebar');
    await expect(menuToggle).toHaveAttribute('aria-expanded', 'false');
    await menuToggle.click();
    await expect(menuToggle).toHaveAttribute('aria-expanded', 'true');
    await sidebar.getByRole('link', { name: '资产分类' }).click();
    await page.waitForURL('**/entities/assets/AssetCategory');
    await expect(menuToggle).toHaveAttribute('aria-expanded', 'false');

    await page.reload();
    await menuToggle.click();
    await page.getByTestId('search-nav-link').click();
    await expect(page.getByTestId('search-input')).toBeVisible();
  });

  test('移动端点击遮罩收起导航抽屉', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/backup');
    const menuToggle = page.getByTestId('admin-menu-toggle');
    await menuToggle.click();
    await expect(menuToggle).toHaveAttribute('aria-expanded', 'true');
    // 抽屉占左侧 240px，点击右侧遮罩区域
    await page.mouse.click(340, 400);
    await expect(menuToggle).toHaveAttribute('aria-expanded', 'false');
  });

  test('搜索超过一页时可加载全部结果，更换查询重置分页', async ({ page }) => {
    await page.goto('/entities/assets/AssetCategory');
    for (let i = 1; i <= 21; i++) {
      await createCategory(page, `分页分类 ${i}`);
    }
    await createCategory(page, '唯一检索样本');
    await page.getByTestId('search-nav-link').click();
    const input = page.getByTestId('search-input');
    const results = page.getByTestId('search-result');
    const loadMore = page.getByRole('button', { name: '加载更多', exact: true });
    await input.fill('分页分类');
    await expect(results).toHaveCount(20);
    await loadMore.click();
    await expect(results).toHaveCount(21);
    await expect(loadMore).toHaveCount(0);

    await input.fill('唯一检索样本');
    await expect(results).toHaveCount(1);
    await expect(results).toContainText('唯一检索样本');
    await expect(loadMore).toHaveCount(0);
  });

  test('AC#3 空列表显示空态与录入引导', async ({ page }) => {
    await page.goto('/entities/assets/AssetCategory');
    await expectListEmpty(page);
    await expect(page.getByTestId('entity-empty-state')).toContainText('点击「+ 新增」开始录入第一条资产分类');
  });

  test('AC#4 缺少必填字段提交给出可读校验反馈，数据不入库', async ({ page }) => {
    await page.goto('/entities/assets/AssetCategory');
    await openCreateDialog(page);
    await page.getByRole('button', { name: '保存', exact: true }).click();
    await expect(page.getByText(/是必填项/)).toBeVisible();
    await expect(page.getByRole('tab', { name: '基本信息' })).toBeVisible();
    await page.getByRole('button', { name: '关闭' }).click();
    await expectListEmpty(page);
  });

  test('弹框尺寸随短表单内容变化，退出全屏后恢复', async ({ page }) => {
    const viewport = { width: 1920, height: 1200 };
    await page.setViewportSize(viewport);
    await page.goto('/entities/assets/AssetCategory');
    await openCreateDialog(page);
    const dialog = page.getByRole('dialog');
    const height = () => dialog.evaluate(el => el.getBoundingClientRect().height);
    const initialHeight = await height();
    expect(initialHeight).toBeLessThan(viewport.height / 2);

    await dialog.getByRole('button', { name: '保存', exact: true }).click();
    await expect(dialog.getByRole('alert')).toContainText('是必填项');
    await expect.poll(height).toBeGreaterThan(initialHeight);
    const expandedHeight = await height();

    await dialog.getByRole('button', { name: '全屏', exact: true }).click();
    await expect.poll(() => dialog.boundingBox()).toEqual({ x: 0, y: 0, ...viewport });
    await dialog.getByRole('button', { name: '退出全屏', exact: true }).click();
    await expect.poll(height).toBeCloseTo(expandedHeight, 0);
  });

  test('弹框尺寸适应缩小后的视口，长表单可滚动且操作按钮可见', async ({ page }) => {
    await page.goto('/entities/assets/Asset');
    await openCreateDialog(page);
    await page.setViewportSize({ width: 390, height: 400 });
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeInViewport({ ratio: 1 });
    const close = dialog.getByRole('button', { name: '关闭', exact: true });
    const save = dialog.getByRole('button', { name: '保存', exact: true });
    const category = dialog.getByRole('group', { name: '分类' });

    await expect(category).not.toBeInViewport({ ratio: 0.9 });
    await category.scrollIntoViewIfNeeded();
    await expect(category).toBeInViewport({ ratio: 0.9 });
    await expect(close).toBeInViewport({ ratio: 1 });
    await expect(save).toBeInViewport({ ratio: 1 });
  });

  test('AC#2/#5 录入关联实体、详情显示关联字段、编辑与删除', async ({ page }) => {
    await page.goto('/entities/assets/AssetCategory');
    await createCategory(page, '办公设备');
    // 保存成功 toast 短暂出现
    await expect(page.getByTestId('save-toast')).toBeVisible();
    await page.goto('/entities/assets/Asset');
    await createAsset(page, '笔记本', '办公设备');

    // 详情：查看对话框显示字段值与关联信息
    const view = await expectActionIcon(page, 'view-action', 1);
    await page.mouse.click(view.x, view.y);
    await expect(page.getByRole('tab', { name: '基本信息' })).toBeVisible();
    await expect(page.getByRole('group', { name: '名称' }).getByRole('textbox')).toHaveValue('笔记本');
    await page.getByRole('button', { name: '关闭' }).click();
    await expect(page.getByRole('tab', { name: '基本信息' })).toHaveCount(0);

    // 编辑：权限齐备时「查看」打开的就是 edit 模式（操作列没有独立编辑图标，与 Todo 同款）
    const edit = await expectActionIcon(page, 'view-action', 1);
    await page.mouse.click(edit.x, edit.y);
    await expect(page.getByRole('tab', { name: '基本信息' })).toBeVisible();
    // 记录异步灌入表单：等已有值出现再改，否则 fill 会撞在灌值中间，把新值接在旧值后面
    await expect(page.getByRole('group', { name: '名称' }).getByRole('textbox')).toHaveValue('笔记本');
    await fillField(page, '名称', '工作站');
    await page.getByRole('button', { name: '保存', exact: true }).click();
    await expect(page.getByRole('tab', { name: '基本信息' })).toHaveCount(0);

    const afterEdit = await expectActionIcon(page, 'view-action', 1);
    await page.mouse.click(afterEdit.x, afterEdit.y);
    await expect(page.getByRole('group', { name: '名称' }).getByRole('textbox')).toHaveValue('工作站');
    await page.getByRole('button', { name: '关闭' }).click();
    await expect(page.getByRole('tab', { name: '基本信息' })).toHaveCount(0);

    // 删除：确认弹层 → 行消失、回到空态
    const del = await expectActionIcon(page, 'delete-action', 1);
    await page.mouse.click(del.x, del.y);
    await expect(page.getByTestId('delete-confirm-submit')).toBeVisible();
    await page.getByTestId('delete-confirm-submit').click();
    await expectListEmpty(page);
  });

  test('删除仍被资产引用的分类：给出失败原因，分类保留', async ({ page }) => {
    await page.goto('/entities/assets/AssetCategory');
    await createCategory(page, '办公设备');
    await page.goto('/entities/assets/Asset');
    await createAsset(page, '笔记本', '办公设备');

    // 资产的「分类」是非空多对一，外键默认 RESTRICT：分类仍被引用时存储层拒绝删除
    await page.getByTestId('admin-menu').getByRole('link', { name: '资产分类' }).click();
    const del = await expectActionIcon(page, 'delete-action', 1);
    await page.mouse.click(del.x, del.y);
    await page.getByTestId('delete-confirm-submit').click();
    await expect(page.getByTestId('delete-error')).toContainText('删除失败');

    await page.reload();
    const view = await expectActionIcon(page, 'view-action', 1);
    await page.mouse.click(view.x, view.y);
    await expect(page.getByRole('group', { name: '分类名' }).getByRole('textbox')).toHaveValue('办公设备');
  });

  test('维护记录：日期选择器与必填关联校验（评审反馈回归）', async ({ page }) => {
    await page.goto('/entities/assets/AssetCategory');
    await createCategory(page, '办公设备');
    await page.goto('/entities/assets/Asset');
    await createAsset(page, '笔记本', '办公设备');
    await page.goto('/entities/assets/AssetEvent');

    // 必填关联：不选所属资产提交 → 表单层校验反馈，不打到数据库
    // （事项/日期/所属资产三条必填同时报错，取第一条断言）
    await openCreateDialog(page);
    await page.getByRole('button', { name: '保存', exact: true }).click();
    await expect(page.getByText(/是必填项/).first()).toBeVisible();
    await page.getByRole('button', { name: '关闭' }).click();

    // 日期选择器 + 关联选择：完整新建
    await openCreateDialog(page);
    await fillField(page, '事项', '更换电池');
    await page.getByRole('group', { name: '日期' }).locator('input[type="date"]').fill('2026-10-21');
    await selectRelationOption(page, '所属资产', '笔记本');
    await page.getByRole('button', { name: '保存', exact: true }).click();
    await expect(page.getByRole('tab', { name: '基本信息' })).toHaveCount(0);
    await expectListHasRows(page, { summary: '更换电池' });
  });

  test('空库下必填关联给出创建提示（评审反馈回归）', async ({ page }) => {
    await page.goto('/entities/assets/AssetEvent');
    await openCreateDialog(page);
    // 暂无资产可关联：下拉只有 (空)，提示先创建对应记录
    await expect(page.getByTestId('relation-empty-hint')).toContainText('暂无「所属资产」可选');
    await page.getByRole('button', { name: '关闭' }).click();
    await expect(page.getByRole('tab', { name: '基本信息' })).toHaveCount(0);
  });

  test('新增资产时打开标准分类新建弹窗并选中新分类', async ({ page }) => {
    await page.goto('/entities/assets/AssetCategory');
    await openCreateDialog(page);
    const dialogs = page.locator('.entity-detail-dialog');
    const title = await dialogs.first().getByText('新建资产分类', { exact: true }).innerText();
    await dialogs.first().getByRole('button', { name: '取消', exact: true }).click();

    await page.goto('/entities/assets/Asset');
    await openCreateDialog(page);
    const assetName = await fillField(page, '名称', '实验室打印机');
    const category = page.getByRole('group', { name: /^分类(?:\s*\*)?$/ });
    const create = category.getByRole('button', { name: '新建分类', exact: true });
    await expect(create).toHaveText('');
    await expect(create.locator('svg')).toBeVisible();
    const address = page.url();
    const sameRow = () =>
      category.evaluate(field => {
        const select = field.querySelector('select')?.getBoundingClientRect();
        const button = field.querySelector('button')?.getBoundingClientRect();
        if (!select || !button) return false;
        const selectCenter = select.top + select.height / 2;
        const buttonCenter = button.top + button.height / 2;
        return (
          Math.abs(selectCenter - buttonCenter) < 1 &&
          select.right <= button.left &&
          button.right <= field.getBoundingClientRect().right
        );
      });
    await expect.poll(sameRow).toBe(true);
    await page.setViewportSize({ width: 375, height: 812 });
    await expect.poll(sameRow).toBe(true);
    await page.setViewportSize({ width: 1280, height: 720 });

    await create.click();
    const categoryDialog = dialogs.filter({ has: page.getByText(title, { exact: true }) });
    await expect(categoryDialog).toBeVisible();
    await expect.poll(() => categoryDialog.evaluate(el => el.contains(document.activeElement))).toBe(true);
    const categoryName = categoryDialog.getByRole('group', { name: /分类名/ }).getByRole('textbox');
    const description = categoryDialog.getByRole('group', { name: '说明' }).getByRole('textbox');
    const saveCategory = categoryDialog.getByRole('button', { name: '保存', exact: true });
    await saveCategory.click();
    await expect(categoryName).toHaveAttribute('aria-invalid', 'true');
    await categoryName.fill('临时分类');
    await categoryName.press('Escape');
    await expect(categoryDialog).toBeHidden();
    await expect(create).toBeFocused();
    await expect(assetName).toHaveValue('实验室打印机');

    await create.click();
    await expect(categoryName).toBeEmpty();
    await categoryName.fill('打印设备');
    await categoryDialog.getByRole('tab', { name: '资产', exact: true }).click();
    const createChild = categoryDialog.getByRole('button', { name: '+ 新增', exact: true });
    await createChild.click();
    await expect(dialogs).toHaveCount(3);
    await page.keyboard.press('Escape');
    await expect(dialogs).toHaveCount(2);
    await expect(createChild).toBeFocused();
    await categoryDialog.getByRole('tab', { name: '基本信息' }).click();
    await expect(categoryName).toHaveValue('打印设备');
    await description.fill('打印及扫描设备');
    await saveCategory.click();
    await expect(categoryDialog).toBeHidden();
    await expect(category.locator('option:checked')).toHaveText('打印设备');
    await expect(assetName).toHaveValue('实验室打印机');
    await expect(page).toHaveURL(address);

    await create.click();
    await categoryName.fill('打印设备');
    await saveCategory.click();
    await expect(categoryDialog.getByText(/保存失败/)).toBeVisible();
    await expect(categoryName).toHaveValue('打印设备');
    await categoryDialog.getByRole('button', { name: '取消', exact: true }).click();
    await expect(categoryDialog).toBeHidden();
    await expect(category.locator('option:checked')).toHaveText('打印设备');

    const categorySelect = category.getByRole('combobox');
    await expect(categorySelect).toHaveValue(/\S+/);
    const categoryId = await categorySelect.inputValue();
    await page.getByRole('button', { name: '保存', exact: true }).click();
    await expect(page.getByRole('tab', { name: '基本信息' })).toHaveCount(0);
    await expectListHasRows(page, { name: '实验室打印机', categoryId });
    await page.reload();
    await expectListHasRows(page, { name: '实验室打印机', categoryId });
  });

  test('AC#6 查询筛选：按标量字段过滤', async ({ page }) => {
    await page.goto('/entities/assets/AssetCategory');
    await createCategory(page, '办公设备');
    await createCategory(page, '家具');
    await expectListHasRows(page, { name: '家具' });

    await page.getByRole('button', { name: '筛选' }).click();
    await page.getByRole('button', { name: '添加第一个条件' }).click();
    const rule = page.locator('.rxdb-query-rule').first();
    await rule.locator('button[popovertarget]').first().click();
    await page.locator('[role="treeitem"][id$="-item-name"]').click();
    await rule.locator('button[popovertarget]').nth(1).click();
    await page.locator('[role="option"][id$="-opt-contains"]').click();
    await rule.locator('input[placeholder="输入值"]').fill('办公');
    await page.getByRole('button', { name: '确定' }).click();
    await expectFilteredCount(page, 1);

    // 快捷清除筛选：工具栏一键还原
    await page.getByTestId('clear-filter').click();
    await expectListHasRows(page, { name: '家具' });
    await expect(page.getByText('2 条记录')).toHaveCount(0);
  });

  test('AC#6 查询筛选：通过关联分类名定位资产', async ({ page }) => {
    await page.goto('/entities/assets/AssetCategory');
    await createCategory(page, '办公设备');
    await createCategory(page, '家具');
    await page.goto('/entities/assets/Asset');
    await createAsset(page, '笔记本', '办公设备');
    await createAsset(page, '办公椅', '家具');

    await page.getByRole('button', { name: '筛选' }).click();
    await page.getByRole('button', { name: '添加第一个条件' }).click();
    const rule = page.locator('.rxdb-query-rule').first();
    await rule.locator('button[popovertarget]').first().click();
    await page.locator('[role="treeitem"][id$="-item-category"]').click();
    await page.locator('[role="treeitem"][id$="-item-category.name"]').click();
    await rule.locator('button[popovertarget]').nth(1).click();
    await page.locator('[role="option"][id$="-opt-contains"]').click();
    await rule.locator('input[placeholder="输入值"]').fill('办公');
    await page.getByRole('button', { name: '确定' }).click();
    await expectFilteredCount(page, 1);

    const view = await expectActionIcon(page, 'view-action');
    await page.mouse.click(view.x, view.y);
    await expect(page.getByRole('group', { name: '名称' }).getByRole('textbox')).toHaveValue('笔记本');
    await expect(page.getByRole('group', { name: '分类' }).locator('option:checked')).toHaveText('办公设备');
  });

  test('AC#7 刷新与关闭重开浏览器标签后数据仍在', async ({ page }) => {
    await page.goto('/entities/assets/AssetCategory');
    await createCategory(page, '办公设备');
    await expectListHasRows(page, { name: '办公设备' });
    await page.reload();
    await page.waitForURL('**/entities/assets/AssetCategory');
    const view = await expectActionIcon(page, 'view-action');
    await page.mouse.click(view.x, view.y);
    await expect(page.getByRole('group', { name: '分类名' }).getByRole('textbox')).toHaveValue('办公设备');
    await page.getByRole('button', { name: '关闭' }).click();

    const dbName = await page.evaluate(() => window.sessionStorage.getItem('__aiao_e2e_db_name__'));
    expect(dbName).toBeTruthy();
    const reopened = await page.context().newPage();
    await reopened.addInitScript(name => window.sessionStorage.setItem('__aiao_e2e_db_name__', name), dbName as string);
    await page.close();
    await reopened.goto('/entities/assets/AssetCategory');
    const persisted = await expectActionIcon(reopened, 'view-action');
    await reopened.mouse.click(persisted.x, persisted.y);
    await expect(reopened.getByRole('group', { name: '分类名' }).getByRole('textbox')).toHaveValue('办公设备');
  });

  test('AC#8 失败态：未注册实体给出可读失败提示', async ({ page }) => {
    await page.goto('/entities/assets/Unknown');
    await expect(page.getByTestId('entity-load-failed')).toBeVisible();
    await expect(page.getByTestId('entity-load-failed')).toContainText('加载失败');
  });
});
