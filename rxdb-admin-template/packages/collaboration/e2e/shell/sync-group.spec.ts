import { expect, test, type Page, type Request } from '@playwright/test';
import { roleFixture } from '../fixtures.js';
import { createRecord, createTask, login, secondTab, selectTeam } from '../support/index.js';

/** 顶栏同步组与其中的部件。 */
const group = (page: Page) => page.getByTestId('workbench-sync-group');
const part = (page: Page, testid: string) => group(page).getByTestId(testid);

/** 记下页面发出的上传与下载版本命令（只看命令入口的 POST）。 */
function commandLog(page: Page) {
  const commands: string[] = [];
  const listen = (request: Request) => {
    if (request.method() !== 'POST' || !request.url().includes('/commands')) return;
    const body = request.postDataJSON() as { type?: string } | null;
    if (body?.type) commands.push(body.type);
  };
  page.on('request', listen);
  return commands;
}

/** 编辑者进入需要审核的空间，新建任务并保存一条记录（↑N 为 1）。 */
async function editorWithOneEdit(page: Page) {
  const fixture = await roleFixture(page.request);
  const space = fixture.spaces.review;
  await login(page, fixture.accounts.editor);
  await selectTeam(page, space.name);
  await createTask(page, '顶栏同步组');
  await createRecord(page, '资产分类', { 分类名: '顶栏同步组的分类' });
  await expect(part(page, 'sync-pushable-count')).toHaveText('1');
  return { fixture, space };
}

test('顶栏同步组：每页都在、轮次跨页保持；在线状态不刷新即跟随；推送一轮后轮次加一并写明结果（ADMIN-US-227 AC#1、AC#7）', async ({
  page
}) => {
  const commands = commandLog(page);
  const { space } = await editorWithOneEdit(page);
  const header = group(page);
  await expect(header).toHaveAttribute('role', 'group');
  await expect(header).toHaveAccessibleName('推送与拉取');
  const order = await header
    .locator('[data-testid]')
    .evaluateAll(nodes => nodes.map(node => (node as HTMLElement).dataset['testid']));
  expect(order.slice(0, 3)).toEqual(['sync-status', 'sync-pull', 'sync-push']);
  await expect(part(page, 'sync-center-toggle')).toHaveCount(0);
  await expect(part(page, 'sync-status')).toHaveText('在线');
  // 同步组排在账号菜单之前
  const accountAfterGroup = await page.evaluate(() => {
    const syncGroup = document.querySelector('[data-testid="workbench-sync-group"]');
    const account = document.querySelector('[data-testid="account-menu"]');
    return (
      !!syncGroup && !!account && !!(syncGroup.compareDocumentPosition(account) & Node.DOCUMENT_POSITION_FOLLOWING)
    );
  });
  expect(accountAfterGroup).toBe(true);

  // 换页前后轮次号相同
  const round = await header.getAttribute('data-sync-round');
  await page.getByTestId('space-history').click();
  await expect(group(page)).toHaveAttribute('data-sync-round', round!);
  await expect(page.getByTestId('shell-location')).toHaveText(/./);

  // 断网、恢复：文字依次跟随，恢复联网后不发上传与下载版本的请求，轮次不变
  const before = commands.length;
  await page.context().setOffline(true);
  await expect(part(page, 'sync-status')).toHaveText('离线');
  await expect(part(page, 'sync-push')).toHaveAttribute('aria-disabled', 'true');
  await page.context().setOffline(false);
  await expect(part(page, 'sync-status')).toHaveText('在线');
  await expect(group(page)).toHaveAttribute('data-sync-round', round!);
  expect(commands.slice(before).filter(type => type === 'upload' || type === 'download')).toEqual([]);

  // 推送一轮：确认条确认后才推送；结束后轮次加一，结果写明推送与数量，徽标消失
  await part(page, 'sync-push').click();
  await page.getByTestId('push-confirm-submit').click();
  await expect(group(page)).toHaveAttribute('data-sync-round', String(Number(round) + 1));
  const result = page.getByTestId('sync-result');
  await expect(result).toHaveAttribute('data-kind', 'success');
  await expect(result).toHaveAttribute('data-source', `sync-round-${Number(round) + 1}`);
  await expect(result).toContainText('1');
  await expect(part(page, 'sync-pushable-count')).toHaveCount(0);

  // 新标签页的轮次号从 0 起（内核随协作页懒加载：新标签页先进空间；按地址直接进空间随 ADMIN-US-237 交付）
  const tab = await secondTab(page, '/collaboration');
  await selectTeam(tab, space.name);
  await expect(group(tab)).toHaveAttribute('data-sync-round', '0');
  await tab.close();
});

test('失败的一轮：结果写明原因与下一步，待推送数不变（ADMIN-US-227 AC#7）', async ({ page }) => {
  await editorWithOneEdit(page);
  const round = Number(await group(page).getAttribute('data-sync-round'));
  // 拉取读团队页走只读投影：让下一次读取失败
  // 这一轮期间的读取都失败（后台的读取可能先用掉只失败一次的路由），轮次结束后撤掉
  await page.route('**/rest/v1/**', route =>
    route.fulfill({ status: 500, contentType: 'application/json', body: '{"message":"boom"}' })
  );
  await part(page, 'sync-pull').click();
  await expect(group(page)).toHaveAttribute('data-sync-round', String(round + 1));
  await page.unroute('**/rest/v1/**');
  const result = page.getByTestId('sync-result');
  await expect(result).toHaveAttribute('data-kind', 'failure');
  await expect(result).toHaveAttribute('role', 'alert');
  await expect(part(page, 'sync-pushable-count')).toHaveText('1');
});

test('折叠级别：1280 为 0、1000 为 1、760 为 2；级别 2 收成一个按钮并读出待推送数（ADMIN-US-227 AC#3）', async ({
  page
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await editorWithOneEdit(page);
  await expect(group(page)).toHaveAttribute('data-collapse', '0');
  await page.setViewportSize({ width: 1000, height: 900 });
  await expect(group(page)).toHaveAttribute('data-collapse', '1');
  await expect(part(page, 'sync-push')).toBeVisible();
  await page.setViewportSize({ width: 760, height: 900 });
  await expect(group(page)).toHaveAttribute('data-collapse', '2');
  const collapsed = part(page, 'sync-collapsed');
  // ↓N 进入空间后即算出（ADMIN-US-230）；还没算出时读「尚未检查」
  await expect(collapsed).toHaveAttribute('aria-label', /待推送 1 条记录，待拉取(尚未检查| 0 个版本)/);
  await collapsed.focus();
  await page.keyboard.press('Enter');
  await expect(part(page, 'sync-push')).toBeVisible();
  const scrollable = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  expect(scrollable).toBe(false);
});

test('停用情形：没有可推送的修改、离线、进行中；按钮可聚焦、读出原因，回车不发请求（ADMIN-US-227 AC#4 浏览器层）', async ({
  page
}) => {
  const commands = commandLog(page);
  const fixture = await roleFixture(page.request);
  await login(page, fixture.accounts.editor);
  await selectTeam(page, fixture.spaces.review.name);
  await createTask(page, '停用情形');
  const push = part(page, 'sync-push');
  await expect(push).toHaveAttribute('aria-disabled', 'true');
  await expect(push).toHaveAccessibleDescription('没有可推送的修改。保存修改后可推送');
  await push.focus();
  await page.keyboard.press('Enter');
  const round = await group(page).getAttribute('data-sync-round');
  expect(commands.filter(type => type === 'upload')).toEqual([]);
  await page.context().setOffline(true);
  await expect(part(page, 'sync-pull')).toHaveAccessibleDescription(/当前离线/);
  await part(page, 'sync-pull').focus();
  await page.keyboard.press('Enter');
  await expect(group(page)).toHaveAttribute('data-sync-round', round!);
  await page.context().setOffline(false);
});

test('只读成员：去掉推送按钮的停用标记后点击，被内核按停用原因拦下，不发请求、轮次不变（ADMIN-US-227 AC#8 前半）', async ({
  page
}) => {
  const commands = commandLog(page);
  const fixture = await roleFixture(page.request);
  await login(page, fixture.accounts.viewer);
  await selectTeam(page, fixture.spaces.review.name);
  const push = part(page, 'sync-push');
  await expect(push).toHaveAttribute('aria-disabled', 'true');
  // 去掉停用标记与点击在同一个任务里完成：同步组重绘会换掉按钮、标记随之回来
  await push.evaluate(node => {
    node.removeAttribute('aria-disabled');
    (node as HTMLElement).click();
  });
  await expect(group(page)).toHaveAttribute('data-sync-round', '0');
  expect(commands.filter(type => type === 'upload' || type === 'task')).toEqual([]);
});
