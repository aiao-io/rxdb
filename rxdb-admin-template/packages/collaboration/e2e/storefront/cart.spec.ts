import { expect, test, type Browser, type Page } from '@playwright/test';
import { bilingual } from '../support/i18n.js';
import type { Account } from '../support/types.js';
import {
  addToCart,
  cartLine,
  changeProduct,
  expectNoSyncControls,
  expectServerCart,
  filterCatalog,
  label,
  money,
  notices,
  openShop,
  openStorefront,
  period,
  putProduct,
  readAs,
  serverCart,
  setLimits,
  setQuantity,
  shellCached,
  signIn,
  tokenOf,
  type Shop
} from './support.js';

/**
 * ADMIN-US-285：用户端的登录与购物车（AC#1～AC#9 的界面部分，AC#16 中英文各一遍）。
 * 购物车直写在用户自己的个人分区，自动同步；两台设备用两个浏览器上下文。
 */

/** 打开用户端、以 `account` 登录，商品区筛到本组夹具。 */
async function signedIn(page: Page, shop: Shop, account: Account): Promise<void> {
  await openStorefront(page);
  await signIn(page, page.request, account);
  await filterCatalog(page, shop);
}

/** 第二台设备：另一个浏览器上下文，同一个账号登录。 */
async function secondDevice(browser: Browser, baseURL: string | undefined, shop: Shop, account: Account) {
  const context = await browser.newContext({ baseURL });
  const page = await context.newPage();
  await signedIn(page, shop, account);
  return { context, page };
}

test(
  '访客点「加入购物车」：提示先登录；用邮箱验证码登录之后这件商品在购物车里，数量 1（AC#1）',
  bilingual,
  async ({ page, request }) => {
    const shop = await openShop(request, 1);
    const lamp = await putProduct(request, shop, '台灯', 30);
    await openStorefront(page);
    await filterCatalog(page, shop);
    await expect(page.getByTestId('cart-signed-out')).toHaveText(label('cart.signedOut'));
    await page.locator(`[data-testid="catalog-row"][data-product-id="${lamp.id}"]`).getByTestId('add-to-cart').click();
    await expect(page.getByTestId('login-for-cart')).toHaveText(label('catalog.signInToAdd'));
    await signIn(page, request, shop.shoppers[0]);
    await expect(cartLine(page, lamp).getByTestId('cart-quantity')).toHaveValue('1', period);
    await expectServerCart(request, shop.shoppers[0], { [lamp.id]: 1 });
  }
);

test('改数量、加入、移除：每一步立即生效，片刻之后服务端与页面一致、在本人的个人分区、记在本人名下；没有推送拉取入口（AC#2）', async ({
  page,
  request
}) => {
  const shop = await openShop(request, 1);
  const [shopper] = shop.shoppers;
  const first = await putProduct(request, shop, '甲', 10);
  const second = await putProduct(request, shop, '乙', 20);
  await signedIn(page, shop, shopper);
  await addToCart(page, first);
  await setQuantity(page, first, 3);
  await expect(cartLine(page, first).getByTestId('cart-line-subtotal')).toHaveText(money(30));
  await addToCart(page, second);
  await expect(page.getByTestId('cart-total')).toHaveText(money(50));
  await cartLine(page, second).getByTestId('cart-remove').click();
  await expect(cartLine(page, second)).toHaveCount(0);
  await expect(page.getByTestId('cart-total')).toHaveText(money(30));
  await expectServerCart(request, shopper, { [first.id]: 3 });
  const [row] = await serverCart(request, shopper);
  expect(row).toMatchObject({ updatedBy: shopper.id, bucket: `user:${shopper.id}` });
  await expectNoSyncControls(page);
});

test('同一个账号的第二台设备：第一台加入乙、把甲改成 5，第二台不做任何操作，片刻之后显示同样的内容（AC#3）', async ({
  page,
  request,
  browser,
  baseURL
}) => {
  const shop = await openShop(request, 1);
  const [shopper] = shop.shoppers;
  const first = await putProduct(request, shop, '甲', 10);
  const second = await putProduct(request, shop, '乙', 20);
  await signedIn(page, shop, shopper);
  await addToCart(page, first);
  await expectServerCart(request, shopper, { [first.id]: 1 });
  const other = await secondDevice(browser, baseURL, shop, shopper);
  try {
    await expect(cartLine(other.page, first)).toBeVisible(period);
    await addToCart(page, second);
    await setQuantity(page, first, 5);
    await expect(cartLine(other.page, second)).toBeVisible(period);
    await expect(cartLine(other.page, first).getByTestId('cart-quantity')).toHaveValue('5', period);
  } finally {
    await other.context.close();
  }
});

test('两台设备都离线，各自加入丙、数量不同，一台另把甲改成 2；先后联网：丙只有一行、数量是后改的那一次，甲是 2，三处一致（AC#4）', async ({
  page,
  request,
  browser,
  baseURL
}) => {
  test.setTimeout(150_000);
  const shop = await openShop(request, 1);
  const [shopper] = shop.shoppers;
  const first = await putProduct(request, shop, '甲', 10);
  const third = await putProduct(request, shop, '丙', 30);
  await signedIn(page, shop, shopper);
  await addToCart(page, first);
  await expectServerCart(request, shopper, { [first.id]: 1 });
  const other = await secondDevice(browser, baseURL, shop, shopper);
  try {
    await expect(cartLine(other.page, first)).toBeVisible(period);
    await page.context().setOffline(true);
    await other.context.setOffline(true);
    await addToCart(page, third);
    await setQuantity(page, third, 4);
    await setQuantity(page, first, 2);
    await addToCart(other.page, third);
    // 后改的那一次：第二台设备
    await setQuantity(other.page, third, 7);
    await page.context().setOffline(false);
    await expectServerCart(request, shopper, { [first.id]: 2, [third.id]: 4 });
    await other.context.setOffline(false);
    await expectServerCart(request, shopper, { [first.id]: 2, [third.id]: 7 });
    expect((await serverCart(request, shopper)).filter(row => row.productId === third.id)).toHaveLength(1);
    for (const device of [page, other.page]) {
      await expect(device.getByTestId('cart-line')).toHaveCount(2, period);
      await expect(cartLine(device, third).getByTestId('cart-quantity')).toHaveValue('7', period);
      await expect(cartLine(device, first).getByTestId('cart-quantity')).toHaveValue('2', period);
    }
  } finally {
    await page.context().setOffline(false);
    await other.context.close();
  }
});

test('购物车里的甲被改价：单价与合计变成新价；随后被撤下：这一行标为已下架、不计入合计、可以移除（AC#5）', async ({
  page,
  request
}) => {
  const shop = await openShop(request, 1);
  const first = await putProduct(request, shop, '甲', 10);
  const second = await putProduct(request, shop, '乙', 5);
  await signedIn(page, shop, shop.shoppers[0]);
  await addToCart(page, first);
  await addToCart(page, second);
  await setQuantity(page, first, 2);
  await expect(page.getByTestId('cart-total')).toHaveText(money(25));
  await changeProduct(request, shop, first, { price: 12 });
  await expect(cartLine(page, first).getByTestId('cart-line-price')).toContainText(money(12), period);
  await expect(page.getByTestId('cart-total')).toHaveText(money(29), period);
  await changeProduct(request, shop, first, { visibility: 'internal' });
  const gone = cartLine(page, first);
  await expect(gone.getByTestId('cart-line-unpublished')).toHaveText(label('cart.unpublished'), period);
  await expect(gone.getByTestId('cart-line-name')).toHaveText(first.name);
  await expect(page.getByTestId('cart-total')).toHaveText(money(5));
  await expect(gone.getByTestId('cart-quantity')).toBeDisabled();
  await gone.getByTestId('cart-remove').click();
  await expect(cartLine(page, first)).toHaveCount(0);
  await expectServerCart(request, shop.shoppers[0], { [second.id]: 1 });
});

test('离线时照常改数量、加入商品，页面写明离线；重开之后改动还在；联网后自动同步到服务端（AC#6）', async ({
  page,
  request
}) => {
  const shop = await openShop(request, 1);
  const [shopper] = shop.shoppers;
  const first = await putProduct(request, shop, '甲', 10);
  const second = await putProduct(request, shop, '乙', 20);
  await signedIn(page, shop, shopper);
  await addToCart(page, first);
  await expectServerCart(request, shopper, { [first.id]: 1 });
  await shellCached(page);
  await page.context().setOffline(true);
  try {
    await setQuantity(page, first, 3);
    await addToCart(page, second);
    await expect(page.getByTestId('status-offline')).toBeVisible(period);
    await page.reload();
    await filterCatalog(page, shop);
    await expect(cartLine(page, first).getByTestId('cart-quantity')).toHaveValue('3', period);
    await expect(cartLine(page, second)).toBeVisible();
    expect(Object.fromEntries((await serverCart(request, shopper)).map(row => [row.productId, row.quantity]))).toEqual({
      [first.id]: 1
    });
  } finally {
    await page.context().setOffline(false);
  }
  await expectServerCart(request, shopper, { [first.id]: 3, [second.id]: 1 });
  await expect(page.getByTestId('status-offline')).toHaveCount(0);
});

test('购物车已到行数上限、数量改到上限之外：两处改动被拒，本机回到云端的状态并各给一句原因；其余内容不变，后面的改动照常同步（AC#7）', async ({
  page,
  request
}) => {
  const shop = await openShop(request, 1);
  const [shopper] = shop.shoppers;
  const first = await putProduct(request, shop, '甲', 10);
  const second = await putProduct(request, shop, '乙', 20);
  await signedIn(page, shop, shopper);
  await addToCart(page, first);
  await expectServerCart(request, shopper, { [first.id]: 1 });
  await setLimits(request, { cartRows: 1, cartQuantity: 3 });
  try {
    await addToCart(page, second);
    await expect(notices(page).filter({ hasText: second.name })).toHaveText(
      label('notice.cart.rows', { limit: 1, name: second.name }),
      period
    );
    await expect(cartLine(page, second)).toHaveCount(0, period);
    await setQuantity(page, first, 4);
    await expect(notices(page).filter({ hasText: first.name })).toHaveText(
      label('notice.cart.quantity', { limit: 3, name: first.name }),
      period
    );
    await expect(cartLine(page, first).getByTestId('cart-quantity')).toHaveValue('1', period);
    await setQuantity(page, first, 2);
    await expectServerCart(request, shopper, { [first.id]: 2 });
  } finally {
    await setLimits(request);
  }
});

test('A 退出、B 在同一个浏览器登录：B 的购物车是自己的，读不到 A 的行；A 重新登录后购物车照旧（AC#8）', async ({
  page,
  request
}) => {
  const shop = await openShop(request, 2);
  const [alice, bob] = shop.shoppers;
  const first = await putProduct(request, shop, '甲', 10);
  await signedIn(page, shop, alice);
  await addToCart(page, first);
  await expectServerCart(request, alice, { [first.id]: 1 });
  await page.getByTestId('sign-out').click();
  await expect(page.getByTestId('sign-in')).toBeVisible({ timeout: 30_000 });
  await signIn(page, request, bob);
  await expect(page.getByTestId('cart-empty')).toHaveText(label('cart.empty'), period);
  const bobToken = await tokenOf(request, shop, bob);
  const read = await readAs(request, shop, bobToken, `storefront_cart_items?select=id&userId=eq.${alice.id}`);
  expect(read.body).toEqual([]);
  await page.getByTestId('sign-out').click();
  await expect(page.getByTestId('sign-in')).toBeVisible({ timeout: 30_000 });
  await signIn(page, request, alice);
  await filterCatalog(page, shop);
  await expect(cartLine(page, first).getByTestId('cart-quantity')).toHaveValue('1', period);
});

test(
  '离线时有同步不上去的购物车修改，点退出：确认框写明有几项、退出将丢失；取消留在页面，确认之后退出并删除此设备上这个账号的库（AC#9）',
  bilingual,
  async ({ page, request }) => {
    const shop = await openShop(request, 1);
    const [shopper] = shop.shoppers;
    const first = await putProduct(request, shop, '甲', 10);
    await signedIn(page, shop, shopper);
    await addToCart(page, first);
    await expectServerCart(request, shopper, { [first.id]: 1 });
    await shellCached(page);
    const userDatabases = () =>
      page.evaluate(async () =>
        (await indexedDB.databases()).map(item => item.name ?? '').filter(name => name.includes('storefront-user'))
      );
    expect(await userDatabases()).toHaveLength(1);
    await page.context().setOffline(true);
    try {
      await setQuantity(page, first, 2);
      await page.getByTestId('sign-out').click();
      const dialog = page.getByTestId('logout-dialog');
      await expect(dialog.getByTestId('logout-cart')).toHaveText(label('logout.cartChanges', { count: 1 }));
      await expect(dialog).toContainText(label('logout.lost'));
      await dialog.getByTestId('logout-cancel').click();
      await expect(dialog).toHaveCount(0);
      await expect(page.getByTestId('account-email')).toContainText(shopper.email);
      await page.getByTestId('sign-out').click();
      await page.getByTestId('logout-confirm').click();
      await expect(page.getByTestId('sign-in')).toBeVisible({ timeout: 30_000 });
      await expect(page.getByTestId('cart-signed-out')).toBeVisible();
      expect(await userDatabases()).toEqual([]);
    } finally {
      await page.context().setOffline(false);
    }
    // 没同步上去的那一次修改丢了：服务端仍是 1
    await expectServerCart(request, shopper, { [first.id]: 1 });
  }
);
