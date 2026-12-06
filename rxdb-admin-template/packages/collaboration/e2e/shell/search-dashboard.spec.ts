import { expect, test, type Page } from '@playwright/test';
import { roleFixture } from '../fixtures.js';
import {
  accountContext,
  bilingual,
  createPr,
  createRecord,
  createTask,
  enterWorkbench,
  entityTab,
  expectUnpushed,
  insertCategory,
  listRecords,
  login,
  mergedElsewhere,
  openBranch,
  pushBranch,
  rest,
  rpc,
  scope,
  secondTab,
  t,
  whileOffline
} from '../support/index.js';

/**
 * 工作台的搜索、概览与命令面板（ADMIN-US-247）：搜索与统计的范围是工作台当前分支此设备上的数据（含未推送的修改），不含另一条分支与
 * 本机库；站点根落到概览；离线照常只读本机；只读成员可用，被隐藏的实体不出现，非成员绕过界面读不到。按 D-30 只在 React 的中英文两个
 * 项目上验收；同一份文件也在 Angular 与 Vue 的项目里跑，作参考。
 */

const searchInput = (page: Page) => page.getByTestId('search-input');
const results = (page: Page) => page.getByTestId('search-result');
const syncItem = (page: Page, item: string) => page.locator(`[data-testid="dashboard-sync-item"][data-item="${item}"]`);
const metricCard = (page: Page, entity: string) =>
  page.locator(`[data-testid="dashboard-metric-card"][data-entity="${entity}"]`);

/** 经侧栏打开工作台的搜索页并输入关键词。 */
async function search(page: Page, keyword: string) {
  await page.getByTestId('space-search').first().click();
  await expect(page).toHaveURL(/\/search$/);
  await expect(page.getByTestId('search-page')).toBeVisible();
  await searchInput(page).fill(keyword);
}

/** 搜索结果的摘要，排好序。 */
async function snippets(page: Page): Promise<string[]> {
  return (await results(page).locator('[data-user-content]').allTextContents()).sort();
}

/** 等搜索结果恰好是这些摘要（顺序无关）。 */
async function expectResults(page: Page, expected: string[]) {
  await expect.poll(() => snippets(page), { timeout: 30_000 }).toEqual([...expected].sort());
}

test(
  'AC#1、AC#10：站点根落到工作台的概览；搜索页的结果是当前分支的主干记录与未推送的新建，写明实体与命中字段，不含另一条分支与本机库',
  bilingual,
  async ({ page, browser, baseURL, request }) => {
    const fixture = await roleFixture(request, 0, 'none');
    const merger = await accountContext(browser, baseURL, fixture.accounts.merger);
    await mergedElsewhere(merger.page, fixture, fixture.accounts.merger.id, '起点', insertCategory('检索词主干'));
    await merger.context.close();
    await login(page, fixture.accounts.editor);
    await page.goto('/');
    await expect(page).toHaveURL(/\/dashboard$/);
    await enterWorkbench(page);
    await expect(page.getByTestId('dashboard-page')).toBeVisible();
    await createTask(page, '检索甲');
    await createRecord(page, '资产分类', { 分类名: '检索词甲' });
    await createTask(page, '检索乙');
    await createRecord(page, '资产分类', { 分类名: '检索词乙' });
    await openBranch(page, '检索甲');
    await search(page, '检索词');
    await expectResults(page, ['检索词主干', '检索词甲']);
    for (const row of await results(page).all()) {
      await expect(row).toHaveAttribute('data-entity', 'assets/AssetCategory');
      await expect(row).toContainText(`${t('分类')} · ${t('名称')}`);
    }
    // 刷新后停在原页；/dashboard、/search 不再重定向到本机库子树
    // 刷新后停在原页，侧栏对应项高亮；侧栏「概览」「搜索」进入的是工作台的这两页
    for (const [address, menu, root] of [
      ['/dashboard', 'space-dashboard', 'dashboard-page'],
      ['/search', 'space-search', 'search-page']
    ] as const) {
      await page.goto(address);
      await enterWorkbench(page);
      await expect(page).toHaveURL(new RegExp(`${address}$`));
      await expect(page.getByTestId(root)).toBeVisible();
      await expect(page.getByTestId(menu).first()).toHaveAttribute('aria-current', 'page');
    }
    await page.getByTestId('space-dashboard').first().click();
    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page.getByTestId('dashboard-sync-status')).toBeVisible();
    // 本机库子树的同名页面仍是本机库的：工作台的记录不在那里
    await page.goto('/local/search');
    await expect(page).toHaveURL(/\/local\/search$/);
    await searchInput(page).fill('检索词');
    await expect(page.getByTestId('search-results')).toBeVisible();
    await expect(results(page)).toHaveCount(0);
    await page.goto('/local/dashboard');
    await expect(page).toHaveURL(/\/local\/dashboard$/);
    // 本机库的概览：没有工作台的分支状态区
    await expect(page.getByTestId('dashboard-metrics')).toBeVisible();
    await expect(page.getByTestId('dashboard-sync-status')).toHaveCount(0);
  }
);

test(
  'AC#2：不重新输入，保存后的修改出现在结果里；切到另一条分支后不残留原分支的记录；同一浏览器的另一个标签页不刷新得到同样的结果',
  bilingual,
  async ({ page, request }) => {
    const fixture = await roleFixture(request, 0, 'none');
    await login(page, fixture.accounts.editor);
    await enterWorkbench(page);
    await createTask(page, '跟随甲');
    await createRecord(page, '资产分类', { 分类名: '跟随词一' });
    await pushBranch(page);
    await createTask(page, '跟随乙');
    await createRecord(page, '资产分类', { 分类名: '跟随词乙' });
    await openBranch(page, '跟随甲');
    await search(page, '跟随词');
    await expectResults(page, ['跟随词一']);
    const other = await secondTab(page, '/search');
    await enterWorkbench(other);
    await searchInput(other).fill('跟随词');
    await expectResults(other, ['跟随词一']);
    // 在实体页保存一条含关键词的修改，回到搜索页：关键词还在，结果按当前数据重查
    await createRecord(page, '资产分类', { 分类名: '跟随词二' });
    await page.getByTestId('space-search').first().click();
    await expect(searchInput(page)).toHaveValue('跟随词');
    await expectResults(page, ['跟随词一', '跟随词二']);
    await expectResults(other, ['跟随词一', '跟随词二']);
    // 切到另一条分支：不残留原分支的记录
    await openBranch(page, '跟随乙');
    await expectResults(page, ['跟随词乙']);
    await other.close();
  }
);

test(
  'AC#3：统计卡是当前分支的记录数、写明当前分支；分支状态写明分支名与未推送；点开各自的页面；页面不出现「最近活动」；待我审核等于审核中、不是我送审的变更请求数',
  bilingual,
  async ({ page, browser, baseURL, request }) => {
    const fixture = await roleFixture(request, 0, 'review');
    await login(page, fixture.accounts.editor);
    await enterWorkbench(page);
    await createTask(page, '概览甲');
    await createRecord(page, '资产分类', { 分类名: '概览一' });
    await createRecord(page, '资产分类', { 分类名: '概览二' });
    await expectUnpushed(page, 2);
    await entityTab(page, '资产分类');
    const total = ((await listRecords(page, ['name'])) ?? []).length;
    await page.getByTestId('space-dashboard').first().click();
    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page.getByTestId('dashboard-metrics-scope')).toContainText('概览甲');
    await expect(metricCard(page, 'assets/AssetCategory')).toHaveAttribute('data-count', String(total));
    await expect(syncItem(page, 'branch')).toContainText('概览甲');
    await expect(syncItem(page, 'pushable')).toHaveAttribute('data-value', '2');
    await expect(syncItem(page, 'pullable')).toBeVisible();
    await expect(page.getByTestId('dashboard-page')).not.toContainText(t('最近活动'));
    await syncItem(page, 'pushable').click();
    await expect(page).toHaveURL(/\/my-changes$/);
    await page.getByTestId('space-dashboard').first().click();
    await syncItem(page, 'pullable').click();
    await expect(page).toHaveURL(/\/my-changes\?tab=history$/);
    await page.getByTestId('space-dashboard').first().click();
    await metricCard(page, 'assets/AssetCategory').click();
    await expect(page).toHaveURL(/\/entities\/assets\/AssetCategory$/);
    // 送审之后，审核者的概览里待我审核为 1，点开进入变更请求页
    await pushBranch(page);
    await createPr(page);
    const reviewer = await accountContext(browser, baseURL, fixture.accounts.reviewer, '/dashboard');
    await enterWorkbench(reviewer.page);
    await expect(syncItem(reviewer.page, 'pending-review')).toHaveAttribute('data-value', '1', { timeout: 30_000 });
    await syncItem(reviewer.page, 'pending-review').click();
    await expect(reviewer.page).toHaveURL(/\/changes$/);
    await reviewer.context.close();
  }
);

test(
  'AC#4：命令面板在工作台里给当前分支的记录，选中进入该实体在站点根下的页面；本机库子树里的命令面板不给工作台的记录',
  bilingual,
  async ({ page, request }) => {
    const fixture = await roleFixture(request, 0, 'none');
    await login(page, fixture.accounts.editor);
    await enterWorkbench(page);
    await createTask(page, '面板甲');
    await createRecord(page, '资产分类', { 分类名: '面板检索词' });
    await page.getByTestId('space-dashboard').first().click();
    await page.getByTestId('admin-widget-search').click();
    await page.getByTestId('admin-palette-input').fill('面板检索词');
    const option = page.getByTestId('admin-palette-option').filter({ hasText: '面板检索词' });
    await expect(option).toHaveCount(1, { timeout: 30_000 });
    await option.click();
    await expect(page).toHaveURL(/^[^?#]*\/entities\/assets\/AssetCategory$/);
    await page.goto('/local/search');
    await page.getByTestId('admin-widget-search').click();
    await page.getByTestId('admin-palette-input').fill('面板检索词');
    await expect(page.getByTestId('admin-palette')).toBeVisible();
    await expect(page.getByTestId('admin-palette-option').filter({ hasText: '面板检索词' })).toHaveCount(0);
  }
);

test(
  'AC#7：离线时搜索与命令面板照常返回本机结果；统计卡与未推送照常；待拉取与待我审核标明离线',
  bilingual,
  async ({ page, request }) => {
    const fixture = await roleFixture(request, 0, 'none');
    await login(page, fixture.accounts.editor);
    await enterWorkbench(page);
    await createTask(page, '离线甲');
    await createRecord(page, '资产分类', { 分类名: '离线检索词' });
    await page.getByTestId('space-dashboard').first().click();
    await expect(syncItem(page, 'pushable')).toHaveAttribute('data-value', '1');
    await whileOffline(page, async () => {
      await search(page, '离线检索词');
      await expectResults(page, ['离线检索词']);
      await page.getByTestId('space-dashboard').first().click();
      await expect(syncItem(page, 'pushable')).toHaveAttribute('data-value', '1');
      await expect(metricCard(page, 'assets/AssetCategory')).toHaveAttribute('data-count', /\d+/);
      await expect(syncItem(page, 'pullable').getByTestId('dashboard-offline')).toBeVisible();
      await expect(syncItem(page, 'pending-review').getByTestId('dashboard-offline')).toBeVisible();
      await page.getByTestId('admin-widget-search').click();
      await page.getByTestId('admin-palette-input').fill('离线检索词');
      const option = page.getByTestId('admin-palette-option').filter({ hasText: '离线检索词' });
      await expect(option).toHaveCount(1, { timeout: 30_000 });
      await option.click();
      await expect(page).toHaveURL(/\/entities\/assets\/AssetCategory$/);
    });
  }
);

test(
  'AC#8：只读成员可以搜索、看概览、经命令面板跳转；非成员绕过界面直接调用概览所读的待拉取与变更请求读取，读不到任何版本、数字或分支头',
  bilingual,
  async ({ page, browser, baseURL, request }) => {
    const fixture = await roleFixture(request, 1, 'none');
    const merger = await accountContext(browser, baseURL, fixture.accounts.merger);
    await mergedElsewhere(merger.page, fixture, fixture.accounts.merger.id, '起点', insertCategory('只读检索词'));
    await merger.context.close();
    await login(page, fixture.accounts.viewer);
    await enterWorkbench(page);
    await search(page, '只读检索词');
    await expectResults(page, ['只读检索词']);
    await page.getByTestId('space-dashboard').first().click();
    await expect(metricCard(page, 'assets/AssetCategory')).toHaveAttribute('data-count', '1');
    await page.getByTestId('admin-widget-search').click();
    await page.getByTestId('admin-palette-input').fill('只读检索词');
    const option = page.getByTestId('admin-palette-option').filter({ hasText: '只读检索词' });
    await expect(option).toHaveCount(1, { timeout: 30_000 });
    await option.click();
    await expect(page).toHaveURL(/\/entities\/assets\/AssetCategory$/);
    const outsider = await accountContext(browser, baseURL, fixture.extra[0]!);
    const space = fixture.workbench;
    const args = { p_team_id: space.teamId, p_app_id: space.appId };
    expect(
      await rpc(outsider.page, fixture, 'admin_commit_exchange', {
        ...args,
        p_ref: 'shared',
        p_known: [],
        p_limit: 100
      })
    ).toEqual({ status: 200, body: null });
    const requests = await rest(outsider.page, fixture, `admin_prs?${scope(space)}&select=id,status`);
    expect(requests).toEqual({ status: 200, body: [] });
    const heads = await rest(outsider.page, fixture, `admin_workspaces?${scope(space)}&select=head`);
    expect(heads).toEqual({ status: 200, body: [] });
    await outsider.context.close();
  }
);
