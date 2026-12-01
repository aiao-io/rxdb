import { expect, test, type Page } from '@playwright/test';
import { encodeSpaceId, spaceRoutes } from '../../src/client/space-directory.js';
import { roleFixture, type RoleSpace } from '../fixtures.js';
import {
  createPr,
  createRecord,
  createTask,
  expectForbidden,
  firstOpenOnNewDevice,
  login,
  openView,
  pushBranch,
  rows,
  scope,
  secondTab,
  selectTeam
} from '../support/index.js';

/**
 * 空间切换器、空间路由与上下文恢复（ADMIN-US-237）的三端用例：三个 Playwright 项目跑同一份文件（AC#11）。
 */

const switcher = (page: Page) => page.getByTestId('space-switcher');
const toggle = (page: Page) => page.getByTestId('shell-location');
const spaceUrl = (space: RoleSpace, path = '') => `/s/${encodeSpaceId(space)}${path ? `/${path}` : ''}`;
/** 路由清单里有菜单项的段，按菜单顺序。 */
const menuKeys = spaceRoutes.flatMap(route => (route.menu ? [route.menu.key] : []));

/** 侧栏里空间菜单项的标识，按出现顺序。 */
function sidebarKeys(page: Page) {
  return page
    .locator('[data-testid^="space-"]')
    .evaluateAll(nodes =>
      nodes
        .map(node => (node as HTMLElement).dataset['testid']!)
        .filter(id => /^space-(changes|history|notifications|members)$/.test(id))
    );
}

test('切换器：列出本机数据与我加入的空间及角色，当前一项有标记，底部是「接受邀请…」；只用键盘展开、移动、选择与收起；离线显示上次的清单与时间（AC#1）', async ({
  page
}) => {
  const fixture = await roleFixture(page.request);
  await login(page, fixture.accounts.admin);
  await expect(toggle(page)).toHaveText('本机数据（未同步）');
  // 本机数据页面上展开一次
  await page.goto('/dashboard');
  await toggle(page).focus();
  await page.keyboard.press('Enter');
  const spaces = switcher(page).getByTestId('space-switcher-space');
  await expect(spaces).toHaveCount(2);
  await expect(switcher(page).getByTestId('space-switcher-local')).toHaveAttribute('aria-current', 'true');
  await expect(spaces.first()).toContainText('管理员');
  await expect(switcher(page).getByTestId('space-switcher-accept')).toHaveText('接受邀请…');
  await page.keyboard.press('Escape');
  await expect(switcher(page)).toBeHidden();
  await expect(toggle(page)).toBeFocused();
  // 选一个空间：经键盘移动到它并回车
  await page.keyboard.press('Enter');
  await expect(spaces).toHaveCount(2);
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(spaces.first()).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/s\/[^/]+\/entities\//);
  await expect(toggle(page)).not.toHaveText('本机数据（未同步）', firstOpenOnNewDevice);
  const current = (await toggle(page).textContent())!;
  expect([fixture.spaces.review.name, fixture.spaces.direct.name]).toContain(current);
  // 空间页面上展开：当前空间有标记；「接受邀请…」去空间列表页，焦点落在邀请链接输入框
  await toggle(page).click();
  await expect(switcher(page).locator('[aria-current="true"]')).toContainText(current);
  await switcher(page).getByTestId('space-switcher-accept').click();
  await expect(page).toHaveURL(/\/s$/);
  await expect(page.getByTestId('invitation-link-input')).toBeFocused();
  // 断网：仍列出同样的空间，写明是上次更新的清单
  await page.context().setOffline(true);
  await toggle(page).click();
  await expect(spaces).toHaveCount(2);
  await expect(switcher(page).getByTestId('space-switcher-cached')).toContainText('这是上次更新的空间列表');
  await page.context().setOffline(false);
});

test('进入空间：地址含空间标识，侧栏换成空间菜单、与路由清单逐项相同，成员页只在管理员的侧栏出现；协作页原有的团队切换与分区页签不再出现（AC#2、AC#11）', async ({
  page,
  browser
}) => {
  const fixture = await roleFixture(page.request);
  const space = fixture.spaces.review;
  await login(page, fixture.accounts.admin);
  await selectTeam(page, space.name);
  await expect(page).toHaveURL(new RegExp(`${spaceUrl(space)}/entities/`.replaceAll('~', '\\~')));
  // 菜单随授权快照出现成员页：等空间库打开、权限读到
  await expect.poll(() => sidebarKeys(page)).toEqual(menuKeys);
  await expect(page.getByTestId('space-entity-nav-link')).toHaveCount(3);
  await expect(page.getByTestId('team-switcher')).toHaveCount(0);
  await expect(page.locator('.collaboration [role="tablist"]')).toHaveCount(0);
  await expect(page.getByTestId('collaboration-nav-link')).toHaveCount(0);
  // 只读成员：没有成员页的菜单项
  const viewerContext = await browser.newContext();
  const viewer = await viewerContext.newPage();
  await login(viewer, fixture.accounts.viewer);
  await selectTeam(viewer, space.name);
  await expect.poll(() => sidebarKeys(viewer)).toEqual(menuKeys.filter(key => key !== 'space-members'));
  await viewerContext.close();
});

test('刷新与新标签页回到同一空间、同一条变更请求与同一条分支，不需要重新选择；另一名成员打开同一地址看到同一条变更请求（AC#4）', async ({
  page,
  browser
}) => {
  const fixture = await roleFixture(page.request);
  const space = fixture.spaces.review;
  await login(page, fixture.accounts.editor);
  await selectTeam(page, space.name);
  await createTask(page, '恢复位置');
  await createRecord(page, '资产分类', { 分类名: '已推送的' });
  await pushBranch(page);
  await createPr(page);
  await expect(page).toHaveURL(/\/changes\/[^/]+$/);
  const address = new URL(page.url()).pathname;
  await openView(page, '分支');
  await createRecord(page, '资产分类', { 分类名: '未推送的' });
  await page.goto(address);
  await page.reload();
  await expect(page).toHaveURL(new RegExp(`${address}$`));
  await expect(toggle(page)).toHaveText(space.name);
  await expect(page.getByRole('heading', { name: '恢复位置', exact: true })).toBeVisible();
  const tab = await secondTab(page);
  await expect(tab).toHaveURL(new RegExp(`${address}$`));
  await expect(tab.getByRole('heading', { name: '恢复位置', exact: true })).toBeVisible();
  await tab.close();
  const reviewerContext = await browser.newContext();
  const reviewer = await reviewerContext.newPage();
  await login(reviewer, fixture.accounts.reviewer, address);
  await expect(reviewer).toHaveURL(new RegExp(`${address}$`));
  await expect(reviewer.getByRole('heading', { name: '恢复位置', exact: true })).toBeVisible();
  await reviewerContext.close();
});

test('旧地址 /collaboration：回到上次停留的空间页面；邀请片段带到空间列表页（AC#6）', async ({ page }) => {
  const fixture = await roleFixture(page.request);
  const space = fixture.spaces.direct;
  await login(page, fixture.accounts.admin);
  await selectTeam(page, space.name);
  await page.getByTestId('space-history').click();
  await expect(page).toHaveURL(/\/history$/);
  await page.goto('/collaboration');
  await expect(page).toHaveURL(new RegExp(`${spaceUrl(space, 'history')}$`.replaceAll('~', '\\~')));
  await page.goto('/collaboration#join=placeholder');
  await expect(page).toHaveURL(/\/s#join=placeholder$/);
  await expect(page.getByTestId('invitation-link-input')).toHaveValue(/#join=placeholder$/);
});

test('非成员：直接打开真实空间与不存在的空间都是同一张「无权访问或空间不存在」页，不出现空间名；绕过界面读不到行、命令被拒（AC#7）', async ({
  page
}) => {
  const fixture = await roleFixture(page.request, 1);
  const space = fixture.spaces.review;
  const [stranger] = fixture.extra;
  await login(page, stranger);
  for (const target of [spaceUrl(space), spaceUrl({ teamId: 'missing-team', appId: space.appId, name: '' })]) {
    await page.goto(target);
    const unavailable = page.getByTestId('space-unavailable');
    await expect(unavailable).toHaveAttribute('data-reason', 'no-access');
    await expect(page.locator('body')).not.toContainText(space.name);
    await expect(page).not.toHaveTitle(new RegExp(space.name));
    await unavailable.getByTestId('space-unavailable-to-spaces').click();
    await expect(page).toHaveURL(/\/s$/);
  }
  const stack = { supabaseUrl: fixture.supabaseUrl, supabaseKey: fixture.supabaseKey };
  expect(await rows(page, stack, `admin_members?${scope(space)}&select=user_id`)).toEqual([]);
  expect(await rows(page, stack, `admin_workspaces?${scope(space)}&select=head`)).toEqual([]);
  await expectForbidden(page, stack, space, {
    type: 'task',
    id: 'stranger-task',
    name: 'stranger',
    expectedHead: 'unknown',
    operationId: crypto.randomUUID()
  });
});
