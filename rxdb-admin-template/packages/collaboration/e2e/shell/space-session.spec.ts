import { expect, test, type Page } from '@playwright/test';
import { workbenchHome } from '../../src/client/space-directory.js';
import { roleFixture } from '../fixtures.js';
import {
  accountMenu,
  bilingual,
  createRecord,
  createTask,
  editor,
  enterWorkbench,
  entityTab,
  expectList,
  expireIdentity,
  fillField,
  firstOpenOnNewDevice,
  freshOtp,
  localCategoryNames,
  login,
  logout,
  offlineShellCached,
  openView,
  secondTab,
  submitLogin,
  syncGroup,
  t,
  unsavedInput
} from '../support/index.js';

/**
 * 工作台路由与会话、离线的三端用例（ADMIN-US-237 AC#5、AC#8、AC#9、AC#10，D-25 改写）：三个 Playwright 项目跑同一份文件。
 */

/** 工作台的首页：站点根落到概览（ADMIN-US-247 AC#10）。 */
const homePage = new RegExp(`${workbenchHome}$`);

/** 打开着的表单（原生对话框或 ARIA 对话框）。 */
const openForm = (page: Page) => page.locator('dialog[open], [role="dialog"]');

/** 页签栏持久化在本机的页签地址（外壳的存储键以 `.tabs` 结尾，不含用户标识）。 */
function tabUrls(page: Page) {
  return page.evaluate(() => {
    const urls: string[] = [];
    for (const storage of [localStorage, sessionStorage])
      for (let index = 0; index < storage.length; index++) {
        const key = storage.key(index)!;
        if (!key.endsWith('.tabs')) continue;
        const state = JSON.parse(storage.getItem(key) ?? '{}') as { tabs?: { url: string }[] };
        urls.push(...(state.tabs ?? []).map(tab => tab.url));
      }
    return urls;
  });
}
/** 工作台地址（不是本机数据子树、登录页）的页签。 */
const workbenchTabs = (urls: string[]) => urls.filter(url => !/^\/(local|login)(\/|$|\?)/.test(url));

test(
  '离线：此设备载入过的工作台在新标签页可用、写明离线；已退出时先登录再回到该地址，未推送的修改仍在（AC#5 的第一种与第三种）',
  bilingual,
  async ({ page }) => {
    const fixture = await roleFixture(page.request);
    await login(page, fixture.accounts.editor);
    await enterWorkbench(page);
    await createTask(page, '离线进入');
    await createRecord(page, '资产分类', { 分类名: '未推送的分类' });
    const here = page.url();
    await expect(page.locator('.collaboration')).toHaveAttribute('data-offline-ready', 'true');
    // 第一种：离线，本机记下的身份未过期
    await page.context().setOffline(true);
    const tab = await page.context().newPage();
    await tab.goto(here);
    await expectList(tab, '资产分类', 'name', ['未推送的分类']);
    // 状态标识在底部状态栏（ADMIN-US-249 候选阶段 D）
    await expect(tab.getByTestId('sync-status')).toHaveText(t('离线'));
    await tab.close();
    await page.context().setOffline(false);
    // 第三种：在线，已主动退出：先到登录页，登录后回到该地址，未推送的修改仍在
    await logout(page);
    await page.goto(here);
    await expect(page).toHaveURL(/\/login\?redirect=/);
    await login(page, await freshOtp(page.request, fixture.accounts.editor), new URL(here).pathname);
    await expect(page).toHaveURL(here);
    await expectList(page, '资产分类', 'name', ['未推送的分类']);
    await expect(syncGroup(page).getByTestId('sync-pushable-count')).toHaveText('1');
  }
);

test(
  '离线、本机记下的身份已过期、另一个标签页仍开着工作台：新标签页不显示工作台内容，写明离线时无法登录；恢复联网后不刷新即可登录，回到该地址，未推送的修改仍在（AC#5 的第二种）',
  bilingual,
  async ({ page }) => {
    const fixture = await roleFixture(page.request);
    const account = fixture.accounts.editor;
    await login(page, account);
    await enterWorkbench(page);
    await createTask(page, '身份过期');
    await createRecord(page, '资产分类', { 分类名: '过期时未推送的分类' });
    await expectList(page, '资产分类', 'name', ['过期时未推送的分类']);
    await expect(syncGroup(page).getByTestId('sync-pushable-count')).toHaveText('1');
    const here = page.url();
    await expect(page.locator('.collaboration')).toHaveAttribute('data-offline-ready', 'true');
    // 另一个标签页仍开着工作台
    const open = await secondTab(page);
    await enterWorkbench(open);
    await expectList(open, '资产分类', 'name', ['过期时未推送的分类']);
    await page.context().setOffline(true);
    await expireIdentity(page);
    const tab = await page.context().newPage();
    await tab.goto(here);
    // 全站登录门禁不认过期的本机身份：不显示工作台内容，登录入口保留、停用并写明离线时无法登录
    await expect(tab).toHaveURL(/\/login\?redirect=/);
    const signIn = tab.getByRole('button', { name: t('登录'), exact: true });
    await expect(signIn).toBeDisabled();
    await expect(tab.getByText(t('离线时无法登录，联网后再试'), { exact: true })).toBeVisible();
    await expect(tab.locator('body')).not.toContainText('过期时未推送的分类');
    await expect(editor(tab)).toHaveCount(0);
    await expect(syncGroup(tab)).toHaveCount(0);
    // 恢复联网：入口不刷新即可用；登录并在线确认仍是成员后回到该地址，未推送的修改仍在
    await page.context().setOffline(false);
    await expect(signIn).toBeEnabled();
    await expect(tab.getByText(t('离线时无法登录，联网后再试'), { exact: true })).toHaveCount(0);
    await submitLogin(tab, await freshOtp(page.request, account));
    await expect(tab).toHaveURL(here, firstOpenOnNewDevice);
    await enterWorkbench(tab);
    await expect(tab.getByTestId('space-gate')).toHaveCount(0, firstOpenOnNewDevice);
    await expectList(tab, '资产分类', 'name', ['过期时未推送的分类']);
    await expect(syncGroup(tab).getByTestId('sync-pushable-count')).toHaveText('1');
  }
);

test(
  '离线且此设备没有完成过工作台的首次载入：新标签页写明首次进入需要联网，不空白、不报错、不显示数据（AC#5）',
  bilingual,
  async ({ page, browser }) => {
    const fixture = await roleFixture(page.request);
    // 在一个干净的浏览器上下文里登录但不进入工作台（停在本机数据），之后离线打开工作台地址。落在本机数据的分类页而不是首页：
    // 首页与备份页不由外壳抢先连库（opensLocalLibraryOnEntry），不连库就不准备离线外壳
    const context = await browser.newContext();
    const fresh = await context.newPage();
    await login(fresh, fixture.accounts.viewer, '/local/entities/assets/AssetCategory');
    await expect(fresh.getByTestId('local-data-banner')).toBeVisible();
    // 本机数据的库连上后离线外壳缓存好外壳文档
    await expect
      .poll(() =>
        fresh.evaluate(async () => {
          // 离线外壳的缓存按应用版本分代（ADMIN-US-239）：取最新的一代
          const name = (await caches.keys()).filter(key => key.startsWith('admin-collaboration-shell-v4:')).at(-1);
          if (!name) return false;
          const cache = await caches.open(name);
          return !!(await cache.match(new URL('/', location.origin).href));
        })
      )
      .toBe(true);
    await context.setOffline(true);
    await fresh.goto('/changes');
    await expect(fresh.getByTestId('space-unavailable')).toHaveAttribute('data-reason', 'offline-first-entry');
    await expect(fresh.getByTestId('space-unavailable')).toContainText(t('首次进入需要联网'));
    await context.setOffline(false);
    await context.close();
  }
);

test(
  '编辑界面有未保存的输入：经账号菜单去本机数据与浏览器后退都被拦下并提示，仍停在工作台；取消输入后离开成功（AC#8）',
  bilingual,
  async ({ page }) => {
    const fixture = await roleFixture(page.request);
    await login(page, fixture.accounts.editor, '/local');
    await expect(page.getByTestId('local-data-banner')).toBeVisible();
    await page.goto('/');
    await enterWorkbench(page);
    await createTask(page, '离开拦截');
    await entityTab(page, '资产分类');
    await editor(page)
      .getByRole('button', { name: t('+ 新增'), exact: true })
      .click();
    await fillField(page, '分类名', '没保存的分类');
    await expect(unsavedInput(page)).toBeVisible();
    const here = page.url();
    // 对话框是模态的：鼠标点不到顶栏，这里直接派发点击
    await accountMenu(page).dispatchEvent('click');
    await page.getByTestId('account-local-data').dispatchEvent('click');
    await expect(page.getByText(t('先在编辑界面里保存或取消未保存的输入'), { exact: true }).first()).toBeVisible();
    expect(page.url()).toBe(here);
    // 焦点回到那个表单
    await expect(openForm(page).locator(':focus')).toHaveCount(1);
    await page.goBack();
    await expect(page).toHaveURL(here);
    await expect(page.getByTestId('local-data-banner')).toHaveCount(0);
    await expect(page.getByText(t('先在编辑界面里保存或取消未保存的输入'), { exact: true }).first()).toBeVisible();
    await expect(openForm(page).locator(':focus')).toHaveCount(1);
    // 取消对话框：输入作废，之后离开成功
    await page.getByRole('button', { name: t('取消'), exact: true }).click();
    await expect(unsavedInput(page)).toHaveCount(0);
    await accountMenu(page).click();
    await page.getByTestId('account-local-data').click();
    await expect(page).toHaveURL(/\/local$/);
  }
);

test(
  '退出后在同一浏览器登录另一个账号：页签栏里没有工作台页面的页签；原账号重新登录后同样没有，并到工作台的首页（AC#9）',
  bilingual,
  async ({ page }) => {
    const fixture = await roleFixture(page.request);
    await login(page, fixture.accounts.admin);
    await enterWorkbench(page);
    await openView(page, '历史');
    await openView(page, '变更请求');
    await page.goto('/local/dashboard');
    expect(workbenchTabs(await tabUrls(page)).length).toBeGreaterThan(0);
    await logout(page);
    await login(page, fixture.accounts.viewer, '/local/dashboard');
    expect(workbenchTabs(await tabUrls(page))).toEqual([]);
    await logout(page);
    // 同一个账号再登录：验证码用过即失效，签出一个新的
    await login(page, await freshOtp(page.request, fixture.accounts.admin));
    await enterWorkbench(page);
    await expect(page).toHaveURL(homePage);
    expect(workbenchTabs(await tabUrls(page)).filter(url => /\/(history|changes)/.test(url))).toEqual([]);
  }
);

test(
  '本机数据子树离线可用：在线打开过实体页与搜索后离线冷启动，页面可用、顶部是横幅、新增保存并刷新后仍在，没有同步组；登录页离线打不开（AC#10）',
  bilingual,
  async ({ page }) => {
    const fixture = await roleFixture(page.request);
    await login(page, fixture.accounts.admin, '/local/search');
    await expect(page.getByTestId('local-data-banner')).toBeVisible();
    // 整页跳走之前等离线外壳缓存好搜索页的分包
    await offlineShellCached(page);
    await page.goto('/local/entities/assets/AssetCategory');
    // 新账号第一次打开本机数据：本机库按身份建好之前列表不出现（整轮负载下会超过默认的 5 秒）
    await expect(page.getByRole('button', { name: t('+ 新增'), exact: true })).toBeVisible({ timeout: 15_000 });
    // 在线时打开过一次新增对话框并存下一条记录：Angular 的详情对话框是按需加载的代码块，离线外壳只缓存在线时取到过的资源
    await page.getByRole('button', { name: t('+ 新增'), exact: true }).click();
    await page
      .getByRole('group', { name: t('分类名') })
      .getByRole('textbox')
      .fill('在线时存的分类');
    await page.getByRole('button', { name: t('保存'), exact: true }).click();
    await expect(page.getByRole('tab', { name: t('基本信息'), exact: true })).toHaveCount(0);
    await expect.poll(() => localCategoryNames(page)).toEqual(['在线时存的分类']);
    // 等离线外壳缓存好外壳文档与这一页的分包（本机数据的库连上之后才准备）
    await offlineShellCached(page);
    await page.context().setOffline(true);
    for (const path of ['/local/search', '/local/entities/assets/AssetCategory']) {
      await page.goto(path);
      await expect(page.getByTestId('local-data-banner')).toBeVisible();
      await expect(page.getByTestId('workbench-sync-group')).toHaveCount(0);
    }
    // 记录与离线前相同
    await expect.poll(() => localCategoryNames(page)).toEqual(['在线时存的分类']);
    await page.getByRole('button', { name: t('+ 新增'), exact: true }).click();
    await page
      .getByRole('group', { name: t('分类名') })
      .getByRole('textbox')
      .fill('离线新增的分类');
    await page.getByRole('button', { name: t('保存'), exact: true }).click();
    await expect(page.getByRole('tab', { name: t('基本信息'), exact: true })).toHaveCount(0);
    await page.reload();
    await expect
      .poll(() => localCategoryNames(page))
      .toEqual(expect.arrayContaining(['在线时存的分类', '离线新增的分类']));
    await expect(page.goto('/login')).rejects.toThrow(/ERR_INTERNET_DISCONNECTED/);
    await page.context().setOffline(false);
  }
);
