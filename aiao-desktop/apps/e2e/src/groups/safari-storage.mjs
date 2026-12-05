import { expect } from 'playwright/test';
import { surgery } from '../harness/database.mjs';

async function verifyDefaultFavourites(safari) {
  const favourites = safari.locator('.sf-start .sf-grid').first().locator('.sf-tile');
  await expect(favourites).toHaveText(['豆包', '百度', '文心助手']);
  const sites = [
    ['https://www.doubao.com/chat/', 'doubao'],
    ['https://www.baidu.com', 'baidu'],
    ['https://wenxin.baidu.com', 'wenxin']
  ];
  for (const [position, [url, icon]] of sites.entries()) {
    const tile = favourites.nth(position);
    const image = tile.locator('img');
    await expect(tile).toHaveAttribute('data-goto', url);
    await expect(image).toHaveAttribute('src', new RegExp(`^icons/safari/${icon}\\.[a-z]+$`));
    await expect.poll(() => image.evaluate(img => img.naturalWidth)).toBeGreaterThan(0);
  }
}

export const safariStorage = {
  name: 'safari-storage',
  description: 'Safari 内置收藏显示本地图标，收藏与历史拒写后可重试并持久保存',
  keys: [
    'safariStorage.defaultFavourites',
    'safariStorage.historyRetry',
    'safariStorage.noPrivacyReport',
    'safariStorage.bookmarkRetry',
    'safariStorage.persisted'
  ],
  async run(session) {
    const { page, context, helpers } = session;
    const url = 'https://storage.example.test/article';
    await context.route(url, route => route.fulfill({ contentType: 'text/html', body: '<p>Article</p>' }));
    await session.openDesktop();
    await helpers.launch('Safari');
    const safari = helpers.win('safari');
    await verifyDefaultFavourites(safari);
    await expect(safari.getByText('Privacy Report', { exact: true })).toHaveCount(0);
    const address = safari.locator('[data-url]');
    await address.fill('baidu');
    const suggestions = safari.getByRole('listbox');
    await expect(suggestions).toBeVisible();
    await address.press('ArrowDown');
    const selection = suggestions.getByRole('option', { selected: true });
    await expect(selection).toHaveCount(1);
    const optionId = await selection.getAttribute('id');
    expect(optionId).toBeTruthy();
    await expect(address).toHaveAttribute('aria-activedescendant', optionId);
    await expect(address).toBeFocused();
    await address.press('Escape');
    await expect(suggestions).toBeHidden();
    await expect(address).toBeFocused();
    const enter = async () => {
      await address.fill(url);
      await address.press('Enter');
    };
    const add = async () => {
      await page.locator('#menubar #mb-titles .mb-item').getByText('Bookmarks', { exact: true }).click();
      await page.getByRole('menuitem', { name: /Add Bookmark/ }).click();
    };
    const sql = statement => surgery(session, db => db.shell.execute(statement));
    const count = table =>
      surgery(
        session,
        async db =>
          (
            await db.shell.rows(`SELECT count(*) FROM "desktop$${table}" WHERE url LIKE ?`, [
              '%storage.example.test/article'
            ])
          )[0][0]
      );
    const reject = table =>
      sql(
        `CREATE TRIGGER reject_safari_write BEFORE INSERT ON "desktop$${table}" BEGIN SELECT RAISE(ABORT,'rejected'); END`
      );
    await reject('safari_history_entry');
    await enter();
    await expect(page.locator('#toast')).toContainText('History could not be saved');
    expect(await count('safari_history_entry')).toBe(0);
    await sql('DROP TRIGGER reject_safari_write');
    await enter();
    await expect.poll(() => count('safari_history_entry')).toBe(1);
    await reject('safari_bookmark');
    await add();
    await expect(page.locator('#toast')).toContainText('Bookmark could not be saved');
    expect(await count('safari_bookmark')).toBe(0);
    await sql('DROP TRIGGER reject_safari_write');
    await add();
    await expect(page.locator('#toast')).toHaveText('Added to Favourites');
    await add();
    await expect(page.locator('#toast')).toHaveText('Already in Favourites');
    await page.reload();
    await helpers.restored();
    expect(await count('safari_history_entry')).toBe(1);
    expect(await count('safari_bookmark')).toBe(1);
    return {
      safariStorage: {
        defaultFavourites: true,
        noPrivacyReport: true,
        historyRetry: true,
        bookmarkRetry: true,
        persisted: true
      }
    };
  }
};
