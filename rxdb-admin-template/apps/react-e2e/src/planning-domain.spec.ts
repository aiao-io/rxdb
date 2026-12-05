import { expect, test, type Page } from '@playwright/test';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  backupToFile,
  expectActionIcon,
  expectFilteredCount,
  expectListHasRows,
  fillField,
  freshContextPage,
  openCreateDialog,
  resetE2eState,
  selectRelationOption
} from './e2e-utils.js';

/**
 * ADMIN-US-101（D-13）：资产样例之外的第二组业务——planning 夹具（项目 → 里程碑，命名空间 `planning`）——按同一条路径接入后，
 * 导航、列表、表单、关联筛选、搜索与命令面板、Dashboard、刷新重开与备份恢复都贯通；默认资产的回归由其余用例覆盖。
 */

/** 经「+ 新增」对话框落一个项目。 */
async function createProject(page: Page, title: string): Promise<void> {
  await openCreateDialog(page);
  await fillField(page, '项目名', title);
  await page.getByRole('button', { name: '保存', exact: true }).click();
  await expect(page.getByRole('tab', { name: '基本信息' })).toHaveCount(0);
}

/** 经「+ 新增」对话框落一个里程碑（所属项目是必填的关联选择）。 */
async function createMilestone(page: Page, label: string, project: string): Promise<void> {
  await openCreateDialog(page);
  await fillField(page, '名称', label);
  await selectRelationOption(page, '项目', project);
  await page.getByRole('button', { name: '保存', exact: true }).click();
  await expect(page.getByRole('tab', { name: '基本信息' })).toHaveCount(0);
}

/** 两个项目、各一个里程碑。 */
async function seedPlanning(page: Page): Promise<void> {
  await page.goto('/local/entities/planning/Project');
  await createProject(page, '星河改版');
  await createProject(page, '极光迁移');
  await page.goto('/local/entities/planning/Milestone');
  await createMilestone(page, '灰度上线', '星河改版');
  await createMilestone(page, '数据割接', '极光迁移');
}

test.describe('第二组业务：planning 夹具（ADMIN-US-101）', () => {
  test.beforeEach(async ({ page }) => {
    await resetE2eState(page);
  });

  test('AC#1 导航给出非 assets 命名空间的实体、不暴露系统实体；列表、表单与关联筛选可用', async ({ page }) => {
    await page.goto('/local/entities/planning/Project');
    const catalog = page.getByTestId('admin-menu');
    // 计数徽标在适配器连接后并入链接文本（如「项目0」），按子串匹配；导航里只有业务实体，没有 rxdb 命名空间的系统实体
    await expect(catalog.getByTestId('entity-nav-link')).toHaveCount(5);
    await expect(catalog.getByTestId('entity-nav-link')).toContainText([
      '资产',
      '资产分类',
      '维护记录',
      '里程碑',
      '项目'
    ]);
    await seedPlanning(page);
    await expectListHasRows(page, { name: '灰度上线' });

    // 详情显示关联字段的值：里程碑的所属项目
    const view = await expectActionIcon(page, 'view-action');
    await page.mouse.click(view.x, view.y);
    await expect(page.getByRole('group', { name: '名称' }).getByRole('textbox')).toHaveValue(/灰度上线|数据割接/);
    await expect(page.getByRole('group', { name: '项目' }).getByRole('combobox')).toHaveText(/星河改版|极光迁移/);
    await page.getByRole('button', { name: '关闭' }).click();

    // 关联筛选：按所属项目的项目名定位里程碑
    await page.getByRole('button', { name: '筛选' }).click();
    await page.getByRole('button', { name: '添加第一个条件' }).click();
    const rule = page.locator('.rxdb-query-rule').first();
    await rule.locator('button[data-rxdb-query-picker]').first().click();
    await page.locator('[role="treeitem"][data-rxdb-field="project"]').click();
    await page.locator('[role="treeitem"][data-rxdb-field="project.name"]').click();
    await rule.locator('button[data-rxdb-query-picker]').nth(1).click();
    await page.locator('[role="option"][data-rxdb-option="contains"]').click();
    await rule.locator('input[placeholder="输入值"]').fill('极光');
    await page.getByRole('button', { name: '确定' }).click();
    await expectFilteredCount(page, 1);
    const filtered = await expectActionIcon(page, 'view-action');
    await page.mouse.click(filtered.x, filtered.y);
    await expect(page.getByRole('group', { name: '名称' }).getByRole('textbox')).toHaveValue('数据割接');
    await expect(page.getByRole('group', { name: '项目' }).getByRole('combobox')).toHaveText('极光迁移');
  });

  test('AC#2 搜索页与命令面板用新实体的元数据，命中后跳到正确的实体页', async ({ page }) => {
    await seedPlanning(page);

    await page.getByTestId('search-nav-link').click();
    const results = page.getByTestId('search-result');
    await page.getByTestId('search-input').fill('星河改版');
    await expect(results).toHaveCount(1);
    await expect(results).toContainText('项目 · 项目名');
    await expect(results).toContainText('星河改版');

    await page.keyboard.press('ControlOrMeta+k');
    await page.getByTestId('admin-palette-input').fill('灰度上线');
    const option = page.getByTestId('admin-palette-option').filter({ hasText: '里程碑 · 名称' });
    await expect(option).toContainText('灰度上线');
    await option.click();
    await expect(page).toHaveURL(/\/local\/entities\/planning\/Milestone$/);
    await expect(page.getByTestId('admin-palette')).toBeHidden();
    await expectListHasRows(page, { name: '灰度上线' });
  });

  test('AC#3 编辑、筛选、Dashboard、刷新重开与备份恢复：新业务的数据闭环', async ({ page, browser }) => {
    await seedPlanning(page);

    // 编辑：查看即编辑模式，改名保存
    const edit = await expectActionIcon(page, 'view-action');
    await page.mouse.click(edit.x, edit.y);
    const label = page.getByRole('group', { name: '名称' }).getByRole('textbox');
    await expect(label).toHaveValue(/灰度上线|数据割接/);
    const original = await label.inputValue();
    await fillField(page, '名称', `${original}（已调整）`);
    await page.getByRole('button', { name: '保存', exact: true }).click();
    await expect(page.getByRole('tab', { name: '基本信息' })).toHaveCount(0);
    await expectListHasRows(page, { name: `${original}（已调整）` });

    // Dashboard：planning 的两张统计卡与最近活动
    await page.getByTestId('dashboard-nav-link').click();
    await expect(page.getByTestId('dashboard-connection-status')).toHaveText('数据库已连接');
    await expect(page.locator('[data-testid="dashboard-metric-card"][data-metric="projects"]')).toContainText('2');
    await expect(page.locator('[data-testid="dashboard-metric-card"][data-metric="milestones"]')).toContainText('2');
    await expect(page.getByTestId('dashboard-total')).toContainText('记录总数：4');
    await expect(page.getByTestId('dashboard-activity-item').first()).toContainText('更新里程碑');
    await page.locator('[data-testid="dashboard-metric-card"][data-metric="milestones"]').click();
    await expect(page).toHaveURL(/\/local\/entities\/planning\/Milestone$/);

    // 刷新重开之后数据仍在
    await page.reload();
    await expectListHasRows(page, { name: `${original}（已调整）` });

    // 备份之后在全新的浏览器 profile 里恢复：项目、里程碑与它们的关联都在，恢复后照常编辑
    const dir = await mkdtemp(join(tmpdir(), 'rxdb-admin-planning-'));
    try {
      const archive = await backupToFile(page, dir);
      const { context, page: fresh } = await freshContextPage(browser);
      try {
        await fresh.goto('/local');
        await fresh.getByRole('link', { name: '从备份恢复', exact: true }).click();
        await fresh.getByTestId('restore-input').setInputFiles(archive);
        await expect(fresh.getByTestId('restore-result')).toContainText('恢复成功');
        await fresh.goto('/local/entities/planning/Milestone');
        await expectListHasRows(fresh, { name: `${original}（已调整）` });
        const restored = await expectActionIcon(fresh, 'view-action');
        await fresh.mouse.click(restored.x, restored.y);
        await expect(fresh.getByRole('group', { name: '项目' }).getByRole('combobox')).toHaveText(/星河改版|极光迁移/);
        await fresh.getByRole('button', { name: '关闭' }).click();
        await fresh.goto('/local/entities/planning/Project');
        await createProject(fresh, '恢复后新建的项目');
        await expectListHasRows(fresh, { name: '恢复后新建的项目' });
      } finally {
        await context.close();
      }
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });
});
