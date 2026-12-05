import { expect, test, type Page, type Request } from '@playwright/test';
import { roleFixture } from '../fixtures.js';
import {
  bilingual,
  checkUpdates,
  createRecord,
  createTask,
  enterWorkbench,
  failNextCommands,
  login,
  pushRound,
  secondTab,
  t
} from '../support/index.js';

/** 顶栏同步组与其中的部件。 */
const group = (page: Page) => page.getByTestId('workbench-sync-group');
const part = (page: Page, testid: string) => group(page).getByTestId(testid);
const action = (page: Page) => part(page, 'sync-action');
/** 底部状态栏（根 US-545）里的状态标识（ADMIN-US-249 候选阶段 D 同批改挂）。 */
const status = (page: Page) => page.getByTestId('admin-status-bar').getByTestId('sync-status');

/** D-26 在模板默认偏好里收起的六个平台部件。 */
const hiddenWidgets = ['language', 'timezone', 'theme', 'fullscreen', 'refresh', 'lock'];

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

/** 编辑者进入需要审核的工作台，新建分支并保存一条记录（↑N 为 1）。 */
async function editorWithOneEdit(page: Page) {
  const fixture = await roleFixture(page.request);
  await login(page, fixture.accounts.editor);
  await enterWorkbench(page);
  await createTask(page, '顶栏同步组');
  await createRecord(page, '资产分类', { 分类名: '顶栏同步组的分类' });
  await expect(part(page, 'sync-pushable-count')).toHaveText('1');
  return { fixture };
}

test(
  '顶栏只留全局入口：六个平台部件收起、账号只显示头像；同步组里只有一个同步按钮，每页都在、轮次跨页保持；在线状态不刷新即跟随；推送一轮后轮次加一并写明结果（ADMIN-US-227 AC#1、AC#7、AC#11）',
  bilingual,
  async ({ page }) => {
    const commands = commandLog(page);
    const { fixture } = await editorWithOneEdit(page);
    for (const widget of hiddenWidgets) await expect(page.getByTestId(`admin-widget-${widget}`)).toHaveCount(0);
    await expect(page.getByTestId('admin-widget-search')).toBeVisible();
    await expect(page.getByTestId('admin-widget-preferences')).toBeVisible();
    // 账号部件只显示头像：可见文字只有首字母，可访问名称带邮箱
    const account = page.getByTestId('account-menu').locator('summary');
    await expect(account).toHaveAccessibleName(
      new RegExp(fixture.accounts.editor.email.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    );
    // 只数看得见的文字：innerText 会把只给读屏的 1×1 文字（「账号：」与邮箱）也算进去
    const visibleText = await account.evaluate(node => {
      const parts: string[] = [];
      const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
      for (let text = walker.nextNode(); text; text = walker.nextNode()) {
        const box = text.parentElement?.getBoundingClientRect();
        if (box && box.width > 1 && box.height > 1) parts.push(text.textContent ?? '');
      }
      return parts.join('').trim();
    });
    expect(visibleText).toHaveLength(1);

    const header = group(page);
    await expect(header).toHaveAttribute('role', 'group');
    await expect(header).toHaveAccessibleName(t('推送与拉取'));
    const order = await header
      .locator('[data-testid]')
      .evaluateAll(nodes => nodes.map(node => (node as HTMLElement).dataset['testid']));
    expect(order).toEqual(['sync-action', 'sync-pushable-count', 'sync-action-menu']);
    await expect(action(page)).toHaveAttribute('data-action', 'push');
    // 状态标识与分支芯片在底部状态栏，顶栏里没有
    await expect(status(page)).toHaveText(t('在线'));
    await expect(page.getByRole('banner').getByTestId('sync-status')).toHaveCount(0);
    await expect(page.getByRole('banner').getByTestId('branch-chip')).toHaveCount(0);
    await expect(page.getByTestId('admin-status-bar').getByTestId('branch-chip')).toBeVisible();
    // 同步组排在账号菜单之前
    const accountAfterGroup = await page.evaluate(() => {
      const syncGroup = document.querySelector('[data-testid="workbench-sync-group"]');
      const menu = document.querySelector('[data-testid="account-menu"]');
      return !!syncGroup && !!menu && !!(syncGroup.compareDocumentPosition(menu) & Node.DOCUMENT_POSITION_FOLLOWING);
    });
    expect(accountAfterGroup).toBe(true);

    // 换页前后轮次号相同
    const round = await header.getAttribute('data-sync-round');
    await page.getByTestId('space-history').click();
    await expect(group(page)).toHaveAttribute('data-sync-round', round!);
    // 顶栏没有位置标识（D-26 顶栏只留全局入口，ADMIN-US-237）
    await expect(page.getByTestId('shell-location')).toHaveCount(0);

    // 断网、恢复：文字依次跟随，恢复联网后不发上传与下载版本的请求，轮次不变
    const before = commands.length;
    await page.context().setOffline(true);
    await expect(status(page)).toHaveText(t('离线'));
    await expect(action(page)).toHaveAttribute('aria-disabled', 'true');
    await page.context().setOffline(false);
    await expect(status(page)).toHaveText(t('在线'));
    await expect(group(page)).toHaveAttribute('data-sync-round', round!);
    expect(commands.slice(before).filter(type => type === 'upload' || type === 'download')).toEqual([]);

    // 推送一轮：点「推送 ↑1」打开确认条，确认后才推送；结束后轮次加一，结果写明推送与数量，徽标消失，按钮变为「已是最新」
    await action(page).click();
    await page.getByTestId('push-confirm-submit').click();
    await expect(group(page)).toHaveAttribute('data-sync-round', String(Number(round) + 1));
    const result = page.getByTestId('sync-result');
    await expect(result).toHaveAttribute('data-kind', 'success');
    await expect(result).toHaveAttribute('data-source', `sync-round-${Number(round) + 1}`);
    await expect(result).toContainText('1');
    await expect(part(page, 'sync-pushable-count')).toHaveCount(0);
    await expect(action(page)).toHaveAttribute('data-action', 'check');
    await expect(action(page)).toContainText(t('已是最新'));

    // 新标签页的轮次号从 0 起（按地址直接进入工作台，ADMIN-US-237）
    const tab = await secondTab(page, '/');
    await enterWorkbench(tab);
    await expect(group(tab)).toHaveAttribute('data-sync-round', '0');
    await tab.close();
  }
);

test(
  '检查更新：下拉里只有这一项；只重读元数据，不上传、不下载版本，轮次加一并更新上次检查时间；失败的一轮写明原因，待推送数不变（ADMIN-US-227 AC#7、AC#12）',
  bilingual,
  async ({ page }) => {
    const commands = commandLog(page);
    await editorWithOneEdit(page);
    await part(page, 'sync-action-menu').click();
    await expect(page.getByRole('menuitem')).toHaveCount(1);
    await expect(part(page, 'sync-check')).toHaveText(t('检查更新'));
    await page.keyboard.press('Escape');
    await expect(part(page, 'sync-check')).toHaveCount(0);
    await expect(part(page, 'sync-action-menu')).toBeFocused();

    const checkedBefore = await action(page).getAttribute('data-checked-at');
    const before = commands.length;
    const result = await checkUpdates(page);
    await expect(result).toHaveAttribute('data-kind', 'success');
    await expect(result).toContainText(t('已是最新'));
    await expect.poll(async () => (await action(page).getAttribute('data-checked-at')) !== checkedBefore).toBe(true);
    expect(commands.slice(before).filter(type => type === 'upload' || type === 'download')).toEqual([]);
    await expect(part(page, 'sync-pushable-count')).toHaveText('1');
    await expect(action(page)).toHaveAttribute('data-action', 'push');

    // 这一轮期间的读取都失败（后台的读取可能先用掉只失败一次的路由），轮次结束后撤掉
    await page.route('**/rest/v1/**', route =>
      route.fulfill({ status: 500, contentType: 'application/json', body: '{"message":"boom"}' })
    );
    const failed = await checkUpdates(page);
    await page.unroute('**/rest/v1/**');
    await expect(failed).toHaveAttribute('data-kind', 'failure');
    await expect(failed).toHaveAttribute('role', 'alert');
    // 结果写明原因与下一步：取词条里原因之前的那一段比对
    await expect(failed).toContainText(t('检查更新没有完成：{v0}。可以再检查一次', { v0: '' }).split(/[:：]/)[0]!);
    await expect(part(page, 'sync-pushable-count')).toHaveText('1');
  }
);

test(
  '三种视口宽下同步组里都只有一个同步按钮；760 像素时只显示图标与徽标，可访问名称带单位读出待推送与待拉取；同步按钮与下拉开关都能用键盘到达，不出现横向滚动（ADMIN-US-227 AC#3）',
  bilingual,
  async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await editorWithOneEdit(page);
    for (const width of [1280, 1000, 760]) {
      await page.setViewportSize({ width, height: 900 });
      await expect(action(page)).toHaveCount(1);
      await expect(part(page, 'sync-pull')).toHaveCount(0);
      await expect(part(page, 'sync-collapsed')).toHaveCount(0);
      const scrollable = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      expect(scrollable, `${width} 像素出现了横向滚动`).toBe(false);
    }
    // 760 像素是外壳的移动端判定：按钮只剩图标与徽标
    await expect(action(page)).not.toContainText(t('推送'));
    await expect(part(page, 'sync-pushable-count')).toHaveText('1');
    // ↓N 进入工作台后即算出（ADMIN-US-230）；还没算出时读「尚未检查」
    const names = [
      t('待推送 {v0} 条记录，待拉取尚未检查', { v0: 1 }),
      t('待推送 {v0} 条记录，待拉取 {v1} 个版本', { v0: 1, v1: 0 })
    ].map(counts => t('{v0}：{v1}', { v0: t('推送'), v1: counts }));
    expect(names).toContain(await action(page).getAttribute('aria-label'));
    await action(page).focus();
    await expect(action(page)).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(part(page, 'sync-action-menu')).toBeFocused();
  }
);

test(
  '停用情形：离线时按钮保留在原位、可聚焦并读出原因，回车不发请求、轮次不变；没有可推送的修改时不是停用的推送，而是「已是最新」（ADMIN-US-227 AC#4 浏览器层）',
  bilingual,
  async ({ page }) => {
    const commands = commandLog(page);
    const fixture = await roleFixture(page.request);
    await login(page, fixture.accounts.editor);
    await enterWorkbench(page);
    await createTask(page, '停用情形');
    await expect(action(page)).toHaveAttribute('data-action', 'check');
    await expect(action(page)).not.toHaveAttribute('aria-disabled', 'true');
    await expect(action(page)).toContainText(t('已是最新'));
    await createRecord(page, '资产分类', { 分类名: '停用情形的分类' });
    await expect(action(page)).toHaveAttribute('data-action', 'push');
    const round = await group(page).getAttribute('data-sync-round');
    await page.context().setOffline(true);
    await expect(action(page)).toHaveAttribute('aria-disabled', 'true');
    await expect(action(page)).toHaveAccessibleDescription(new RegExp(t('当前离线')));
    await action(page).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('push-confirm')).toHaveCount(0);
    await expect(group(page)).toHaveAttribute('data-sync-round', round!);
    expect(commands.filter(type => type === 'upload')).toEqual([]);
    await page.context().setOffline(false);
  }
);

test(
  '只读成员：同步按钮不出现推送态；点它只检查更新，不发上传或建分支的请求（ADMIN-US-227 AC#8 前半）',
  bilingual,
  async ({ page }) => {
    const commands = commandLog(page);
    const fixture = await roleFixture(page.request);
    await login(page, fixture.accounts.viewer);
    await enterWorkbench(page);
    await expect(action(page)).not.toHaveAttribute('data-action', 'push');
    await expect(part(page, 'sync-pushable-count')).toHaveCount(0);
    const round = Number(await group(page).getAttribute('data-sync-round'));
    if ((await action(page).getAttribute('data-action')) === 'check') {
      await action(page).click();
      await expect(group(page)).toHaveAttribute('data-sync-round', String(round + 1));
    }
    await expect(action(page)).not.toHaveAttribute('data-action', 'push');
    expect(commands.filter(type => type === 'upload' || type === 'task')).toEqual([]);
  }
);

test(
  '停用情形（正在推送）：推送在途时按钮保持原位、带 aria-busy、不可用并读出「正在推送」，回车与再次点击都不发新请求、轮次不变；回应到达后轮次加一（ADMIN-US-227 AC#4 浏览器层，AC#7 进行中）',
  bilingual,
  async ({ page }) => {
    const { fixture } = await editorWithOneEdit(page);
    void fixture;
    // 把上传命令的回应扣住：一轮推送停在进行中
    let release: () => void = () => undefined;
    const held = new Promise<void>(resolve => {
      release = resolve;
    });
    let uploads = 0;
    await page.route('**/commands', async route => {
      const body = route.request().postDataJSON() as { type?: string } | null;
      if (body?.type === 'upload') {
        uploads += 1;
        await held;
      }
      await route.continue();
    });
    const round = await group(page).getAttribute('data-sync-round');
    await action(page).click();
    const sheet = page.getByTestId('push-confirm');
    await expect(sheet).toBeVisible();
    await sheet.getByTestId('push-confirm-submit').click();
    // 进行中：按钮留在原位、忙、不可用，读出原因；回车与点击都不发新的上传，轮次不变
    await expect(action(page)).toHaveAttribute('aria-busy', 'true');
    await expect(action(page)).toHaveAttribute('aria-disabled', 'true');
    await expect(action(page)).toHaveAccessibleDescription(new RegExp(t('正在推送')));
    await expect.poll(() => uploads).toBe(1);
    await action(page).focus();
    await page.keyboard.press('Enter');
    await action(page).click({ force: true });
    await expect(page.getByTestId('push-confirm')).toHaveCount(0);
    expect(uploads).toBe(1);
    await expect(group(page)).toHaveAttribute('data-sync-round', round!);
    // 放开：这一轮结束，轮次加一，按钮不再忙
    release();
    await expect(group(page)).toHaveAttribute('data-sync-round', String(Number(round) + 1), { timeout: 30_000 });
    await expect(action(page)).not.toHaveAttribute('aria-busy', 'true');
    await page.unroute('**/commands');
  }
);

test(
  '停用情形（结果不确定）：上一次推送没收到结果时按钮保留在原位、不可用并读出「还没收到结果」与下一步，回车与点击都不发上传、轮次不变（ADMIN-US-227 AC#4 浏览器层）',
  bilingual,
  async ({ page }) => {
    const commands = commandLog(page);
    await editorWithOneEdit(page);
    // 命令入口连续 4 次不可用（连同自动重发）：这一轮推送停在结果不确定
    await failNextCommands(page, { count: 4, status: 503 });
    const result = await pushRound(page);
    await expect(result).toHaveAttribute('data-kind', 'failure');
    await expect(action(page)).toHaveAttribute('aria-disabled', 'true');
    await expect(action(page)).toHaveAccessibleDescription(new RegExp(t('这条分支上一次发往云端的操作还没收到结果')));
    await expect(action(page)).toHaveAccessibleDescription(new RegExp(t('在「我的修改」页的需要处理里确认结果或重试')));
    const round = await group(page).getAttribute('data-sync-round');
    const before = commands.length;
    await action(page).focus();
    await page.keyboard.press('Enter');
    await action(page).click({ force: true });
    await expect(page.getByTestId('push-confirm')).toHaveCount(0);
    expect(commands.length).toBe(before);
    await expect(group(page)).toHaveAttribute('data-sync-round', round!);
  }
);
