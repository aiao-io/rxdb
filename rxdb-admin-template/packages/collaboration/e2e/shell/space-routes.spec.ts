import { expect, test, type Page } from '@playwright/test';
import { deliveredSpaceRoutes, encodeSpaceId } from '../../src/client/space-directory.js';
import { roleFixture } from '../fixtures.js';
import {
  accountMenu,
  act,
  bilingual,
  branchChip,
  createPr,
  createRecord,
  createTask,
  enterWorkbench,
  expectForbidden,
  expectInviteState,
  expectList,
  expectUnpushed,
  firstOpenOnNewDevice,
  localCategoryNames,
  login,
  openView,
  pushBranch,
  rows,
  scope,
  secondTab,
  syncAction,
  syncGroup,
  t
} from '../support/index.js';

/**
 * 进入共享工作台、路由与上下文恢复（ADMIN-US-237，D-25 改写）的三端用例：三个 Playwright 项目跑同一份文件（AC#11）。
 */

/** 路由清单里页面已交付、有菜单项的段，按菜单顺序。 */
const menuKeys = deliveredSpaceRoutes.flatMap(route => (route.menu ? [route.menu.key] : []));
/** 「设置」组的菜单项（成员与权限、邀请成员、邀请记录、主干保护）：只对持有 manage 的成员显示。 */
const settingsKeys = deliveredSpaceRoutes.flatMap(route => (route.menu?.group === 'settings' ? [route.menu.key] : []));
/** 没有 manage 的成员看到的菜单项。 */
const memberMenuKeys = menuKeys.filter(key => !settingsKeys.includes(key));
/** 工作台的第一个实体页（站点根在概览交付之前落到这里）。 */
const firstEntityPage = /\/entities\/[^/]+\/[^/?#]+$/;

/** 侧栏里工作台菜单项的标识，按出现顺序。 */
function sidebarKeys(page: Page) {
  return page
    .locator('[data-testid^="space-"]')
    .evaluateAll(nodes =>
      nodes
        .map(node => (node as HTMLElement).dataset['testid']!)
        .filter(id =>
          /^space-(my-changes|changes|branches|history|audit|notifications|members|invite|invitations|protection)$/.test(
            id
          )
        )
    );
}

test(
  '登录后直接进入工作台的首页，地址里没有工作台标识；顶栏没有空间切换器与位置标识，账号菜单里没有空间清单；旧地址 /s 也到首页（AC#1）',
  bilingual,
  async ({ page, browser }) => {
    const fixture = await roleFixture(page.request);
    for (const account of [fixture.accounts.admin, fixture.accounts.viewer]) {
      const context = account === fixture.accounts.admin ? null : await browser.newContext();
      const tab = context ? await context.newPage() : page;
      await login(tab, account);
      await enterWorkbench(tab);
      await expect(tab).toHaveURL(firstEntityPage);
      expect(new URL(tab.url()).pathname).not.toContain(encodeSpaceId(fixture.workbench));
      await expect(tab.getByTestId('shell-location')).toHaveCount(0);
      await expect(tab.getByTestId('space-switcher')).toHaveCount(0);
      await accountMenu(tab).click();
      await expect(tab.getByTestId('account-menu')).not.toContainText(fixture.workbench.name);
      await expect(tab.getByTestId('account-menu')).not.toContainText(t('接受邀请'));
      await tab.keyboard.press('Escape');
      await tab.goto('/s');
      await expect(tab).toHaveURL(firstEntityPage);
      await context?.close();
    }
  }
);

test(
  '侧栏是工作台的菜单、与路由清单逐项相同，成员页只在管理员的侧栏出现；协作页原有的团队切换与分区页签不再出现（AC#2、AC#11）',
  bilingual,
  async ({ page, browser }) => {
    const fixture = await roleFixture(page.request);
    await login(page, fixture.accounts.admin);
    await enterWorkbench(page);
    // 菜单随授权快照出现成员页：等工作台库打开、权限读到
    await expect.poll(() => sidebarKeys(page)).toEqual(menuKeys);
    // 「数据」组就是注册清单（ADMIN-US-246）：资产三个与 planning 两个
    await expect(page.getByTestId('space-entity-nav-link')).toHaveCount(5);
    await expect(page.locator('.collaboration [role="tablist"]')).toHaveCount(0);
    // 只读成员：没有成员页的菜单项
    const viewerContext = await browser.newContext();
    const viewer = await viewerContext.newPage();
    await login(viewer, fixture.accounts.viewer);
    await enterWorkbench(viewer);
    await expect.poll(() => sidebarKeys(viewer)).toEqual(memberMenuKeys);
    await viewerContext.close();
  }
);

test(
  '刷新与新标签页回到同一条变更请求与同一条分支，不需要重新选择；另一名成员打开同一地址看到同一条变更请求（AC#4）',
  bilingual,
  async ({ page, browser }) => {
    const fixture = await roleFixture(page.request);
    await login(page, fixture.accounts.editor);
    await enterWorkbench(page);
    await createTask(page, '恢复位置');
    await createRecord(page, '资产分类', { 分类名: '已推送的' });
    await pushBranch(page);
    await createPr(page);
    await expect(page).toHaveURL(/\/changes\/[^/]+$/);
    const address = new URL(page.url()).pathname;
    await openView(page, '分支');
    await createRecord(page, '资产分类', { 分类名: '仅本机的分类' });
    await page.goto(address);
    await page.reload();
    await expect(page).toHaveURL(new RegExp(`${address}$`));
    await expect(page.getByRole('heading', { name: '恢复位置', exact: true })).toBeVisible();
    await expect(page.getByTestId('branch-chip')).toContainText(t('分支：{v0}', { v0: '恢复位置' }));
    // 未推送的修改都在：芯片上的未推送数仍是 1，分支上的列表里也有这条记录
    await expectUnpushed(page, 1);
    const tab = await secondTab(page);
    await expect(tab).toHaveURL(new RegExp(`${address}$`));
    await expect(tab.getByRole('heading', { name: '恢复位置', exact: true })).toBeVisible();
    await expect(tab.getByTestId('branch-chip')).toContainText(t('分支：{v0}', { v0: '恢复位置' }));
    await expectUnpushed(tab, 1);
    await tab.close();
    await openView(page, '分支');
    await expectList(page, '资产分类', 'name', ['已推送的', '仅本机的分类']);
    const reviewerContext = await browser.newContext();
    const reviewer = await reviewerContext.newPage();
    await login(reviewer, fixture.accounts.reviewer, address);
    await expect(reviewer).toHaveURL(new RegExp(`${address}$`));
    // 另一名成员在这台设备上第一次进入工作台：先载入主干
    await expect(reviewer.getByRole('heading', { name: '恢复位置', exact: true })).toBeVisible(firstOpenOnNewDevice);
    // 看不到我未推送的修改：页面上没有这条记录，分支芯片没有未推送数
    await expect(reviewer.locator('body')).not.toContainText('仅本机的分类');
    await expectUnpushed(reviewer, 0);
    await reviewerContext.close();
  }
);

test(
  '旧地址：/collaboration、/s 到首页，/s/〈原空间标识〉/changes 与 /s/〈原空间标识〉/changes/〈标识〉 到工作台的同名页面；新邀请链接是站点根加邀请片段（AC#6）',
  bilingual,
  async ({ page }) => {
    const fixture = await roleFixture(page.request);
    const old = encodeSpaceId(fixture.workbench);
    await login(page, fixture.accounts.editor);
    await enterWorkbench(page);
    await createTask(page, '旧地址');
    await createRecord(page, '资产分类', { 分类名: '旧地址的' });
    await pushBranch(page);
    await createPr(page);
    const change = new URL(page.url()).pathname;
    expect(change).toMatch(/^\/changes\/[^/]+$/);
    for (const legacy of ['/collaboration', '/s']) {
      await page.goto(legacy);
      await expect(page).toHaveURL(firstEntityPage);
    }
    await page.goto(`/s/${old}/changes`);
    await expect(page).toHaveURL(/\/changes$/);
    await page.goto(`/s/${old}${change}?view=x`);
    await expect(page).toHaveURL(new RegExp(`${change}\\?view=x$`));
    await expect(page.getByRole('heading', { name: '旧地址', exact: true })).toBeVisible();
    // 侧栏与账号菜单里不再有「团队协作」入口
    await expect(page.getByTestId('collaboration-nav-link')).toHaveCount(0);
    await expect(page.getByTestId('admin-sidebar')).not.toContainText(/团队协作|team collaboration/i);
    await accountMenu(page).click();
    await expect(page.getByTestId('account-menu')).not.toContainText(/团队协作|team collaboration/i);
    await page.keyboard.press('Escape');
    // 管理员新建的邀请链接：站点根加邀请片段，地址里没有工作台标识
    const admin = await (await page.context().browser())!.newContext();
    const adminPage = await admin.newPage();
    await login(adminPage, fixture.accounts.admin);
    await enterWorkbench(adminPage);
    await openView(adminPage, '邀请成员');
    await adminPage.getByLabel(t('邀请邮箱'), { exact: true }).fill(`new-${crypto.randomUUID()}@example.test`);
    await adminPage.getByRole('button', { name: t('创建邀请链接'), exact: true }).click();
    const link = adminPage.getByLabel(t('邀请链接（发送给目标邮箱用户）'), { exact: true });
    await expect(link).toHaveValue(/^https?:\/\/[^/]+\/#join=/);
    expect(await link.inputValue()).not.toContain(old);
    await admin.close();
  }
);

test(
  '不是成员：首页、/changes 与旧地址都到「还不是成员」页，不显示工作台数据；带邀请的旧链接带出邀请、接受后进入工作台；登录不会成为管理员（AC#6、AC#7）',
  bilingual,
  async ({ page, browser }) => {
    const fixture = await roleFixture(page.request, 2);
    const space = fixture.workbench;
    const [stranger, invited] = fixture.extra;
    await login(page, stranger);
    for (const target of ['/', '/changes', '/collaboration', '/s', `/s/${encodeSpaceId(space)}/changes`]) {
      await page.goto(target);
      await expect(page.getByTestId('space-unavailable')).toHaveAttribute('data-reason', 'not-member');
      await expect(page.locator('body')).not.toContainText(space.name);
    }
    await expect(page.getByTestId('workbench-sync-group')).toHaveCount(0);
    // 绕过界面：读不到任何行，命令被服务端拒绝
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
    // 管理员给第二个账号发邀请；受邀人从旧链接 /collaboration#join=… 打开，落到「还不是成员」页并带出邀请的落地卡片
    const adminContext = await browser.newContext();
    const admin = await adminContext.newPage();
    await login(admin, fixture.accounts.admin);
    await enterWorkbench(admin);
    const token = crypto.randomUUID();
    const id = crypto.randomUUID();
    await act(admin, space, {
      type: 'invite',
      id,
      email: invited.email,
      permissions: ['read'],
      tokenHash: token,
      expiresAt: Date.now() + 3600000,
      expectedVersion: 0
    });
    await adminContext.close();
    const invitedContext = await browser.newContext();
    const guest = await invitedContext.newPage();
    const ticket = encodeURIComponent(JSON.stringify({ teamId: space.teamId, appId: space.appId, id, token }));
    await login(guest, invited, `/collaboration#join=${ticket}`);
    await expect(guest.getByTestId('space-unavailable')).toHaveAttribute('data-reason', 'not-member');
    // 页面地址带着邀请：落地卡片自动显示，点「加入」进入工作台（ADMIN-US-245）
    await expectInviteState(guest, 'joinable');
    await guest.getByTestId('invite-join').click();
    await enterWorkbench(guest);
    await expect(guest).toHaveURL(firstEntityPage);
    // 受邀为只读与评论：不是管理员，侧栏没有成员页
    await expect.poll(() => sidebarKeys(guest)).toEqual(memberMenuKeys);
    await invitedContext.close();
  }
);

test(
  '曾是成员、此设备留有锁定的副本：首页与 /changes 都到无权访问页，不显示要求重新登录的锁定页，也不显示工作台数据（AC#7）',
  bilingual,
  async ({ page, browser }) => {
    const fixture = await roleFixture(page.request);
    const space = fixture.workbench;
    await login(page, fixture.accounts.viewer);
    await enterWorkbench(page);
    // 管理员把只读成员移出工作台
    const adminContext = await browser.newContext();
    const admin = await adminContext.newPage();
    await login(admin, fixture.accounts.admin);
    await enterWorkbench(admin);
    const stack = { supabaseUrl: fixture.supabaseUrl, supabaseKey: fixture.supabaseKey };
    const [membership] = await rows<{ generation: number }>(
      admin,
      stack,
      `admin_members?${scope(space)}&user_id=eq.${fixture.accounts.viewer.id}&select=generation`
    );
    await act(admin, space, {
      type: 'member',
      userId: fixture.accounts.viewer.id,
      permissions: [],
      active: false,
      expectedGeneration: membership!.generation
    });
    await adminContext.close();
    for (const target of ['/', '/changes']) {
      await page.goto(target);
      await expect(page.getByTestId('space-unavailable')).toHaveAttribute(
        'data-reason',
        'no-access',
        firstOpenOnNewDevice
      );
      await expect(page.locator('body')).not.toContainText(space.name);
      await expect(page.getByTestId('space-unavailable-sign-in')).toHaveCount(0);
    }
  }
);

test(
  '本机数据（未同步）：从账号菜单进入 /local，各页都在 /local 下、顶部常驻横幅、没有同步组；只用键盘走到横幅「回到工作台」到首页（AC#12、AC#10 的在线部分）',
  bilingual,
  async ({ page }) => {
    const fixture = await roleFixture(page.request);
    await login(page, fixture.accounts.editor);
    await enterWorkbench(page);
    await accountMenu(page).click();
    await expect(page.getByTestId('account-local-data')).toContainText(t('本机数据（未同步）'));
    await page.getByTestId('account-local-data').click();
    await expect(page).toHaveURL(/\/local$/);
    await expect(page.getByTestId('workbench-sync-group')).toHaveCount(0);
    const banner = page.getByTestId('local-data-banner');
    await expect(banner).toBeVisible();
    await expect(banner).toContainText(t('本机数据（未同步）'));
    await expect(banner).toContainText(t('这些数据只在此设备上，不会进入工作台，其他成员也看不到。'));
    await expect(page.getByRole('region', { name: t('本机数据（未同步）') })).toBeVisible();
    // 侧栏是本机数据的菜单：菜单项的链接都在 /local 下（品牌链接回到工作台的首页，不算菜单项）
    const hrefs = await page
      .locator('aside li a[href]')
      .evaluateAll(nodes => nodes.map(node => node.getAttribute('href')));
    expect(hrefs.length).toBeGreaterThan(0);
    expect(hrefs.every(href => href?.startsWith('/local/'))).toBe(true);
    for (const path of ['/local/dashboard', '/local/entities/assets/Asset', '/local/search', '/local/backup']) {
      await page.goto(path);
      await expect(page.getByTestId('local-data-banner')).toBeVisible();
      await expect(page.getByTestId('workbench-sync-group')).toHaveCount(0);
    }
    // 过渡重定向：工作台的概览、搜索与备份交付之前到本机数据的同名页面
    for (const path of ['/dashboard', '/search', '/backup']) {
      await page.goto(`${path}?q=1`);
      await expect(page).toHaveURL(new RegExp(`/local${path}\\?q=1$`));
    }
    // 只用键盘走到「回到工作台」
    const back = page.getByTestId('local-data-back');
    for (let step = 0; step < 80 && !(await back.evaluate(node => node === document.activeElement)); step++)
      await page.keyboard.press('Tab');
    await expect(back).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(firstEntityPage);
    await enterWorkbench(page);
  }
);

test(
  '首次进入载入完成后经账号菜单去本机数据、再点横幅回到工作台：不再载入，也不下载主干版本；管理员与只读成员各一次（AC#2）',
  bilingual,
  async ({ browser, page }) => {
    const fixture = await roleFixture(page.request);
    for (const account of [fixture.accounts.admin, fixture.accounts.viewer]) {
      const context = await browser.newContext();
      const tab = await context.newPage();
      const downloads: string[] = [];
      tab.on('request', request => {
        if (request.url().includes('/rpc/admin_commit_exchange')) downloads.push(request.url());
      });
      await login(tab, account);
      await enterWorkbench(tab);
      // 此设备第一次进入：载入时下载过主干版本
      const loaded = downloads.length;
      expect(loaded).toBeGreaterThan(0);
      await accountMenu(tab).click();
      await tab.getByTestId('account-local-data').click();
      await expect(tab).toHaveURL(/\/local$/);
      await expect(tab.getByTestId('local-data-banner')).toBeVisible();
      await tab.getByTestId('local-data-back').click();
      await expect(tab).toHaveURL(firstEntityPage);
      await enterWorkbench(tab);
      await expect(tab.getByTestId('space-loading')).toHaveCount(0);
      await expect(tab.getByTestId('space-unavailable')).toHaveCount(0);
      expect(downloads.length).toBe(loaded);
      await context.close();
    }
  }
);

test(
  '工作台与本机数据之间往返：本机数据的地址、侧栏与数据都是本机的、没有同步组；期间请求的回执与新通知到达，本机数据不变；回到工作台，2 条未推送的修改都在，那条请求按原请求确认结果、不重复生效，新通知可见；另一个标签页始终停在工作台（AC#3）',
  bilingual,
  async ({ page, browser }) => {
    const fixture = await roleFixture(page.request);
    const space = fixture.workbench;
    const stack = { supabaseUrl: fixture.supabaseUrl, supabaseKey: fixture.supabaseKey };
    await login(page, fixture.accounts.editor);
    await enterWorkbench(page);
    // 一条已送审的分支：另一名成员评论它时，我收到通知
    await createTask(page, '收通知的分支');
    await createRecord(page, '资产分类', { 分类名: '送审的分类' });
    await pushBranch(page);
    await createPr(page);
    const prId = new URL(page.url()).pathname.split('/').at(-1)!;
    // 往返的分支：先存 1 条并发出推送，推送在途时再存 2 条
    await createTask(page, '往返的分支');
    await createRecord(page, '资产分类', { 分类名: '在途的分类' });
    const workbenchAddress = page.url();
    const other = await secondTab(page);
    await enterWorkbench(other);
    const commitsBefore = (await rows(page, stack, `admin_commits?${scope(space)}&select=id`)).length;
    const sent: string[] = [];
    page.on('request', request => {
      if (request.method() !== 'POST' || !request.url().includes('/commands')) return;
      const body = request.postDataJSON() as { type?: string; operationId?: string } | null;
      if (body?.type === 'upload') sent.push(body.operationId ?? '');
    });
    let release: () => void = () => undefined;
    const released = new Promise<void>(resolve => (release = resolve));
    await page.route('**/collaboration-api/workspaces/*/*/commands', async route => {
      const body = route.request().postDataJSON() as { type?: string } | null;
      if (body?.type === 'upload') await released;
      await route.continue();
    });
    await syncAction(page).click();
    await page.getByTestId('push-confirm-submit').click();
    await expect(syncAction(page)).toHaveAttribute('aria-busy', 'true');
    await createRecord(page, '资产分类', { 分类名: '工作台里的甲' });
    await createRecord(page, '资产分类', { 分类名: '工作台里的乙' });
    // 经账号菜单进入本机数据：地址、侧栏与数据都是本机数据的，页面上没有同步组与 ↑N
    await accountMenu(page).click();
    await page.getByTestId('account-local-data').click();
    await expect(page).toHaveURL(/\/local$/);
    await expect(page.getByTestId('local-data-banner')).toBeVisible();
    await page.locator('aside a[href="/local/entities/assets/AssetCategory"]').first().click();
    await expect(page).toHaveURL(/\/local\/entities\/assets\/AssetCategory$/);
    await expect.poll(() => localCategoryNames(page), firstOpenOnNewDevice).toEqual([]);
    await expect(syncGroup(page)).toHaveCount(0);
    await expect(branchChip(page)).toHaveCount(0);
    // 期间：那条请求的回执到达，另一名成员在我的变更请求里留言，我收到通知
    const landed = page.waitForResponse(
      response =>
        response.request().method() === 'POST' &&
        response.url().includes('/commands') &&
        (response.request().postDataJSON() as { type?: string }).type === 'upload'
    );
    release();
    await landed;
    const reviewerContext = await browser.newContext();
    const reviewer = await reviewerContext.newPage();
    await login(reviewer, fixture.accounts.reviewer);
    await enterWorkbench(reviewer);
    await act(reviewer, space, {
      type: 'thread',
      id: crypto.randomUUID(),
      prId,
      candidateId: null,
      recordId: null,
      field: null,
      body: '本机数据期间来的评论',
      required: false,
      mentions: []
    });
    await reviewerContext.close();
    // 本机数据的页面与记录不变
    await expect(page.getByTestId('local-data-banner')).toBeVisible();
    await expect(syncGroup(page)).toHaveCount(0);
    expect(await localCategoryNames(page)).toEqual([]);
    // 回到工作台：分支还是这一条，推送在途时存的 2 条都在；那条请求按原请求确认结果
    await page.getByTestId('local-data-back').click();
    await enterWorkbench(page);
    await expect(branchChip(page)).toContainText(t('分支：{v0}', { v0: '往返的分支' }));
    // 那条请求的结果按原请求确认：推送成功，没有留下结果不确定的待确认请求
    await expect(page.getByTestId('sync-result')).toHaveAttribute('data-kind', 'success', firstOpenOnNewDevice);
    await expect(syncGroup(page).getByTestId('sync-attention-link')).toHaveCount(0);
    await openView(page, '分支');
    await expectUnpushed(page, 2);
    await expectList(page, '资产分类', 'name', ['在途的分类', '工作台里的甲', '工作台里的乙']);
    // 不重复生效：只发出过一次上传（同一个幂等键），云端只多 1 个版本
    expect(new Set(sent).size).toBe(1);
    expect((await rows(page, stack, `admin_commits?${scope(space)}&select=id`)).length).toBe(commitsBefore + 1);
    // 新通知可见
    await openView(page, '通知');
    await expect(page.getByRole('heading', { name: t('通知（{v0} 条未读）', { v0: 1 }) })).toBeVisible();
    // 另一个标签页始终停在工作台
    await expect(other).toHaveURL(workbenchAddress);
    await expect(syncGroup(other)).toBeVisible();
  }
);
