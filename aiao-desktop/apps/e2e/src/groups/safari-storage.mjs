import { expect } from 'playwright/test';
import { surgery } from '../harness/database.mjs';

export const safariStorage = {
  name: 'safari-storage',
  description: 'Safari 收藏与历史拒写后可重试，重新打开后仍各保留一条',
  keys: ['safariStorage.historyRetry', 'safariStorage.bookmarkRetry', 'safariStorage.persisted'],
  async run(session) {
    const { page, context, helpers } = session;
    const url = 'https://storage.example.test/article';
    await context.route(url, route => route.fulfill({ contentType: 'text/html', body: '<p>Article</p>' }));
    await session.openDesktop();
    await helpers.launch('Safari');
    const safari = helpers.win('safari');
    const address = safari.locator('[data-url]');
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
    return { safariStorage: { historyRetry: true, bookmarkRetry: true, persisted: true } };
  }
};
