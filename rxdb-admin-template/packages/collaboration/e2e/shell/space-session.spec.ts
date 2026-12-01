import { expect, test, type Page } from '@playwright/test';
import { encodeSpaceId } from '../../src/client/space-directory.js';
import { roleFixture } from '../fixtures.js';
import {
  createRecord,
  createTask,
  editor,
  entityTab,
  expectList,
  fillField,
  freshOtp,
  login,
  logout,
  openView,
  selectTeam,
  syncGroup,
  unsavedInput
} from '../support/index.js';

/**
 * 空间路由与会话、离线的三端用例（ADMIN-US-237 AC#8、AC#9、AC#10）：三个 Playwright 项目跑同一份文件。
 */

const toggle = (page: Page) => page.getByTestId('shell-location');
const switcher = (page: Page) => page.getByTestId('space-switcher');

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

test('离线：此设备载入过的空间在新标签页可用、顶栏写明离线，没载入过的空间写明首次进入需要联网；已退出时先登录再回到该地址，未推送的修改仍在（AC#5）', async ({
  page
}) => {
  const fixture = await roleFixture(page.request);
  const { review, direct } = fixture.spaces;
  await login(page, fixture.accounts.editor);
  await selectTeam(page, review.name);
  await createTask(page, '离线进入');
  await createRecord(page, '资产分类', { 分类名: '未推送的分类' });
  const here = page.url();
  await expect(page.locator('.collaboration')).toHaveAttribute('data-offline-ready', 'true');
  // 第一种：离线，本机记下的身份未过期
  await page.context().setOffline(true);
  const tab = await page.context().newPage();
  await tab.goto(here);
  await expectList(tab, '资产分类', 'name', ['未推送的分类']);
  await expect(syncGroup(tab)).toContainText('离线');
  // 此设备从没进入过的空间：写明首次进入需要联网，不空白、不报错
  await tab.goto(`/s/${encodeSpaceId(direct)}/entities`);
  await expect(tab.getByTestId('space-unavailable')).toHaveAttribute('data-reason', 'offline-first-entry');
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
});

test('编辑界面有未保存的输入：换空间、去本机数据与后退都被拦下并提示，仍停在空间里；取消输入后切换成功（AC#8）', async ({
  page
}) => {
  const fixture = await roleFixture(page.request);
  const { review, direct } = fixture.spaces;
  await login(page, fixture.accounts.editor);
  await selectTeam(page, direct.name);
  await selectTeam(page, review.name);
  await createTask(page, '离开拦截');
  await entityTab(page, '资产分类');
  await editor(page).getByRole('button', { name: '+ 新增', exact: true }).click();
  await fillField(page, '分类名', '没保存的分类');
  await expect(unsavedInput(page)).toBeVisible();
  const here = page.url();
  // 对话框是模态的：鼠标点不到顶栏，这里直接派发点击
  for (const target of ['space-switcher-space', 'space-switcher-local'] as const) {
    await toggle(page).dispatchEvent('click');
    const item =
      target === 'space-switcher-local' ?
        switcher(page).getByTestId(target)
      : switcher(page).getByTestId(target).filter({ hasText: direct.name });
    await item.dispatchEvent('click');
    await expect(page.getByText('先在编辑界面里保存或取消未保存的输入', { exact: true }).first()).toBeVisible();
    expect(page.url()).toBe(here);
  }
  await page.goBack();
  await expect(page).toHaveURL(here);
  await expect(toggle(page)).toHaveText(review.name);
  // 取消对话框：输入作废，之后切换成功
  await page.getByRole('button', { name: '取消', exact: true }).click();
  await expect(unsavedInput(page)).toHaveCount(0);
  await selectTeam(page, direct.name);
});

test('退出后在同一浏览器登录另一个账号：页签栏里没有空间地址的页签；原账号重新登录、经切换器进入空间回到上次停留的页面（AC#9）', async ({
  page
}) => {
  const fixture = await roleFixture(page.request);
  const space = fixture.spaces.review;
  await login(page, fixture.accounts.admin);
  await selectTeam(page, space.name);
  await openView(page, '历史与审计');
  await page.goto('/dashboard');
  expect((await tabUrls(page)).some(url => url.startsWith('/s/'))).toBe(true);
  await logout(page);
  await login(page, fixture.accounts.viewer, '/dashboard');
  expect((await tabUrls(page)).filter(url => url.startsWith('/s/'))).toEqual([]);
  await logout(page);
  // 同一个账号再登录：验证码用过即失效，签出一个新的
  await login(page, await freshOtp(page.request, fixture.accounts.admin), '/dashboard');
  expect((await tabUrls(page)).filter(url => url.startsWith('/s/'))).toEqual([]);
  await selectTeam(page, space.name);
  await expect(page).toHaveURL(/\/history$/);
});

test('本机数据路由离线可用：在线打开过实体页与 /search 后离线冷启动，页面可用、新增保存并刷新后仍在，没有同步组；/s 与 /collaboration 离线打不开（AC#10）', async ({
  page
}) => {
  const fixture = await roleFixture(page.request);
  await login(page, fixture.accounts.admin, '/search');
  await page.goto('/entities/assets/AssetCategory');
  // 新账号第一次打开工作台：本机库按身份建好之前列表不出现（整轮负载下会超过默认的 5 秒）
  await expect(page.getByRole('button', { name: '+ 新增', exact: true })).toBeVisible({ timeout: 15_000 });
  // 在线时打开过一次新增对话框：Angular 的详情对话框是按需加载的代码块，离线外壳只缓存在线时取到过的资源
  await page.getByRole('button', { name: '+ 新增', exact: true }).click();
  await expect(page.getByRole('group', { name: '分类名' })).toBeVisible();
  await page.getByRole('button', { name: '取消', exact: true }).click();
  // 等离线外壳缓存好外壳文档（工作台库连上之后才准备）
  await expect
    .poll(() =>
      page.evaluate(async () => {
        const cache = await caches.open('admin-collaboration-shell-v2');
        return !!(await cache.match(new URL('/', location.origin).href));
      })
    )
    .toBe(true);
  await page.context().setOffline(true);
  for (const path of ['/search', '/entities/assets/AssetCategory']) {
    await page.goto(path);
    await expect(page.getByTestId('workbench-sync-group')).toHaveCount(0);
  }
  await page.getByRole('button', { name: '+ 新增', exact: true }).click();
  await page.getByRole('group', { name: '分类名' }).getByRole('textbox').fill('离线新增的分类');
  await page.getByRole('button', { name: '保存', exact: true }).click();
  await expect(page.getByRole('tab', { name: '基本信息', exact: true })).toHaveCount(0);
  await page.reload();
  await expect
    .poll(() =>
      page
        .getByTestId('entity-shell')
        .locator('canvas')
        .first()
        .evaluate(canvas => {
          const table = (canvas as HTMLCanvasElement & { __vtable__?: { records?: { name?: string }[] } }).__vtable__;
          return table?.records?.map(record => record.name);
        })
    )
    .toContain('离线新增的分类');
  for (const path of ['/s', '/collaboration'])
    await expect(page.goto(path)).rejects.toThrow(/ERR_INTERNET_DISCONNECTED/);
  await page.context().setOffline(false);
});
