import { expect, test, type APIRequestContext, type Browser, type Page } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { customerOrders, roleFixture, type RoleFixture } from '../fixtures.js';
import {
  accountContext,
  accountMenu,
  bilingual,
  createTask,
  enterWorkbench,
  expectUnpushed,
  freshOtp,
  login,
  rest,
  rpc,
  syncGroup,
  t
} from '../support/index.js';

/**
 * 订单（ADMIN-US-284 订单服务端优先、ADMIN-US-287 管理端订单管理）的三端用例：三个 Playwright 项目跑同一份文件，文案与 testid 相同。
 * 订单页是登记进工作台的自定义页面（`/orders`，侧栏「协作」组的 `space-orders`），内容是协作包的 `mountOrderPage()`；订单库与工作台副本
 * 分开，订单只经服务端的订单命令 `admin_order_command()` 写入。用户下的订单由夹具（`/__customer-orders`）以服务端身份写入。
 *
 * 写入用户订单的两条用例带 `@local-fixture`：夹具路由只有本机隔离栈提供。
 *
 * 覆盖 ADMIN-US-284 AC#1～AC#3、AC#6～AC#8、AC#12、AC#13 与 ADMIN-US-287 AC#1～AC#4、AC#6～AC#8 的界面部分（AC#3、AC#6 的绕过界面部分
 * 以真实账号直接请求）。
 */

const ordersPage = (page: Page) => page.getByTestId('orders-page');
const row = (page: Page, number: string) =>
  page.getByTestId('orders-row').filter({ has: page.getByTestId('orders-open').filter({ hasText: number }) });
const count = (page: Page, testid: string) => page.getByTestId(testid).getAttribute('data-count');

/** 经侧栏「订单」进入订单页，等订单库打开。 */
async function openOrders(page: Page) {
  await enterWorkbench(page);
  await page.getByTestId('space-orders').click();
  await expect(page).toHaveURL(/\/orders$/);
  await expect(ordersPage(page)).toBeVisible({ timeout: 30_000 });
  await expect(page.getByTestId('orders-loading')).toHaveCount(0, { timeout: 30_000 });
}

/** 新建一张订单（表单）：订单号、金额与订单项（品名、单价、数量）。 */
async function createOrder(page: Page, number: string, amount: number, items: readonly [string, number, number][]) {
  await page.getByTestId('orders-create').click();
  const form = page.getByTestId('orders-form');
  await expect(form).toBeVisible();
  await form.getByTestId('orders-form-number').fill(number);
  await form.getByTestId('orders-form-amount').fill(String(amount));
  for (const [index, [name, price, quantity]] of items.entries()) {
    await form.getByTestId('orders-form-item-add').click();
    await form.getByTestId('orders-form-item-name').nth(index).fill(name);
    await form.getByTestId('orders-form-item-price').nth(index).fill(String(price));
    await form.getByTestId('orders-form-item-quantity').nth(index).fill(String(quantity));
  }
  await form.getByTestId('orders-form-save').click();
  await expect(form).toHaveCount(0);
  await expect(row(page, number)).toHaveAttribute('data-marker', 'unpushed');
}

/** 点「推送订单」，等这次推送的汇总出现，交回汇总里的三个数。 */
async function pushOrders(page: Page) {
  await page.getByTestId('orders-push').click();
  const summary = page.getByTestId('orders-summary');
  await expect(summary).toBeVisible({ timeout: 30_000 });
  await expect(page.getByTestId('orders-push')).toBeEnabled({ timeout: 30_000 });
  return {
    applied: Number(await summary.getAttribute('data-applied')),
    rejected: Number(await summary.getAttribute('data-rejected')),
    unconfirmed: Number(await summary.getAttribute('data-unconfirmed'))
  };
}

/** 点「拉取订单」，等拉取结束（入口恢复可用、没有失败说明）。 */
async function pullOrders(page: Page) {
  await page.getByTestId('orders-pull').click();
  await expect(page.getByTestId('orders-pull')).toBeEnabled({ timeout: 30_000 });
  await expect(page.getByTestId('orders-failure')).toHaveCount(0);
}

/** 服务端的订单（以页面里的会话经 REST 读，读按工作台分区）。 */
async function serverOrders(page: Page, fixture: RoleFixture, number: string) {
  const response = await rest(
    page,
    fixture,
    `admin_orders?select=id,number,amount,status,note,"createdBy","updatedBy"&number=eq.${encodeURIComponent(number)}`
  );
  expect(response.status).toBe(200);
  return response.body as {
    id: string;
    amount: number;
    status: string;
    note: string | null;
    createdBy: string;
    updatedBy: string;
  }[];
}

async function serverItems(page: Page, fixture: RoleFixture, orderId: string) {
  const response = await rest(page, fixture, `admin_order_items?select=id,name,quantity&"orderId"=eq.${orderId}`);
  expect(response.status).toBe(200);
  return response.body as { id: string; name: string; quantity: number }[];
}

/** 以一个角色另开一个浏览器上下文（取新的验证码登录）并进入订单页。 */
async function asRole(
  browser: Browser,
  baseURL: string | undefined,
  request: APIRequestContext,
  account: RoleFixture['accounts']['admin']
) {
  const session = await accountContext(browser, baseURL, await freshOtp(request, account));
  await openOrders(session.page);
  return session;
}

test(
  '新建带两条订单项的订单：推送之前标为未推送、只在此设备，顶栏的 ↑N 与分支芯片不计订单，推送入口旁写明直接生效；推送之后由建单命令写入、记在发起人名下（ADMIN-US-284 AC#1、AC#13）',
  { tag: bilingual.tag },
  async ({ page, request }) => {
    test.slow();
    const fixture = await roleFixture(request);
    await login(page, await freshOtp(request, fixture.accounts.admin));
    await openOrders(page);
    await expect(page.getByTestId('orders-direct-hint')).toHaveText(t('直接生效，不经变更请求'));
    const number = `A-${randomUUID().slice(0, 8)}`;
    await createOrder(page, number, 30, [
      ['甲', 10, 1],
      ['乙', 10, 2]
    ]);
    await expect(row(page, number).getByTestId('orders-marker')).toHaveText(t('未推送，只在此设备'));
    expect(await count(page, 'orders-unpushed')).toBe('1');
    // 订单不计入顶栏的 ↑N 与分支芯片（订单库与工作台副本是两个库）
    await expect(syncGroup(page).getByTestId('sync-pushable-count')).toHaveCount(0);
    await expectUnpushed(page, 0);
    expect(await serverOrders(page, fixture, number)).toEqual([]);

    expect(await pushOrders(page)).toEqual({ applied: 1, rejected: 0, unconfirmed: 0 });
    await expect(row(page, number)).toHaveAttribute('data-marker', 'applied');
    expect(await count(page, 'orders-unpushed')).toBe('0');
    const [order] = await serverOrders(page, fixture, number);
    expect(order).toMatchObject({ amount: 30, status: 'pending', createdBy: fixture.accounts.admin.id });
    expect(await serverItems(page, fixture, order.id)).toHaveLength(2);
    await pullOrders(page);
    await expect(row(page, number)).toHaveAttribute('data-marker', 'none');
  }
);

test('编辑者拉取之前列表不变，拉取后看到订单；改金额、删一条订单项并推送，记在编辑者名下；管理员拉取后看到新金额。删除订单之后另一名成员拉取也消失（ADMIN-US-284 AC#2、AC#6）', async ({
  page,
  request,
  browser,
  baseURL
}) => {
  test.slow();
  const fixture = await roleFixture(request);
  await login(page, await freshOtp(request, fixture.accounts.admin));
  await openOrders(page);
  const number = `B-${randomUUID().slice(0, 8)}`;
  await createOrder(page, number, 60, [
    ['甲', 10, 1],
    ['乙', 20, 1],
    ['丙', 30, 1]
  ]);
  const editorSession = await asRole(browser, baseURL, request, fixture.accounts.editor);
  const editor = editorSession.page;
  try {
    await expect(row(editor, number)).toHaveCount(0);
    expect(await pushOrders(page)).toMatchObject({ applied: 1 });
    // 拉取之前列表不自行变化，页面写明有待拉取的订单变更（实时通知）
    await expect(editor.getByTestId('orders-pullable')).toBeVisible({ timeout: 30_000 });
    await expect(row(editor, number)).toHaveCount(0);
    await pullOrders(editor);
    await expect(row(editor, number)).toHaveCount(1);
    // 改金额并删掉「乙」
    await row(editor, number).getByTestId('orders-open').click();
    await editor.getByTestId('orders-edit').click();
    const form = editor.getByTestId('orders-form');
    await form.getByTestId('orders-form-amount').fill('99');
    const names = await form
      .getByTestId('orders-form-item-name')
      .evaluateAll(inputs => inputs.map(input => (input as HTMLInputElement).value));
    await form.getByTestId('orders-form-item-remove').nth(names.indexOf('乙')).click();
    await form.getByTestId('orders-form-save').click();
    await expect(row(editor, number)).toHaveAttribute('data-marker', 'unpushed');
    expect(await pushOrders(editor)).toEqual({ applied: 1, rejected: 0, unconfirmed: 0 });
    const [changed] = await serverOrders(editor, fixture, number);
    expect(changed).toMatchObject({ amount: 99, updatedBy: fixture.accounts.editor.id });
    expect((await serverItems(editor, fixture, changed.id)).map(item => item.name).sort()).toEqual(['丙', '甲']);

    await pullOrders(page);
    await row(page, number).getByTestId('orders-open').click();
    await expect(page.getByTestId('orders-detail-facts')).toContainText('99.00');
    await expect(page.getByTestId('orders-detail-item')).toHaveCount(2);

    // 删除订单：订单与订单项一起从服务端消失，另一名成员拉取之后本机也没有
    await page.getByTestId('orders-delete').click();
    await expect(row(page, number)).toHaveCount(0);
    expect(await pushOrders(page)).toMatchObject({ applied: 1 });
    expect(await serverOrders(page, fixture, number)).toEqual([]);
    expect(await serverItems(page, fixture, changed.id)).toEqual([]);
    await pullOrders(editor);
    await expect(row(editor, number)).toHaveCount(0);
  } finally {
    await editorSession.context.close();
  }
});

test(
  '只读成员：读得到全部订单，没有新增、编辑、删除与状态动作的入口，推送停用并写明原因；直接调用订单命令被拒（没有编辑权），直接写订单表被拒（ADMIN-US-284 AC#3，ADMIN-US-287 AC#6）',
  { tag: [bilingual.tag, '@local-fixture'] },
  async ({ page, request }) => {
    test.slow();
    const fixture = await roleFixture(request, 1);
    const customer = fixture.extra[0];
    const id = randomUUID();
    await customerOrders(request, fixture.workbench, [
      {
        id,
        number: `V-${id.slice(0, 8)}`,
        amount: 12,
        status: 'pending',
        customerId: customer.id,
        customerEmail: 'c***@example.test',
        items: [{ id: randomUUID(), name: '甲', unitPrice: 12, quantity: 1 }]
      }
    ]);
    await login(page, await freshOtp(request, fixture.accounts.viewer));
    await openOrders(page);
    await pullOrders(page);
    await expect(row(page, `V-${id.slice(0, 8)}`)).toHaveCount(1);
    await expect(page.getByTestId('orders-create')).toHaveCount(0);
    await expect(page.getByTestId('orders-readonly')).toBeVisible();
    await expect(page.getByTestId('orders-push')).toBeDisabled();
    await expect(page.getByTestId('orders-push-blocked')).toContainText(t('没有编辑权，不能推送订单操作'));
    await row(page, `V-${id.slice(0, 8)}`)
      .getByTestId('orders-open')
      .click();
    await expect(page.getByTestId('orders-detail')).toBeVisible();
    for (const entry of ['orders-confirm', 'orders-cancel', 'orders-note-input', 'orders-edit', 'orders-delete'])
      await expect(page.getByTestId(entry)).toHaveCount(0);

    // 绕过界面：直接调用订单命令（发起人是自己），服务端以没有编辑权拒绝；直接写订单表被拒
    const viewer = fixture.accounts.viewer;
    const command = {
      key: randomUUID(),
      initiator: viewer.id,
      type: 'confirm',
      teamId: fixture.workbench.teamId,
      appId: fixture.workbench.appId,
      orderId: id
    };
    const denied = await rpc(page, fixture, 'admin_order_command', { p_command: command });
    expect(denied.status, JSON.stringify(denied.body)).toBe(403);
    expect(denied.body).toMatchObject({ code: '42501', details: 'forbidden' });
    const insert = await page.evaluate(
      async ({ url, key, workbench }) => {
        const storage = Object.keys(localStorage).find(item => item.startsWith('admin-collaboration-auth:'))!;
        const session = JSON.parse(localStorage.getItem(storage)!) as { access_token: string };
        const response = await fetch(`${url}/rest/v1/admin_orders`, {
          method: 'POST',
          headers: { apikey: key, Authorization: `Bearer ${session.access_token}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: crypto.randomUUID(),
            teamId: workbench.teamId,
            appId: workbench.appId,
            number: 'X'
          })
        });
        return response.status;
      },
      { url: fixture.supabaseUrl, key: fixture.supabaseKey, workbench: fixture.workbench }
    );
    expect([401, 403]).toContain(insert);
    const [unchanged] = await serverOrders(page, fixture, `V-${id.slice(0, 8)}`);
    expect(unchanged.status).toBe('pending');
  }
);

test('未推送的操作可以逐步撤销与重做，条数随之变化；推送之后不能再撤销（ADMIN-US-284 AC#7）', async ({
  page,
  request
}) => {
  test.slow();
  const fixture = await roleFixture(request);
  await login(page, await freshOtp(request, fixture.accounts.editor));
  await openOrders(page);
  const first = `U-${randomUUID().slice(0, 8)}`;
  const second = `U-${randomUUID().slice(0, 8)}`;
  await createOrder(page, first, 1, [['甲', 1, 1]]);
  await createOrder(page, second, 2, [['乙', 2, 1]]);
  expect(await count(page, 'orders-unpushed')).toBe('2');
  await page.getByTestId('orders-undo').click();
  await expect(row(page, second)).toHaveCount(0);
  expect(await count(page, 'orders-unpushed')).toBe('1');
  await page.getByTestId('orders-undo').click();
  await expect(row(page, first)).toHaveCount(0);
  await expect(page.getByTestId('orders-undo')).toBeDisabled();
  await page.getByTestId('orders-redo').click();
  await page.getByTestId('orders-redo').click();
  await expect(row(page, second)).toHaveCount(1);
  expect(await count(page, 'orders-unpushed')).toBe('2');
  expect(await pushOrders(page)).toMatchObject({ applied: 2 });
  await expect(page.getByTestId('orders-undo')).toBeDisabled();
});

test('离线时操作照常记下、标为未推送，推送与拉取停用并写明需要联网；联网后不自动推送、只提示有未推送的订单操作；点推送后生效（ADMIN-US-284 AC#8）', async ({
  page,
  request
}) => {
  test.slow();
  const fixture = await roleFixture(request);
  await login(page, await freshOtp(request, fixture.accounts.editor));
  await openOrders(page);
  const number = `O-${randomUUID().slice(0, 8)}`;
  await page.context().setOffline(true);
  try {
    await expect(page.getByTestId('orders-offline')).toBeVisible({ timeout: 30_000 });
    await expect(page.getByTestId('orders-push')).toBeDisabled();
    await expect(page.getByTestId('orders-pull')).toBeDisabled();
    await expect(page.getByTestId('orders-push-blocked')).toContainText(t('需要联网才能推送订单'));
    await createOrder(page, number, 5, [['甲', 5, 1]]);
  } finally {
    await page.context().setOffline(false);
  }
  await expect(page.getByTestId('orders-offline')).toHaveCount(0, { timeout: 30_000 });
  await expect(page.getByTestId('orders-unpushed-hint')).toBeVisible();
  expect(await serverOrders(page, fixture, number)).toEqual([]);
  expect(await pushOrders(page)).toMatchObject({ applied: 1 });
  expect(await serverOrders(page, fixture, number)).toHaveLength(1);
});

test('退出确认在分支的未推送修改之外另列未推送的订单操作与条数；「此设备上的数据」列出订单库与它的未推送条数（ADMIN-US-284 AC#12）', async ({
  page,
  request
}) => {
  test.slow();
  const fixture = await roleFixture(request);
  await login(page, await freshOtp(request, fixture.accounts.editor));
  await openOrders(page);
  await createOrder(page, `L-${randomUUID().slice(0, 8)}`, 1, [['甲', 1, 1]]);
  await createOrder(page, `L-${randomUUID().slice(0, 8)}`, 2, [['乙', 2, 1]]);
  await accountMenu(page).click();
  await page
    .getByTestId('account-menu')
    .getByRole('button', { name: t('退出账号'), exact: true })
    .click();
  const confirm = page.getByTestId('sign-out-confirm');
  await expect(confirm).toBeVisible();
  await expect(confirm.getByTestId('sign-out-confirm-orders')).toHaveAttribute('data-unpushed', '2');
  await confirm.getByTestId('sign-out-device-data').click();
  const data = page.getByTestId('device-data');
  await expect(data).toBeVisible();
  await expect(data.locator('[data-testid="device-data-row"][data-row-kind="orders"]')).toHaveAttribute(
    'data-unpushed',
    '2'
  );
});

test(
  '订单管理：列表有订单号、来源、下单人、状态、合计与下单时间，按状态与来源筛选，写明待处理的用户订单有几张；确认并写处理备注、推送，再完成、推送，另一名成员拉取后相同；已完成与已取消的没有状态动作，已取消的用户订单只有持有成员管理权的能删（ADMIN-US-287 AC#1～AC#4）',
  { tag: [bilingual.tag, '@local-fixture'] },
  async ({ page, request, browser, baseURL }) => {
    test.slow();
    const fixture = await roleFixture(request, 1);
    const customer = fixture.extra[0];
    const tag = randomUUID().slice(0, 6);
    const order = (status: 'pending' | 'confirmed' | 'completed' | 'cancelled', number: string) => ({
      id: randomUUID(),
      number: `${number}-${tag}`,
      amount: 20,
      status,
      customerId: customer.id,
      customerEmail: 'c***@example.test',
      items: [{ id: randomUUID(), name: '甲', unitPrice: 10, quantity: 2 }]
    });
    const seeded = [
      order('pending', 'P1'),
      order('confirmed', 'P2'),
      order('completed', 'P3'),
      order('cancelled', 'P4')
    ];
    await customerOrders(request, fixture.workbench, seeded);
    await login(page, await freshOtp(request, fixture.accounts.editor));
    await openOrders(page);
    await createOrder(page, `M-${tag}`, 3, [['乙', 3, 1]]);
    expect(await pushOrders(page)).toMatchObject({ applied: 1 });
    await pullOrders(page);

    // 列表与筛选
    const pending = row(page, `P1-${tag}`);
    await expect(pending).toHaveAttribute('data-source', 'customer');
    await expect(pending).toContainText('c***@example.test');
    await expect(pending).toContainText(t('待处理'));
    await expect(row(page, `M-${tag}`)).toHaveAttribute('data-source', 'member');
    expect(await count(page, 'orders-pending-customers')).toBe('1');
    await page.getByTestId('orders-filter-status').selectOption('cancelled');
    await expect(page.getByTestId('orders-row')).toHaveCount(1);
    await expect(row(page, `P4-${tag}`)).toHaveCount(1);
    await page.getByTestId('orders-filter-status').selectOption('all');
    await page.getByTestId('orders-filter-source').selectOption('member');
    await expect(page.getByTestId('orders-row')).toHaveCount(1);
    await page.getByTestId('orders-filter-source').selectOption('all');

    // 详情：明细、合计、状态与处理备注，用户订单的备注旁写明下单的用户看得到；明细与金额只读，没有删除入口
    await pending.getByTestId('orders-open').click();
    await expect(page.getByTestId('orders-detail-item')).toHaveCount(1);
    await expect(page.getByTestId('orders-note-hint')).toHaveText(t('用户订单的处理备注，下单的用户看得到'));
    await expect(page.getByTestId('orders-edit')).toHaveCount(0);
    await expect(page.getByTestId('orders-delete')).toHaveCount(0);
    await page.getByTestId('orders-note-input').fill('今天发货');
    await page.getByTestId('orders-confirm').click();
    await expect(pending).toHaveAttribute('data-marker', 'unpushed');
    await expect(pending).toHaveAttribute('data-status', 'confirmed');
    expect(await pushOrders(page)).toMatchObject({ applied: 1 });
    await page.getByTestId('orders-complete').click();
    expect(await pushOrders(page)).toMatchObject({ applied: 1 });
    const [handled] = await serverOrders(page, fixture, `P1-${tag}`);
    expect(handled).toMatchObject({ status: 'completed', note: '今天发货', updatedBy: fixture.accounts.editor.id });

    // 已完成与已取消的订单没有状态动作；已取消的用户订单对编辑者没有删除入口
    for (const done of [`P3-${tag}`, `P4-${tag}`]) {
      await row(page, done).getByTestId('orders-open').click();
      await expect(page.getByTestId('orders-no-actions')).toBeVisible();
      await expect(page.getByTestId('orders-delete')).toHaveCount(0);
    }
    // 取消待处理与已确认的：P2 已确认，取消并推送
    await row(page, `P2-${tag}`).getByTestId('orders-open').click();
    await page.getByTestId('orders-note-input').fill('缺货');
    await page.getByTestId('orders-cancel').click();
    expect(await pushOrders(page)).toMatchObject({ applied: 1 });
    expect((await serverOrders(page, fixture, `P2-${tag}`))[0]).toMatchObject({ status: 'cancelled', note: '缺货' });
    // 成员建的订单可以改、可以删
    await row(page, `M-${tag}`).getByTestId('orders-open').click();
    await expect(page.getByTestId('orders-edit')).toBeVisible();
    await expect(page.getByTestId('orders-delete')).toBeVisible();

    // 管理员：拉取后看到同样的状态与备注；已取消的用户订单有删除入口，删除并推送
    const admin = await asRole(browser, baseURL, request, fixture.accounts.admin);
    try {
      await pullOrders(admin.page);
      await expect(row(admin.page, `P1-${tag}`)).toHaveAttribute('data-status', 'completed');
      await row(admin.page, `P1-${tag}`).getByTestId('orders-open').click();
      await expect(admin.page.getByTestId('orders-detail-note')).toContainText('今天发货');
      await row(admin.page, `P4-${tag}`).getByTestId('orders-open').click();
      await admin.page.getByTestId('orders-delete').click();
      expect(await pushOrders(admin.page)).toMatchObject({ applied: 1 });
      expect(await serverOrders(admin.page, fixture, `P4-${tag}`)).toEqual([]);
    } finally {
      await admin.context.close();
    }
  }
);

test('订单与分支无关：新建分支、切回主干，订单页的列表、未推送标记与条数都不变；停在工作分支上处理订单并推送，分支上的修改不受影响（ADMIN-US-287 AC#7、AC#8）', async ({
  page,
  request
}) => {
  test.slow();
  const fixture = await roleFixture(request);
  await login(page, await freshOtp(request, fixture.accounts.editor));
  await openOrders(page);
  const number = `R-${randomUUID().slice(0, 8)}`;
  await createOrder(page, number, 4, [['甲', 4, 1]]);
  await createOrder(page, `${number}-2`, 5, [['乙', 5, 1]]);
  const branch = `订单分支-${randomUUID().slice(0, 4)}`;
  await createTask(page, branch);
  await page.getByTestId('space-orders').click();
  await expect(ordersPage(page)).toBeVisible({ timeout: 30_000 });
  await expect(page.getByTestId('orders-loading')).toHaveCount(0, { timeout: 30_000 });
  expect(await count(page, 'orders-unpushed')).toBe('2');
  await expect(row(page, number)).toHaveAttribute('data-marker', 'unpushed');
  // 订单不计入分支的 ↑N
  await expectUnpushed(page, 0);
  expect(await pushOrders(page)).toMatchObject({ applied: 2 });
  await expect(page.getByTestId('orders-row')).toHaveCount(2);
});
