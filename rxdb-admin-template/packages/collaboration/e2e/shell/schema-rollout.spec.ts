import { expect, test, type Page } from '@playwright/test';
import { registerSchema, roleFixture } from '../fixtures.js';
import {
  accountContext,
  bilingual,
  chooseRelation,
  createPr,
  createTask,
  editor,
  enterWorkbench,
  fillField,
  listRecords,
  login,
  mainRecords,
  mergeToMain,
  offlineShellCached,
  openPr,
  openView,
  pushBranch,
  secondTab,
  syncAction,
  syncGroup,
  t,
  whileOffline
} from '../support/index.js';

/**
 * 实体接入工作台（ADMIN-US-246）的三端用例：三个 Playwright 项目跑同一份文件（AC#9），中文与英文各一遍。按 D-30 本轮只在 React
 * （`react`、`react-en`）上验收。
 *
 * 数据模式比对（AC#6、AC#7）依赖的 testid：工作台布局的常驻说明条 `workbench-schema-notice`（`data-direction` 为 `app-newer` 或
 * `app-older`），旧标签页的刷新提示 `schema-reload-prompt`；同步按钮 `sync-action`、下拉 `sync-action-menu` 与「检查更新」`sync-check`；
 * 「我的修改」页底部的 `my-changes-action`（`data-disabled-reason`）。浏览器里换不了应用内置的编号，夹具让工作台落后一个编号
 * （`roleFixture(…, 'older')`）或领先一个编号（`registerSchema(…, 'newer')`），部署方的登记经 `/__schema-register`。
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

const schemaNotice = (page: Page) => page.getByTestId('workbench-schema-notice');
const addButton = (page: Page) => editor(page).getByRole('button', { name: t('+ 新增'), exact: true });

test(
  '应用比工作台新：实体页只能浏览、常驻说明写明原因，推送保留并读出「等部署方升级工作台」；离线重开不变；部署方登记之后不刷新即恢复写入口（AC#6，按 D-30 只在 React 上验收）',
  bilingual,
  async ({ page }) => {
    const fixture = await roleFixture(page.request, 0, 'review', 'older');
    await login(page, fixture.accounts.editor);
    await enterWorkbench(page);
    await expect(schemaNotice(page)).toHaveAttribute('data-direction', 'app-newer', { timeout: 20_000 });
    await expect(schemaNotice(page)).toContainText(
      t('工作台的数据模式待升级，暂时只能浏览：部署方升级完成后自动恢复，未推送的修改会保留')
    );
    // 列表照常可用，新增入口停用（工作台副本以只读打开）
    await openEntity(page, 'assets/AssetCategory');
    await expect(addButton(page)).toHaveCount(0);
    // 「我的修改」页底部的推送保留、可聚焦并读出停用原因
    await openView(page, '我的修改');
    const push = page.getByTestId('my-changes-action');
    await expect(push).toHaveAttribute('data-action', 'push');
    await expect(push).toHaveAttribute('aria-disabled', 'true');
    await expect(push).toHaveAttribute('data-disabled-reason', 'schema-mismatch');
    await push.focus();
    await expect(push).toBeFocused();
    await expect(page.locator(`[id="${await push.getAttribute('aria-describedby')}"]`)).toContainText(
      t('等部署方升级工作台，完成后自动恢复')
    );
    // 离线重开：工作台编号取上次在线读到的，状态与提示不变
    await offlineShellCached(page);
    await whileOffline(page, async () => {
      await page.reload();
      await expect(schemaNotice(page)).toHaveAttribute('data-direction', 'app-newer', { timeout: 20_000 });
    });
    // 部署方完成登记：不刷新，说明条消失，写入口恢复
    await expect(syncGroup(page)).toBeVisible({ timeout: 20_000 });
    await registerSchema(page.request, fixture.workbench, 'current');
    await expect(schemaNotice(page)).toHaveCount(0, { timeout: 30_000 });
    await openEntity(page, 'assets/AssetCategory');
    await expect(addButton(page)).toBeVisible({ timeout: 20_000 });
  }
);

test(
  '应用比工作台旧：拉取与检查更新停用并读出「应用有更新，刷新页面后可用」，推送照常，本机修改与 ↑N 不变；同一浏览器的另一个标签页不刷新即出现同样的说明（AC#7，按 D-30 只在 React 上验收）',
  bilingual,
  async ({ page }) => {
    const fixture = await roleFixture(page.request);
    await login(page, fixture.accounts.editor);
    await enterWorkbench(page);
    await createTask(page, '旧应用的修改');
    await openEntity(page, 'assets/AssetCategory');
    await addRecord(page, { 分类名: '旧应用里的分类' });
    await expect(badge(page)).toHaveText('1');
    const other = await secondTab(page);
    await enterWorkbench(other);
    await registerSchema(page.request, fixture.workbench, 'newer');
    for (const tab of [page, other]) {
      await expect(schemaNotice(tab)).toHaveAttribute('data-direction', 'app-older', { timeout: 30_000 });
      await expect(schemaNotice(tab)).toContainText(
        t('工作台的数据模式已升级，这个页面载入的还是旧版应用：刷新页面后可以拉取，未推送的修改会保留')
      );
    }
    // 推送照常可用（服务端按工作台的数据模式校验上传）；修改与 ↑N 不变
    await expect(syncAction(page)).toHaveAttribute('data-action', 'push');
    await expect(syncAction(page)).not.toHaveAttribute('aria-disabled', 'true');
    await expect(badge(page)).toHaveText('1');
    // 「检查更新」停用并读出原因，不发起一轮
    const group = syncGroup(page);
    const round = await group.getAttribute('data-sync-round');
    await group.getByTestId('sync-action-menu').press('Enter');
    const check = group.getByTestId('sync-check');
    await expect(check).toHaveAttribute('aria-disabled', 'true');
    await expect(check).toHaveAccessibleDescription(new RegExp(t('应用有更新，刷新页面后可用')));
    await check.press('Enter');
    await expect(group).toHaveAttribute('data-sync-round', String(round));
    await expect(badge(page)).toHaveText('1');
    await other.close();
  }
);

test(
  '旧标签页的刷新提示：同一浏览器的另一个标签页载入了内置编号更高的应用，本页不刷新即出现提示（AC#7，按 D-30 只在 React 上验收）',
  bilingual,
  async ({ page }) => {
    const fixture = await roleFixture(page.request);
    await login(page, fixture.accounts.editor);
    await enterWorkbench(page);
    await expect(page.getByTestId('schema-reload-prompt')).toHaveCount(0);
    // 新版应用的标签页一挂上就广播它的内置编号：另开一个标签页，在同一个通道上发出更高的编号
    const other = await secondTab(page);
    await other.evaluate(() => {
      const channel = new BroadcastChannel('rxdb-admin-schema-version');
      channel.postMessage({ type: 'schema-version', version: 999 });
      channel.close();
    });
    const prompt = page.getByTestId('schema-reload-prompt');
    await expect(prompt).toBeVisible({ timeout: 10_000 });
    await expect(prompt).toContainText(t('另一个标签页已载入新版应用：请先刷新本页再继续编辑'));
    await other.close();
  }
);

test(
  'planning 的项目名受数据模式的唯一约束：两条分支各建一个同名项目，先合并的进入主干，后送审的那条在合并预览里被唯一检查拦下并定位到记录与字段（AC#8，按 D-30 只在 React 上验收）',
  bilingual,
  async ({ page, browser, baseURL }) => {
    const fixture = await roleFixture(page.request, 0, 'none');
    await login(page, fixture.accounts.editor);
    await enterWorkbench(page);
    await createTask(page, '编辑者的项目');
    await openEntity(page, 'planning/Project');
    await addRecord(page, { 项目名: '重名项目' });
    await pushBranch(page);

    // 管理员在另一台设备上从同一个主干建同名项目，一键合并进主干
    const admin = await accountContext(browser, baseURL, fixture.accounts.admin);
    await enterWorkbench(admin.page);
    await createTask(admin.page, '管理员的项目');
    await openEntity(admin.page, 'planning/Project');
    await addRecord(admin.page, { 项目名: '重名项目' });
    await pushBranch(admin.page);
    await mergeToMain(admin.page);
    await admin.context.close();

    // 编辑者请求合并：合并预览的唯一检查拦下自己那条，写明记录标题与原因
    await createPr(page);
    await openPr(page, /^编辑者的项目 · /);
    const unique = page
      .locator('[data-testid="preview-issue"][data-issue="check"]')
      .filter({ hasText: t('名称必须唯一') });
    await expect(unique).toHaveCount(1, { timeout: 20_000 });
    await expect(unique).toContainText('重名项目');
    const main = await mainRecords(page, fixture, fixture.workbench);
    expect(main.split('重名项目')).toHaveLength(2);
  }
);
