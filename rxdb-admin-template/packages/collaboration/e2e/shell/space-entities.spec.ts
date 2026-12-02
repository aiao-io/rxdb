import { expect, test, type CDPSession, type Page, type Request } from '@playwright/test';
import { roleFixture } from '../fixtures.js';
import {
  accountContext,
  actionIcon,
  bilingual,
  branchChip,
  createPr,
  createRecord,
  createTask,
  deleteRecord,
  editor,
  editRecord,
  enterWorkbench,
  entityTab,
  expectForbidden,
  expectList,
  field,
  fillField,
  freshOtp,
  listRecords,
  login,
  logout,
  mainRecords,
  openView,
  pushBranch,
  rowOf,
  syncGroup,
  t,
  uiLanguage
} from '../support/index.js';

/**
 * 团队空间的实体页（ADMIN-US-238）的三端用例：三个 Playwright 项目跑同一份文件（AC#11）。
 */

const badge = (page: Page) => syncGroup(page).getByTestId('sync-pushable-count');
const addButton = (page: Page) => editor(page).getByRole('button', { name: t('+ 新增'), exact: true });
const writeBlocked = (page: Page) => editor(page).getByTestId('entity-write-blocked');
/** 侧栏空间菜单里的「变更请求」（模态对话框打开时侧栏不在无障碍树里，按标识找）。 */
const changesLink = (page: Page) => page.getByTestId('space-changes').first();

/** 记下页面发往命令入口的请求（只看 POST）。 */
function commandLog(page: Page) {
  const sent: string[] = [];
  page.on('request', (request: Request) => {
    if (request.method() === 'POST' && request.url().includes('/commands')) sent.push(request.url());
  });
  return sent;
}

/** 列表里当前列出的分类名（不重选实体，保留地址里的筛选）。 */
async function listedNames(page: Page): Promise<unknown[]> {
  return ((await listRecords(page, ['name'])) ?? []).map(record => record['name']).sort();
}

/**
 * 让授权函数答 503（ADMIN-US-238 AC#9）：页面由离线外壳的 Service Worker 控制，Playwright 的 route 拦不到回落到网络的请求，
 * 改在浏览器的网络层拦下授权函数的 POST。返回放开拦截的函数。
 */
async function failGrants(page: Page): Promise<() => Promise<void>> {
  const cdp: CDPSession = await page.context().newCDPSession(page);
  let failing = true;
  cdp.on('Fetch.requestPaused', event => {
    const request = event.request as { method: string };
    if (failing && request.method === 'POST')
      void cdp.send('Fetch.fulfillRequest', {
        requestId: event.requestId,
        responseCode: 503,
        responseHeaders: [
          { name: 'Content-Type', value: 'application/json' },
          { name: 'Access-Control-Allow-Origin', value: '*' }
        ],
        body: Buffer.from(JSON.stringify({ message: 'Service Unavailable' })).toString('base64')
      });
    else void cdp.send('Fetch.continueRequest', { requestId: event.requestId });
  });
  await cdp.send('Fetch.enable', { patterns: [{ urlPattern: '*/rest/v1/rpc/rxdb_caller_grants*' }] });
  return async () => {
    failing = false;
    await cdp.send('Fetch.disable');
    await cdp.detach();
  };
}

test(
  '每个实体各有地址，是本机数据同一套列表；浏览不产生修改；断网后同样可用；空间里没有的实体显示失败态（AC#1）',
  bilingual,
  async ({ page }) => {
    const fixture = await roleFixture(page.request);
    await login(page, fixture.accounts.viewer);
    await enterWorkbench(page);
    const links = page.getByTestId('space-entity-nav-link');
    await expect(links).toHaveCount(3);
    for (let index = 0; index < 3; index++) {
      await links.nth(index).click();
      await expect(page).toHaveURL(/\/entities\/[^/]+\/[^/]+$/);
      await expect(editor(page).locator('canvas').first()).toBeVisible();
    }
    await expect(badge(page)).toHaveCount(0);
    // 断网后冷启动同一个实体页：不联网进入此设备载入过的空间，列表照常可用
    await expect(page.locator('.collaboration')).toHaveAttribute('data-offline-ready', 'true');
    const here = page.url();
    await page.context().setOffline(true);
    await page.reload();
    await expect(editor(page).locator('canvas').first()).toBeVisible();
    expect(page.url()).toBe(here);
    await expect(badge(page)).toHaveCount(0);
    await page.context().setOffline(false);
    // 工作台里没有的实体（planning 夹具只在本机数据里）：失败态，不落到本机数据的同名实体
    await page.goto('/entities/planning/Project');
    await expect(page.getByTestId('entity-load-failed')).toBeVisible();
  }
);

test(
  '主干有分属多个实体的记录：只读成员按列排序、滚到底、以查看方式打开详情后直接关闭，断网后重复；列出的与主干一致，全程没有修改（AC#1、AC#3 的查看方式）',
  bilingual,
  async ({ page, browser, baseURL }) => {
    const fixture = await roleFixture(page.request, 0, 'none');
    // 管理员（持有合并权）在无需审核的工作台里建两个实体的记录，经变更请求合并进主干
    const adminSide = await accountContext(browser, baseURL, fixture.accounts.admin);
    const admin = adminSide.page;
    await enterWorkbench(admin);
    await createTask(admin, '主干种子');
    await createRecord(admin, '资产分类', { 分类名: '乙分类' });
    await createRecord(admin, '资产分类', { 分类名: '甲分类' });
    await createRecord(admin, '资产', { 名称: '甲资产' }, { 分类: '甲分类' });
    await pushBranch(admin);
    await createPr(admin);
    await admin.getByRole('button', { name: t('送审'), exact: true }).click();
    // 送审改了变更请求的版本：等列表跟上再生成预览，否则命令带的是旧版本（「版本已变化」）
    await expect(admin.getByRole('button', { name: `主干种子 · ${t('待审核')}`, exact: true })).toBeVisible();
    await admin.getByRole('button', { name: t('生成合并预览并检查'), exact: true }).click();
    await expect(
      admin.getByText(t('未解决冲突：{v0} · 检查错误：{v1}', { v0: 0, v1: 0 }), { exact: true })
    ).toBeVisible();
    await admin.getByRole('button', { name: t('合并到主干'), exact: true }).click();
    await expect(admin.getByRole('button', { name: `主干种子 · ${t('已合并')}`, exact: true })).toBeVisible();
    await adminSide.context.close();

    await login(page, fixture.accounts.viewer);
    await enterWorkbench(page);
    await expect(page.locator('.collaboration')).toHaveAttribute('data-offline-ready', 'true');
    for (const online of [true, false]) {
      if (!online) {
        await page.context().setOffline(true);
        await page.reload();
      }
      await expectList(page, '资产', 'name', ['甲资产']);
      await expectList(page, '资产分类', 'name', ['甲分类', '乙分类']);
      // 排序：按分类名降序，列表跟着重排
      await editor(page).getByText(t('排序'), { exact: true }).click();
      await page.getByLabel(t('添加排序字段')).selectOption('name');
      await page.getByLabel(t('{p0}排序方向').replace('{p0}', t('分类名'))).selectOption('desc');
      await expect
        .poll(async () => ((await listRecords(page, ['name'])) ?? []).map(record => record['name']))
        .toEqual(['乙分类', '甲分类']);
      await page.keyboard.press('Escape');
      // 滚到底：最后一行可见
      await editor(page)
        .locator('canvas')
        .first()
        .evaluate(canvas => {
          const table = (
            canvas as unknown as {
              __vtable__: { rowCount: number; scrollToCell(cell: { col: number; row: number }): void };
            }
          ).__vtable__;
          table.scrollToCell({ col: 0, row: table.rowCount - 1 });
        });
      // 以查看方式打开一条记录的详情：没有保存入口，字段只读；直接关闭
      const view = await actionIcon(page, 'view-action', await rowOf(page, '资产分类', 'name', '甲分类'));
      await page.mouse.click(view.x, view.y);
      await expect(field(page, '分类名').locator('input')).toHaveValue('甲分类');
      await expect(page.getByRole('dialog').getByRole('button', { name: t('保存'), exact: true })).toHaveCount(0);
      await page.keyboard.press('Escape');
      await expect(page.getByRole('dialog')).toHaveCount(0);
      await expect(badge(page)).toHaveCount(0);
    }
    await page.context().setOffline(false);
  }
);

test(
  '在自己的分支上保存：每次立即生效、不推送，↑N 按记录计；刷新后修改都在；保存期间命令入口没有收到请求（AC#2）',
  bilingual,
  async ({ page, browser, baseURL }) => {
    const fixture = await roleFixture(page.request);
    await login(page, fixture.accounts.editor);
    await enterWorkbench(page);
    const main = await mainRecords(page, fixture, fixture.workbench);
    await createTask(page, '实体页编辑');
    const sent = commandLog(page);
    await createRecord(page, '资产分类', { 分类名: '新增的分类' });
    await createRecord(page, '资产分类', { 分类名: '要删的分类' });
    await editRecord(page, '资产分类', ['name', '新增的分类'], { 分类名: ['新增的分类', '改过的分类'] });
    await deleteRecord(page, '资产分类', ['name', '要删的分类']);
    await expect(badge(page)).toHaveText('1');
    expect(sent).toEqual([]);
    // 修改只在自己的分支上：主干不变，工作台的另一名成员看不到
    expect(await mainRecords(page, fixture, fixture.workbench)).toBe(main);
    const other = await accountContext(browser, baseURL, fixture.accounts.viewer);
    await enterWorkbench(other.page);
    await entityTab(other.page, '资产分类');
    await expect
      .poll(async () => {
        const names = (await listRecords(other.page, ['name']))?.map(record => record['name']);
        return names ? names.includes('改过的分类') : null;
      })
      .toBe(false);
    await other.context.close();
    await page.reload();
    await expectList(page, '资产分类', 'name', ['改过的分类']);
    await expect(badge(page)).toHaveText('1');
  }
);

test('团队空间从资产弹窗新建分类，两条记录都写入当前工作分支', bilingual, async ({ page }) => {
  const fixture = await roleFixture(page.request);
  await login(page, fixture.accounts.editor);
  await enterWorkbench(page);
  await createTask(page, '补录资产和分类');
  await entityTab(page, '资产');
  const path = '/entities/assets/Asset';
  await expect(page).toHaveURL(url => url.pathname === path);
  await addButton(page).click();
  await fillField(page, '名称', '团队打印机');

  const category = field(page, '分类');
  await category.getByRole('button', { name: t('新建{p0}').replace('{p0}', t('分类')), exact: true }).click();
  const categoryDialog = page
    .locator('.entity-detail-dialog')
    .filter({ has: field(page, '分类名') })
    .last();
  await categoryDialog
    .getByRole('group', { name: new RegExp(t('分类名')) })
    .getByRole('textbox')
    .fill('团队外设');
  await categoryDialog.getByRole('button', { name: t('保存'), exact: true }).click();
  await expect(categoryDialog).toBeHidden();
  await expect(category.getByRole('combobox')).toHaveText('团队外设');
  await expect(field(page, '名称').getByRole('textbox')).toHaveValue('团队打印机');

  await page.getByRole('button', { name: t('保存'), exact: true }).click();
  await expect(page).toHaveURL(url => url.pathname === path);
  await expect(badge(page)).toHaveText('2');
  await page.reload();
  await expectList(page, '资产', 'name', ['团队打印机']);
  await expectList(page, '资产分类', 'name', ['团队外设']);
});

test(
  '只读成员与审核者：没有新增入口、列表上方常驻写明角色的只读说明；绕过界面上传被服务端拒绝（AC#3）',
  bilingual,
  async ({ page }) => {
    const fixture = await roleFixture(page.request);
    const space = fixture.workbench;
    for (const [role, label] of [
      ['viewer', '只读成员'],
      ['reviewer', '审核者']
    ] as const) {
      await login(page, fixture.accounts[role]);
      await enterWorkbench(page);
      await expect(editor(page).locator('canvas').first()).toBeVisible();
      const notice = page.getByTestId('space-entity-readonly');
      await expect(notice).toContainText(t(label));
      await expect(notice).toHaveAttribute('role', 'status');
      await expect(addButton(page)).toHaveCount(0);
      await logout(page);
    }
    await login(page, await freshOtp(page.request, fixture.accounts.viewer));
    await expectForbidden(page, { supabaseUrl: fixture.supabaseUrl, supabaseKey: fixture.supabaseKey }, space, {
      type: 'task',
      id: crypto.randomUUID(),
      name: '只读成员',
      expectedHead: 'unknown',
      operationId: crypto.randomUUID()
    });
  }
);

test(
  '编辑表单有未保存的输入：离开前浏览器提示；点侧栏另一个菜单与后退都被拦下、焦点回到表单并提示；有未保存的标记；取消后可以离开（AC#4）',
  bilingual,
  async ({ page }) => {
    const fixture = await roleFixture(page.request);
    await login(page, fixture.accounts.editor);
    await enterWorkbench(page);
    await createTask(page, '未保存的输入');
    await entityTab(page, '资产');
    await entityTab(page, '资产分类');
    await addButton(page).click();
    await fillField(page, '分类名', '还没保存');
    const marker = page.locator('[data-testid="space-entities"] [data-unsaved-input]');
    await expect(marker).toBeVisible();
    // 刷新或关页：离开提示由 beforeunload 的默认行为被取消触发
    expect(
      await page.evaluate(() => {
        const event = new Event('beforeunload', { cancelable: true });
        window.dispatchEvent(event);
        return event.defaultPrevented;
      })
    ).toBe(true);
    const here = page.url();
    const inDialog = () => page.evaluate(() => !!document.activeElement?.closest('dialog[open], [role="dialog"]'));
    // 对话框是模态的：鼠标点不到侧栏，这里直接派发点击
    await changesLink(page).dispatchEvent('click');
    await expect(page.getByText(t('先在编辑界面里保存或取消未保存的输入'), { exact: true }).first()).toBeVisible();
    expect(page.url()).toBe(here);
    expect(await inDialog()).toBe(true);
    await page.goBack();
    await expect(page).toHaveURL(here);
    await expect(marker).toBeVisible();
    await page.getByRole('button', { name: t('取消'), exact: true }).click();
    await expect(marker).toHaveCount(0);
    await changesLink(page).click();
    await expect(page).toHaveURL(/\/changes$/);
  }
);

test(
  '带记录标识筛选条件的地址：只列出存在的记录，筛选区有可清除的条件；清除后列出全部，不存在的标识不报错（AC#5）',
  bilingual,
  async ({ page }) => {
    const fixture = await roleFixture(page.request, 0, 'none');
    await login(page, fixture.accounts.editor);
    await enterWorkbench(page);
    await createTask(page, '筛选入参');
    await createRecord(page, '资产分类', { 分类名: '甲分类' });
    await createRecord(page, '资产分类', { 分类名: '乙分类' });
    await expectList(page, '资产分类', 'name', ['甲分类', '乙分类']);
    const records = (await listRecords(page, ['id', 'name'])) ?? [];
    const kept = records.find(record => record['name'] === '甲分类')?.['id'];
    expect(typeof kept).toBe('string');
    const filter = { combinator: 'and', rules: [{ field: 'id', operator: 'in', value: [kept, 'missing-record'] }] };
    const path = new URL(page.url()).pathname;
    await page.goto(`${path}?filter=${encodeURIComponent(JSON.stringify(filter))}`);
    await expect.poll(() => listedNames(page)).toEqual(['甲分类']);
    const clear = editor(page).getByTestId('clear-filter');
    await expect(clear).toBeVisible();
    await clear.click();
    await expect.poll(() => listedNames(page)).toEqual(['乙分类', '甲分类']);
    await expect(page.getByTestId('entity-load-failed')).toHaveCount(0);
  }
);

test(
  '从本机数据导入：预览条数后按所填名称新建分支并切过去，↑N 等于导入条数、不推送；只读成员没有入口；界面不出现「匿名」（AC#6）',
  bilingual,
  async ({ page }) => {
    const fixture = await roleFixture(page.request, 0, 'none');
    // 本机数据在 /local 子树里（ADMIN-US-237）：先在那里存一条本机记录
    await login(page, fixture.accounts.editor, '/local/entities/assets/AssetCategory');
    await page.getByRole('button', { name: t('+ 新增'), exact: true }).click();
    await page
      .getByRole('group', { name: t('分类名') })
      .getByRole('textbox')
      .fill('本机的分类');
    await page.getByRole('button', { name: t('保存'), exact: true }).click();
    await expect(page.getByRole('tab', { name: t('基本信息'), exact: true })).toHaveCount(0);
    await enterWorkbench(page);
    const sent = commandLog(page);
    await page.getByRole('button', { name: t('从本机数据导入…'), exact: true }).click();
    const dialog = page.getByRole('dialog');
    // 说明句是「将 1 条本机记录复制到〈工作台〉的新分支」：只核对工作台名之前的部分
    await expect(dialog).toContainText(t('将 {v0} 条本机记录复制到 {v1} 的新分支', { v0: 1 }).split('{v1}')[0]!);
    await expect(dialog).toContainText('本机的分类');
    await expect(page.locator('body')).not.toContainText(uiLanguage() === 'zh' ? '匿名' : /anonymous/i);
    await dialog.getByLabel(t('新分支名称'), { exact: true }).fill('导入的分支');
    await dialog.getByRole('button', { name: t('导入到新分支'), exact: true }).click();
    await expect(branchChip(page)).toContainText(t('分支：{v0}', { v0: '导入的分支' }));
    await expectList(page, '资产分类', 'name', ['本机的分类']);
    await expect(badge(page)).toHaveText('1');
    // 新建分支登记了一次（命令入口），之后的写入都不推送
    expect(sent.length).toBeLessThanOrEqual(1);
    await logout(page);
    await login(page, fixture.accounts.viewer);
    await enterWorkbench(page);
    await expect(editor(page).locator('canvas').first()).toBeVisible();
    await expect(page.getByRole('button', { name: t('从本机数据导入…'), exact: true })).toHaveCount(0);
  }
);

test(
  '内嵌编辑区与主干只读表都不在了；分支面板与状态条在实体页上方，创建变更请求、另存为新分支、放弃修改仍可用（AC#7）',
  bilingual,
  async ({ page }) => {
    const fixture = await roleFixture(page.request, 0, 'none');
    await login(page, fixture.accounts.editor);
    await enterWorkbench(page);
    await createTask(page, '上下文区');
    await createRecord(page, '资产分类', { 分类名: '上下文区的分类' });
    // 内嵌编辑区已下线：三端源码与用例里都没有它的标识，由迁移清单校验（tests/e2e-migration.spec.ts）
    await expect(page.locator('[data-shared-head]')).toHaveCount(0);
    await expect(page.getByTestId('space-workspace')).toHaveCount(0);
    await expect(page.getByRole('button', { name: t('另存为新分支…'), exact: true })).toBeVisible();
    // 「放弃修改」的入口由「我的修改」页接替（ADMIN-US-231 AC#8）：上下文区不再有它，在「我的修改」页仍可用
    await expect(page.locator('.collaboration').getByRole('button', { name: t('放弃修改'), exact: true })).toHaveCount(
      0
    );
    await expect(editor(page)).toBeVisible();
    await openView(page, '我的修改');
    await expect(page.getByTestId('my-changes-discard')).toBeVisible();
  }
);

test(
  '有编辑权的成员首次在此设备进入空间、授权读取失败：可以浏览、没有写入口，写明还没取到授权、不显示角色说明；放开后不刷新即出现写入口（AC#9）',
  bilingual,
  async ({ page }) => {
    const fixture = await roleFixture(page.request, 0, 'none');
    // 登录后直接进入工作台并开库（ADMIN-US-237，D-25）：在登录之前挡下授权函数
    const release = await failGrants(page);
    await login(page, fixture.accounts.editor);
    await enterWorkbench(page);
    await expect(editor(page).locator('canvas').first()).toBeVisible();
    await expect(writeBlocked(page)).toHaveText(t('还没取到授权：暂时不能新增、编辑或删除'));
    await expect(page.getByTestId('space-entity-readonly')).toHaveCount(0);
    await expect(addButton(page)).toHaveCount(0);
    await release();
    // 触发重连：联网后补齐空间状态时团队库连上授权来源，不刷新页面
    await page.context().setOffline(true);
    await page.context().setOffline(false);
    await expect(writeBlocked(page)).toHaveCount(0);
    await expect(addButton(page)).toBeVisible();
    await expect(page.getByTestId('space-entity-readonly')).toHaveCount(0);
  }
);
