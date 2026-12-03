import { expect, test, type Page } from '@playwright/test';
import { roleFixture } from '../fixtures.js';
import {
  accountContext,
  bilingual,
  chooseRelation,
  createTask,
  editor,
  enterWorkbench,
  fillField,
  listRecords,
  login,
  mainRecords,
  mergeToMain,
  pushBranch,
  syncGroup,
  t
} from '../support/index.js';

/**
 * 实体接入工作台（ADMIN-US-246）的三端用例：三个 Playwright 项目跑同一份文件（AC#9），中文与英文各一遍。
 */

const badge = (page: Page) => syncGroup(page).getByTestId('sync-pushable-count');
/** 侧栏「数据」组里指向某个实体页的菜单项（按地址找：英文界面里实体的显示名与协作词条的写法不同）。 */
const entityLink = (page: Page, path: string) =>
  page.locator(`[data-testid="space-entity-nav-link"][href$="/entities/${path}"]`);

/** 经侧栏打开实体页，等列表出现。 */
async function openEntity(page: Page, path: string) {
  await entityLink(page, path).click();
  await expect.poll(() => new URL(page.url()).pathname).toBe(`/entities/${path}`);
  await expect(editor(page).locator('canvas').first()).toBeVisible();
}

/** 在当前实体页经「+ 新增」新建一条记录并保存：`values` 按字段显示名填文本，`relations` 按字段显示名选关联记录。 */
async function addRecord(page: Page, values: Record<string, string>, relations: Record<string, string> = {}) {
  await editor(page)
    .getByRole('button', { name: t('+ 新增'), exact: true })
    .click();
  await expect(page.getByRole('tab', { name: t('基本信息'), exact: true })).toBeVisible();
  for (const [label, value] of Object.entries(values)) await fillField(page, label, value);
  for (const [label, option] of Object.entries(relations)) await chooseRelation(page, label, option);
  await page.getByRole('button', { name: t('保存'), exact: true }).click();
  await expect(page.getByRole('tab', { name: t('基本信息'), exact: true })).toHaveCount(0);
}

/** 当前实体页列出的记录的某个字段（排好序）。 */
async function listed(page: Page, field: string): Promise<unknown[]> {
  return ((await listRecords(page, [field])) ?? []).map(record => record[field]).sort();
}

test(
  '注册的实体就是工作台实体：planning 的项目与里程碑在工作台侧栏里，修改计入 ↑N 并随推送进入云端主干，其他成员看得到（AC#1）',
  bilingual,
  async ({ page, browser, baseURL }) => {
    const fixture = await roleFixture(page.request, 0, 'none');
    await login(page, fixture.accounts.admin);
    await enterWorkbench(page);
    // 侧栏的「数据」组就是注册清单：资产三个与 planning 两个，没有只在本机的实体
    await expect(page.getByTestId('space-entity-nav-link')).toHaveCount(5);
    await expect(entityLink(page, 'planning/Project')).toHaveCount(1);
    await expect(entityLink(page, 'planning/Milestone')).toHaveCount(1);

    await createTask(page, '项目分支');
    await openEntity(page, 'planning/Project');
    await addRecord(page, { 项目名: '迁移项目' });
    await openEntity(page, 'planning/Milestone');
    await addRecord(page, { 名称: '一期' }, { 项目: '迁移项目' });
    await expect(badge(page)).toHaveText('2');
    await pushBranch(page);
    await mergeToMain(page);
    // 云端主干上有这两条记录（读主干的只读接口）
    const main = await mainRecords(page, fixture, fixture.workbench);
    expect(main).toContain('迁移项目');
    expect(main).toContain('一期');

    // 只读成员在另一台设备上进入工作台：项目与里程碑的实体页列出主干上的这两条
    const viewer = await accountContext(browser, baseURL, fixture.accounts.viewer);
    await enterWorkbench(viewer.page);
    await openEntity(viewer.page, 'planning/Project');
    await expect.poll(() => listed(viewer.page, 'name'), { timeout: 15_000 }).toEqual(['迁移项目']);
    await openEntity(viewer.page, 'planning/Milestone');
    await expect.poll(() => listed(viewer.page, 'name'), { timeout: 15_000 }).toEqual(['一期']);
    await viewer.context.close();
  }
);
