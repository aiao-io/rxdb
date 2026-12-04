import { expect, test, type BrowserContext, type Page } from '@playwright/test';
import { roleFixture, type RoleFixture } from '../fixtures.js';
import {
  accountContext,
  bilingual,
  createRecord,
  editor,
  enterWorkbench,
  entityTab,
  expectList,
  insertCategory,
  login,
  mergedElsewhere,
  syncGroup,
  t
} from '../support/index.js';

/**
 * 离线浏览（ADMIN-US-239 步骤二：AC#4、AC#12）的三端用例，中文与英文各一遍（AC#13）。
 *
 * 首次载入完成之后，工作台预取各懒加载路由并交给离线外壳缓存，就绪标记记下这一版应用；联网时只停在「我的修改」页、没打开过任何实体页，
 * 离线时实体页照样打得开。
 */

const workbench = (page: Page) => page.locator('.collaboration');
const offlineStatus = (page: Page) => page.getByTestId('offline-status');

/** 联网进入工作台、停在「我的修改」页（不打开任何实体页），等这一版应用预取完、标明工作台已可离线使用。 */
async function readyOnMyChanges(page: Page, account: RoleFixture['accounts']['editor']) {
  await login(page, account, '/my-changes');
  await expect(syncGroup(page)).toBeVisible({ timeout: 20_000 });
  await expect(workbench(page)).toHaveAttribute('data-offline-ready', 'true', { timeout: 30_000 });
  await expect(offlineStatus(page)).toHaveAttribute('data-state', 'ready');
  await expect(offlineStatus(page)).toHaveText(t('工作台已可离线使用'));
  await expect(editor(page)).toHaveCount(0);
}

/** 断网、关掉全部标签页后重新打开 `path`；记下之后发往云端读取接口（PostgREST）与命令入口的请求。 */
async function reopenOffline(context: BrowserContext, path: string) {
  await context.setOffline(true);
  const cloud: string[] = [];
  context.on('request', request => {
    if (/\/rest\/v1\/|\/collaboration-api\//.test(request.url())) cloud.push(request.url());
  });
  for (const open of context.pages()) await open.close();
  const page = await context.newPage();
  await page.goto(path);
  return { page, cloud };
}

/** 无需审核的工作台：管理员绕过界面把一条分类合并进主干（关联选择有可选的记录）。 */
async function mainWithCategory(page: Page, browser: Parameters<typeof accountContext>[0], baseURL?: string) {
  const fixture = await roleFixture(page.request, 0, 'none');
  const adminSide = await accountContext(browser, baseURL, fixture.accounts.admin);
  await enterWorkbench(adminSide.page);
  await mergedElsewhere(adminSide.page, fixture, fixture.accounts.admin.id, '办公', insertCategory('办公'));
  await adminSide.context.close();
  return fixture;
}

test(
  '离线浏览（AC#4）：编辑者联网时只停在「我的修改」页，断网关掉全部标签页后重开，没打开过的实体页、详情与关联选择都可用；新增保存一条 ↑N 加 1、刷新后仍在；变更请求、历史与审计、通知显示需要联网的说明；全程不发云端请求，恢复联网后不自动推送',
  bilingual,
  async ({ page, browser, baseURL }) => {
    const fixture = await mainWithCategory(page, browser, baseURL);
    await readyOnMyChanges(page, fixture.accounts.editor);
    const { page: offline, cloud } = await reopenOffline(page.context(), '/entities/assets/AssetCategory');
    await expect(editor(offline).locator('canvas').first()).toBeVisible({ timeout: 20_000 });
    await expectList(offline, '资产分类', 'name', ['办公']);
    // 另一个实体页：新增一条资产并在关联选择里选分类
    await createRecord(offline, '资产', { 名称: '离线的资产' }, { 分类: '办公' });
    await expect(syncGroup(offline).getByTestId('sync-pushable-count')).toContainText('1');
    await offline.reload();
    await expectList(offline, '资产', 'name', ['离线的资产']);
    await expect(syncGroup(offline).getByTestId('sync-pushable-count')).toContainText('1');
    for (const path of ['/changes', '/history', '/notifications']) {
      await offline.goto(path);
      await expect(offline.getByTestId('space-online-required')).toContainText(t('需要联网'));
    }
    // 审计页（ADMIN-US-259 AC#7）：离线冷启动由审计页自己写明查看审计需要联网，不显示空列表
    await offline.goto('/audit');
    await expect(offline.getByTestId('audit-offline')).toHaveAttribute('data-reason', 'never-loaded');
    await expect(offline.getByTestId('audit-offline')).toContainText(t('查看审计需要联网：恢复联网后即可查看'));
    await expect(offline.getByTestId('audit-entry')).toHaveCount(0);
    expect(cloud).toEqual([]);
    // 恢复联网后不自动推送
    const commands: string[] = [];
    offline.on('request', request => {
      if (request.method() === 'POST' && request.url().includes('/commands')) commands.push(request.url());
    });
    await offline.context().setOffline(false);
    await offline.goto('/entities/assets/Asset');
    await expect(syncGroup(offline).getByTestId('sync-pushable-count')).toContainText('1', { timeout: 20_000 });
    await offline.waitForTimeout(2000);
    expect(commands).toEqual([]);
  }
);

test(
  '离线浏览的只读成员（AC#4）：断网重开后实体页可浏览、没有写入口',
  bilingual,
  async ({ page, browser, baseURL }) => {
    const fixture = await mainWithCategory(page, browser, baseURL);
    await readyOnMyChanges(page, fixture.accounts.viewer);
    const { page: offline, cloud } = await reopenOffline(page.context(), '/entities/assets/AssetCategory');
    await expect(editor(offline).locator('canvas').first()).toBeVisible({ timeout: 20_000 });
    await expectList(offline, '资产分类', 'name', ['办公']);
    await entityTab(offline, '资产');
    await expect(editor(offline).getByRole('button', { name: t('+ 新增'), exact: true })).toHaveCount(0);
    expect(cloud).toEqual([]);
    await offline.context().setOffline(false);
  }
);

test(
  '应用升级之后（AC#12）：就绪标记记的是上一版时，在线进入工作台先重新预取，完成之前不标明可离线使用；完成后上一代缓存删去，离线打开没访问过的实体页照样可用',
  bilingual,
  async ({ page, browser, baseURL }) => {
    const fixture = await mainWithCategory(page, browser, baseURL);
    await readyOnMyChanges(page, fixture.accounts.editor);
    // 模拟上一版应用：就绪标记记的是另一个版本，缓存里还有上一版的一代
    await page.evaluate(async () => {
      localStorage.setItem('aiao.collaboration.offline-ready', 'app-previous');
      const old = await caches.open('admin-collaboration-shell-v4:app-previous');
      await old.put(new URL('/previous-chunk.js', location.origin).href, new Response('previous'));
    });
    // 记下工作台布局上 data-offline-ready 的每一次取值
    await page.addInitScript(() => {
      const seen: string[] = [];
      Object.assign(globalThis, { __offlineReadySeen: seen });
      new MutationObserver(() => {
        const value = document.querySelector<HTMLElement>('.collaboration')?.dataset['offlineReady'];
        if (value !== undefined && seen.at(-1) !== value) seen.push(value);
      }).observe(document, {
        subtree: true,
        attributes: true,
        attributeFilter: ['data-offline-ready'],
        childList: true
      });
    });
    await page.reload();
    await expect(workbench(page)).toHaveAttribute('data-offline-ready', 'true', { timeout: 30_000 });
    const seen = await page.evaluate(
      () => (globalThis as unknown as { __offlineReadySeen: string[] }).__offlineReadySeen
    );
    expect(seen[0]).toBe('false');
    expect(seen.at(-1)).toBe('true');
    const generations = await page.evaluate(async () =>
      (await caches.keys()).filter(name => name.startsWith('admin-collaboration-shell'))
    );
    expect(generations).toHaveLength(1);
    expect(generations[0]).toMatch(/^admin-collaboration-shell-v4:app-/);
    expect(generations[0]).not.toBe('admin-collaboration-shell-v4:app-previous');
    const { page: offline } = await reopenOffline(page.context(), '/entities/assets/AssetCategory');
    await expect(editor(offline).locator('canvas').first()).toBeVisible({ timeout: 20_000 });
    await expectList(offline, '资产分类', 'name', ['办公']);
    await offline.context().setOffline(false);
  }
);
