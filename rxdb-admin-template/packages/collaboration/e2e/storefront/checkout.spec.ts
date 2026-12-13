import { expect, test, type Page } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { bilingual } from '../support/i18n.js';
import type { Account } from '../support/types.js';
import {
  addToCart,
  cartLine,
  changeProduct,
  checkout,
  deleteProduct,
  expectServerCart,
  filterCatalog,
  label,
  money,
  notices,
  openShop,
  openStorefront,
  orders,
  pauseSync,
  period,
  processOrder,
  putProduct,
  rpcAs,
  serverOrders,
  setLimits,
  setQuantity,
  shellCached,
  signIn,
  tokenOf,
  type Product,
  type Shop
} from './support.js';

/**
 * ADMIN-US-286：用户端下单与我的订单（AC#1、AC#4～AC#6、AC#10、AC#14、AC#15、AC#21～AC#23 的界面部分，AC#19 中英文各一遍）。
 * 编辑者的处理走管理端订单页的同一条命令（`admin_order_command`，以编辑者的令牌直接调用）；管理端订单页的界面在 ADMIN-US-287 的用例里。
 */

async function signedIn(page: Page, shop: Shop, account: Account): Promise<void> {
  await openStorefront(page);
  await signIn(page, page.request, account);
  await filterCatalog(page, shop);
}

/** 加入购物车，等它到了服务端（之后的步骤从「购物车里有这些商品」开始）。 */
async function cartWith(page: Page, shop: Shop, account: Account, products: Product[]): Promise<void> {
  for (const product of products) await addToCart(page, product);
  await expectServerCart(page.request, account, Object.fromEntries(products.map(product => [product.id, 1])));
}

/** 「我的订单」里的一张订单（按订单号）。 */
const order = (page: Page, number: string) =>
  orders(page).filter({ has: page.getByTestId('order-number').getByText(label('orders.number', { number })) });

/** 还没生成订单号的（待提交的）订单。 */
const queued = (page: Page) =>
  orders(page).filter({ has: page.getByTestId('order-number').getByText(label('orders.numberPending')) });

test(
  '把甲改成 2 件随即结算：生成一张待处理的订单（服务端给的订单号、当时的品名与单价、合计相符），购物车清掉，没有被拒的提示（AC#1）',
  bilingual,
  async ({ page, request }) => {
    const shop = await openShop(request, 1);
    const [shopper] = shop.shoppers;
    const first = await putProduct(request, shop, '甲', 12.5);
    const second = await putProduct(request, shop, '乙', 3);
    await signedIn(page, shop, shopper);
    await cartWith(page, shop, shopper, [first, second]);
    await setQuantity(page, first, 2);
    await checkout(page);
    await expect.poll(async () => (await serverOrders(request, shopper)).length, period).toBe(1);
    const [placed] = await serverOrders(request, shopper);
    expect(placed).toMatchObject({ status: 'pending', amount: '28.00', bucket: `user:${shopper.id}` });
    expect(placed.items).toEqual(
      expect.arrayContaining([
        { name: first.name, unitPrice: 12.5, quantity: 2 },
        { name: second.name, unitPrice: 3, quantity: 1 }
      ])
    );
    const shown = order(page, placed.number);
    await expect(shown.getByTestId('order-status')).toHaveText(label('orders.status.pending'), period);
    await expect(shown.getByTestId('order-amount')).toHaveText(label('orders.amount', { amount: money(28) }));
    // 明细的顺序由服务端定（按品名），这里只核对两行都在
    await expect(shown.getByTestId('order-line')).toHaveCount(2);
    for (const line of [
      label('orders.line', { name: first.name, quantity: 2 }),
      label('orders.line', { name: second.name, quantity: 1 })
    ])
      await expect(shown.getByTestId('order-line').filter({ hasText: line })).toHaveCount(1);
    await expect(page.getByTestId('cart-line')).toHaveCount(0, period);
    await expectServerCart(request, shopper, {});
    await expect(notices(page)).toHaveCount(0);
  }
);

test('第二台设备开着用户端：第一台结算，第二台不做任何操作，片刻之后购物车清掉、「我的订单」出现这张订单（AC#4）', async ({
  page,
  request,
  browser,
  baseURL
}) => {
  const shop = await openShop(request, 1);
  const [shopper] = shop.shoppers;
  const first = await putProduct(request, shop, '甲', 10);
  await signedIn(page, shop, shopper);
  await cartWith(page, shop, shopper, [first]);
  const context = await browser.newContext({ baseURL });
  try {
    const other = await context.newPage();
    await signedIn(other, shop, shopper);
    await expect(cartLine(other, first)).toBeVisible(period);
    await checkout(page);
    await expect.poll(async () => (await serverOrders(request, shopper)).length, period).toBe(1);
    const [placed] = await serverOrders(request, shopper);
    await expect(order(other, placed.number)).toBeVisible(period);
    await expect(cartLine(other, first)).toHaveCount(0, period);
  } finally {
    await context.close();
  }
});

test('自动同步暂停时甲被改价：按页面上的旧价结算整张不生成、指出甲的价格已变、购物车不变；恢复之后显示新价，再结算按新价生成（AC#5）', async ({
  page,
  request
}) => {
  const shop = await openShop(request, 1);
  const [shopper] = shop.shoppers;
  const first = await putProduct(request, shop, '甲', 10);
  await signedIn(page, shop, shopper);
  await cartWith(page, shop, shopper, [first]);
  const resume = await pauseSync(page, shop);
  await changeProduct(request, shop, first, { price: 11 });
  await checkout(page);
  await expect(notices(page)).toHaveText([label('notice.checkout.priceChanged', { name: first.name })], period);
  expect(await serverOrders(request, shopper)).toEqual([]);
  await expect(cartLine(page, first).getByTestId('cart-line-price')).toContainText(money(10));
  await expectServerCart(request, shopper, { [first.id]: 1 });
  await resume();
  await expect(cartLine(page, first).getByTestId('cart-line-price')).toContainText(money(11), period);
  await page.getByTestId('notice-dismiss').click();
  await checkout(page);
  await expect
    .poll(async () => (await serverOrders(request, shopper)).map(item => item.amount), period)
    .toEqual(['11.00']);
  await expect(notices(page)).toHaveCount(0);
});

test('自动同步暂停时甲被改成内部（另一轮：被删除）：结算整张不生成、指出甲已下架，两轮提示相同；移除甲之后乙单独结算成功（AC#6）', async ({
  page,
  request
}) => {
  test.setTimeout(150_000);
  const shop = await openShop(request, 1);
  const [shopper] = shop.shoppers;
  const texts: string[] = [];
  for (const round of ['internal', 'deleted'] as const) {
    const first = await putProduct(request, shop, `甲${round}`, 10);
    const second = await putProduct(request, shop, `乙${round}`, 5);
    if (round === 'internal') await signedIn(page, shop, shopper);
    await cartWith(page, shop, shopper, [first, second]);
    const resume = await pauseSync(page, shop);
    if (round === 'internal') await changeProduct(request, shop, first, { visibility: 'internal' });
    else await deleteProduct(request, shop, first);
    await checkout(page);
    const notice = notices(page);
    await expect(notice).toHaveText([label('notice.checkout.unavailable', { name: first.name })], period);
    texts.push((await notice.textContent())?.replace(first.name, '甲') ?? '');
    await page.getByTestId('notice-dismiss').click();
    await resume();
    await expect(cartLine(page, first).getByTestId('cart-line-unpublished')).toBeVisible(period);
    await cartLine(page, first).getByTestId('cart-remove').click();
    await checkout(page);
    await expect(cartLine(page, second)).toHaveCount(0, period);
    await expect(notices(page)).toHaveCount(0);
  }
  expect(texts[0]).toBe(texts[1]);
  expect(await serverOrders(request, shopper)).toHaveLength(2);
});

test('取消待处理的订单并确认：「我的订单」里它变成已取消（AC#10）', async ({ page, request }) => {
  const shop = await openShop(request, 1);
  const [shopper] = shop.shoppers;
  const first = await putProduct(request, shop, '甲', 10);
  await signedIn(page, shop, shopper);
  await cartWith(page, shop, shopper, [first]);
  await checkout(page);
  await expect.poll(async () => (await serverOrders(request, shopper)).length, period).toBe(1);
  const [placed] = await serverOrders(request, shopper);
  const shown = order(page, placed.number);
  await shown.getByTestId('order-cancel').click();
  await page.getByTestId('cancel-confirm').click();
  await expect(shown.getByTestId('order-status')).toHaveText(label('orders.status.cancelled'), period);
  await expect(shown.getByTestId('order-cancel')).toHaveCount(0);
  await expect.poll(async () => (await serverOrders(request, shopper))[0]?.status, period).toBe('cancelled');
});

test('待处理的订单数已到上限、最近 24 小时的下单次数已到上限：两轮结算都被拒并写明原因，购物车不变，没有生成订单（AC#14）', async ({
  page,
  request
}) => {
  test.setTimeout(150_000);
  const shop = await openShop(request, 1);
  const [shopper] = shop.shoppers;
  const first = await putProduct(request, shop, '甲', 10);
  const second = await putProduct(request, shop, '乙', 20);
  await signedIn(page, shop, shopper);
  await cartWith(page, shop, shopper, [first]);
  await checkout(page);
  await expect.poll(async () => (await serverOrders(request, shopper)).length, period).toBe(1);
  try {
    await setLimits(request, { pending: 1 });
    await addToCart(page, second);
    await expectServerCart(request, shopper, { [second.id]: 1 });
    await checkout(page);
    await expect(notices(page)).toHaveText([label('notice.checkout.limitPending', { limit: 1 })], period);
    await expect(cartLine(page, second)).toBeVisible();
    expect(await serverOrders(request, shopper)).toHaveLength(1);
    await page.getByTestId('notice-dismiss').click();
    // 第二轮：之前的订单都已取消，最近 24 小时的下单次数到上限
    const [placed] = await serverOrders(request, shopper);
    await order(page, placed.number).getByTestId('order-cancel').click();
    await page.getByTestId('cancel-confirm').click();
    await expect.poll(async () => (await serverOrders(request, shopper))[0]?.status, period).toBe('cancelled');
    await setLimits(request, { daily: 1 });
    await checkout(page);
    await expect(notices(page)).toHaveText([label('notice.checkout.limitDaily', { limit: 1 })], period);
    await expect(cartLine(page, second)).toBeVisible();
    await expectServerCart(request, shopper, { [second.id]: 1 });
    expect(await serverOrders(request, shopper)).toHaveLength(1);
  } finally {
    await setLimits(request);
  }
});

test(
  '离线结算并取消一张待处理的订单：订单标为待提交、商品标为在待提交的订单里、不计入合计、取消标为待提交；重开还在；联网后自动提交、标记消失（AC#15）',
  bilingual,
  async ({ page, request }) => {
    test.setTimeout(150_000);
    const shop = await openShop(request, 1);
    const [shopper] = shop.shoppers;
    const earlier = await putProduct(request, shop, '丙', 7);
    const first = await putProduct(request, shop, '甲', 10);
    const second = await putProduct(request, shop, '乙', 20);
    await signedIn(page, shop, shopper);
    await cartWith(page, shop, shopper, [earlier]);
    await checkout(page);
    await expect.poll(async () => (await serverOrders(request, shopper)).length, period).toBe(1);
    const [pending] = await serverOrders(request, shopper);
    await expect(order(page, pending.number)).toBeVisible(period);
    await cartWith(page, shop, shopper, [first, second]);
    await shellCached(page);
    await page.context().setOffline(true);
    try {
      await checkout(page);
      await expect(queued(page).getByTestId('order-status')).toHaveText(label('orders.status.queued'));
      for (const product of [first, second])
        await expect(cartLine(page, product).getByTestId('cart-line-pending')).toHaveText(label('cart.pendingOrder'));
      await expect(page.getByTestId('cart-total')).toHaveText(money(0));
      await order(page, pending.number).getByTestId('order-cancel').click();
      await page.getByTestId('cancel-confirm').click();
      await expect(order(page, pending.number).getByTestId('order-cancel-queued')).toHaveText(
        label('orders.cancelQueued')
      );
      await page.reload();
      await filterCatalog(page, shop);
      await expect(queued(page).getByTestId('order-status')).toHaveText(label('orders.status.queued'), period);
      await expect(order(page, pending.number).getByTestId('order-cancel-queued')).toBeVisible();
      await expect(cartLine(page, first).getByTestId('cart-line-pending')).toBeVisible();
      expect(await serverOrders(request, shopper)).toHaveLength(1);
    } finally {
      await page.context().setOffline(false);
    }
    await expect
      .poll(async () => (await serverOrders(request, shopper)).map(item => item.status).sort(), period)
      .toEqual(['cancelled', 'pending']);
    await expect(page.getByTestId('cart-line')).toHaveCount(0, period);
    await expect(queued(page)).toHaveCount(0, period);
    await expect(page.getByTestId('order-cancel-queued')).toHaveCount(0, period);
    await expect(order(page, pending.number).getByTestId('order-status')).toHaveText(label('orders.status.cancelled'));
    await expectServerCart(request, shopper, {});
  }
);

test('离线结算期间甲被改价：联网后自动提交被拒、写明甲的价格已变，「我的订单」不留这张订单，甲恢复原样显示新价；再结算按新价生成（AC#21）', async ({
  page,
  request
}) => {
  const shop = await openShop(request, 1);
  const [shopper] = shop.shoppers;
  const first = await putProduct(request, shop, '甲', 10);
  await signedIn(page, shop, shopper);
  await cartWith(page, shop, shopper, [first]);
  await shellCached(page);
  await page.context().setOffline(true);
  try {
    await changeProduct(request, shop, first, { price: 13 });
    await checkout(page);
    await expect(queued(page)).toHaveCount(1);
  } finally {
    await page.context().setOffline(false);
  }
  await expect(notices(page)).toHaveText([label('notice.checkout.priceChanged', { name: first.name })], period);
  await expect(queued(page)).toHaveCount(0);
  await expect(orders(page)).toHaveCount(0);
  await expect(cartLine(page, first).getByTestId('cart-line-price')).toContainText(money(13), period);
  await expect(cartLine(page, first).getByTestId('cart-line-pending')).toHaveCount(0);
  await page.getByTestId('notice-dismiss').click();
  await checkout(page);
  await expect
    .poll(async () => (await serverOrders(request, shopper)).map(item => item.amount), period)
    .toEqual(['13.00']);
});

test('离线取消一张订单期间编辑者已把它确认：联网后取消被拒、写明订单已在处理，「我的订单」里它显示已确认（AC#22）', async ({
  page,
  request
}) => {
  const shop = await openShop(request, 1);
  const [shopper] = shop.shoppers;
  const first = await putProduct(request, shop, '甲', 10);
  await signedIn(page, shop, shopper);
  await cartWith(page, shop, shopper, [first]);
  await checkout(page);
  await expect.poll(async () => (await serverOrders(request, shopper)).length, period).toBe(1);
  const [placed] = await serverOrders(request, shopper);
  await expect(order(page, placed.number)).toBeVisible(period);
  await shellCached(page);
  await page.context().setOffline(true);
  try {
    await processOrder(request, shop, placed.id, 'confirm', '明天发货');
    await order(page, placed.number).getByTestId('order-cancel').click();
    await page.getByTestId('cancel-confirm').click();
    await expect(order(page, placed.number).getByTestId('order-cancel-queued')).toBeVisible();
  } finally {
    await page.context().setOffline(false);
  }
  await expect(notices(page)).toHaveText([label('notice.cancel.state')], period);
  const shown = order(page, placed.number);
  await expect(shown.getByTestId('order-status')).toHaveText(label('orders.status.confirmed'), period);
  await expect(shown.getByTestId('order-note')).toHaveText(label('orders.note', { note: '明天发货' }));
  await expect(shown.getByTestId('order-cancel-queued')).toHaveCount(0);
});

test(
  '离线时有一张待提交的订单，点退出：确认框写明有一张待提交的订单；取消留在页面，确认之后退出、订单没有生成；另一个账号看不到它，冒用前一个账号提交被拒（AC#23）',
  bilingual,
  async ({ page, request }) => {
    const shop = await openShop(request, 2);
    const [alice, bob] = shop.shoppers;
    const first = await putProduct(request, shop, '甲', 10);
    await signedIn(page, shop, alice);
    await cartWith(page, shop, alice, [first]);
    await shellCached(page);
    await page.context().setOffline(true);
    try {
      await checkout(page);
      await expect(queued(page)).toHaveCount(1);
      await page.getByTestId('sign-out').click();
      const dialog = page.getByTestId('logout-dialog');
      await expect(dialog.getByTestId('logout-checkouts')).toHaveText(label('logout.checkouts', { count: 1 }));
      await dialog.getByTestId('logout-cancel').click();
      await expect(queued(page)).toHaveCount(1);
      await page.getByTestId('sign-out').click();
      await page.getByTestId('logout-confirm').click();
      await expect(page.getByTestId('sign-in')).toBeVisible({ timeout: 30_000 });
    } finally {
      await page.context().setOffline(false);
    }
    await signIn(page, request, bob);
    await expect(page.getByTestId('orders-empty')).toHaveText(label('orders.empty'), period);
    expect(await serverOrders(request, alice)).toEqual([]);
    // 绕过界面：以 B 的会话提交发起人是 A 的下单
    const token = await tokenOf(request, shop, bob);
    const forged = await rpcAs(request, shop, token, 'storefront_place_order', {
      p_order: { id: randomUUID(), initiator: alice.id, items: [{ productId: first.id, quantity: 1, unitPrice: 10 }] }
    });
    expect(forged.status).toBeGreaterThanOrEqual(400);
    expect(forged.body).toMatchObject({ code: '42501', details: 'initiator' });
    expect(await serverOrders(request, alice)).toEqual([]);
  }
);
