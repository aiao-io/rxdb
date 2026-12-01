import { expect, test, type Page, type Request } from '@playwright/test';
import { encodeSpaceId } from '../../src/client/space-directory.js';
import { roleFixture } from '../fixtures.js';
import {
  createRecord,
  createTask,
  deleteRecord,
  editor,
  editRecord,
  expectForbidden,
  expectList,
  login,
  selectTeam,
  syncGroup
} from '../support/index.js';

/**
 * 团队空间的实体页（ADMIN-US-238）的三端用例：三个 Playwright 项目跑同一份文件（AC#11）。
 */

const badge = (page: Page) => syncGroup(page).getByTestId('sync-pushable-count');

/** 记下页面发往命令入口的请求（只看 POST）。 */
function commandLog(page: Page) {
  const sent: string[] = [];
  page.on('request', (request: Request) => {
    if (request.method() === 'POST' && request.url().includes('/commands')) sent.push(request.url());
  });
  return sent;
}

test('每个实体各有地址，是本机数据同一套列表；浏览不产生修改；空间里没有的实体显示失败态（AC#1）', async ({ page }) => {
  const fixture = await roleFixture(page.request);
  const space = fixture.spaces.review;
  await login(page, fixture.accounts.viewer);
  await selectTeam(page, space.name);
  const links = page.getByTestId('space-entity-nav-link');
  await expect(links).toHaveCount(3);
  for (let index = 0; index < 3; index++) {
    await links.nth(index).click();
    await expect(page).toHaveURL(/\/entities\/[^/]+\/[^/]+$/);
    await expect(editor(page).locator('canvas').first()).toBeVisible();
  }
  await expect(badge(page)).toHaveCount(0);
  // 空间里没有的实体（planning 夹具只在本机数据里）：失败态，不落到本机数据的同名实体
  await page.goto(`/s/${encodeSpaceId(space)}/entities/planning/Project`);
  await expect(page.getByTestId('entity-load-failed')).toBeVisible();
});

test('在自己的分支上保存：每次立即生效、不推送，↑N 按记录计；刷新后修改都在；保存期间命令入口没有收到请求（AC#2）', async ({
  page
}) => {
  const fixture = await roleFixture(page.request);
  const space = fixture.spaces.review;
  await login(page, fixture.accounts.editor);
  await selectTeam(page, space.name);
  await createTask(page, '实体页编辑');
  const sent = commandLog(page);
  await createRecord(page, '资产分类', { 分类名: '新增的分类' });
  await createRecord(page, '资产分类', { 分类名: '要删的分类' });
  await editRecord(page, '资产分类', ['name', '新增的分类'], { 分类名: ['新增的分类', '改过的分类'] });
  await deleteRecord(page, '资产分类', ['name', '要删的分类']);
  await expect(badge(page)).toHaveText('1');
  expect(sent).toEqual([]);
  await page.reload();
  await expectList(page, '资产分类', 'name', ['改过的分类']);
  await expect(badge(page)).toHaveText('1');
});

test('只读成员：没有新增入口、列表上方常驻写明角色的只读说明；绕过界面上传被服务端拒绝（AC#3）', async ({ page }) => {
  const fixture = await roleFixture(page.request);
  const space = fixture.spaces.review;
  await login(page, fixture.accounts.viewer);
  await selectTeam(page, space.name);
  await expect(editor(page).locator('canvas').first()).toBeVisible();
  const notice = page.getByTestId('space-entity-readonly');
  await expect(notice).toContainText('只读成员');
  await expect(notice).toHaveAttribute('role', 'status');
  await expect(editor(page).getByRole('button', { name: '+ 新增', exact: true })).toHaveCount(0);
  await expectForbidden(page, { supabaseUrl: fixture.supabaseUrl, supabaseKey: fixture.supabaseKey }, space, {
    type: 'task',
    id: crypto.randomUUID(),
    name: '只读成员',
    expectedHead: 'unknown',
    operationId: crypto.randomUUID()
  });
});

test('内嵌编辑区与主干只读表都不在了；分支面板与状态条在实体页上方，创建变更请求、另存为新分支、放弃修改仍可用（AC#7）', async ({
  page
}) => {
  const fixture = await roleFixture(page.request);
  const space = fixture.spaces.direct;
  await login(page, fixture.accounts.editor);
  await selectTeam(page, space.name);
  await createTask(page, '上下文区');
  await createRecord(page, '资产分类', { 分类名: '上下文区的分类' });
  await expect(page.getByTestId('team-editor')).toHaveCount(0);
  await expect(page.locator('[data-shared-head]')).toHaveCount(0);
  await expect(page.getByTestId('space-workspace')).toHaveCount(0);
  await expect(page.getByRole('button', { name: '另存为新任务…', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: '放弃修改', exact: true })).toBeVisible();
  await expect(editor(page)).toBeVisible();
});
