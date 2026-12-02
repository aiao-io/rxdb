import { expect } from 'playwright/test';
import { surgery } from '../harness/database.mjs';

export const photoWrites = {
  name: 'photo-writes',
  description: '收藏、软删除、恢复与永久删除在实际存储失败后可重试',
  keys: ['photoWrites.favourite', 'photoWrites.trashRestore', 'photoWrites.atomicDelete', 'photoWrites.importRetry'],
  async run(session) {
    const { helpers } = session;
    await session.openDesktop();
    await helpers.launch('Photos');
    const win = helpers.win('photos');
    const sql = statement => surgery(session, db => db.shell.execute(statement));
    const first = win
      .locator('[data-pi]')
      .filter({ hasNot: win.locator('.fav') })
      .first();
    const id = await first.getAttribute('data-pi');
    const tile = win.locator(`[data-pi="${id}"]`);
    await tile.dblclick();
    const fav = win.locator('[data-pfav]').last();
    await sql(
      `CREATE TRIGGER reject_fav BEFORE UPDATE ON "desktop$photo_asset" BEGIN SELECT RAISE(ABORT,'photo write failed'); END`
    );
    await fav.click();
    await expect(win.getByRole('alert')).toContainText('Try again');
    await sql('DROP TRIGGER reject_fav');
    await fav.click();
    await expect(fav).toHaveText('Favourited');
    await win.locator('[data-pdel]').click();
    const dialog = win.getByRole('dialog');
    await dialog.getByRole('button', { name: 'Remove', exact: true }).click();
    await expect(tile).toHaveCount(0);
    const recent = win.locator('[data-pv="Recently Deleted"]');
    await recent.click();
    await tile.dblclick();
    await win.locator('[data-prestore]').click();
    await expect(tile).toHaveCount(0);
    await win.locator('[data-pv="Favourites"]').click();
    await tile.dblclick();
    await win.locator('[data-pdel]').click();
    await dialog.getByRole('button', { name: 'Remove', exact: true }).click();
    await expect(dialog).toHaveCount(0);
    await recent.click();
    await tile.dblclick();
    await win.locator('[data-pdel]').click();
    await sql(
      `CREATE TRIGGER reject_clear BEFORE UPDATE ON "desktop$system_preference" WHEN NEW.key='com.apple.Photos.trash' BEGIN SELECT RAISE(ABORT,'trash cleanup failed'); END`
    );
    const remove = dialog.getByRole('button', { name: 'Delete', exact: true });
    await remove.click();
    await expect(dialog.getByRole('alert')).toContainText('Try again');
    const count = () =>
      surgery(session, db => db.shell.rows(`SELECT count(*) FROM "desktop$photo_asset" WHERE id=?`, [id]));
    await expect.poll(count).toEqual([[1]]);
    await sql('DROP TRIGGER reject_clear');
    await remove.click();
    await expect(dialog).toHaveCount(0);
    await expect.poll(count).toEqual([[0]]);
    await session.reloadDesktop();
    await helpers.launch('Photos');
    await recent.click();
    await expect(tile).toHaveCount(0);
    await win.locator('[data-pv="Library"]').click();
    const search = win.locator('[data-psearch]');
    await search.fill('B06 cloud');
    let offline = true;
    await session.page.route('https://commons.wikimedia.org/w/api.php?**', route =>
      route.fulfill({
        contentType: 'application/json',
        headers: { 'Access-Control-Allow-Origin': '*' },
        body:
          offline ? 'invalid json' : (
            JSON.stringify({
              query: {
                pages: {
                  17: {
                    title: 'File:B06_cloud.jpg',
                    imageinfo: [{ thumburl: 'https://upload.wikimedia.org/test/250px-cloud.jpg' }]
                  }
                }
              }
            })
          )
      })
    );
    await win.locator('[data-pweb]').click();
    await expect(win).toContainText('Commons did not answer');
    offline = false;
    await win.getByRole('button', { name: 'Retry search' }).click();
    const item = win.getByRole('button', { name: 'B06 cloud', exact: true });
    await expect(item).toBeVisible();
    await sql(
      `CREATE TRIGGER reject_import BEFORE INSERT ON "desktop$photo_asset" WHEN NEW.title='B06 cloud' BEGIN SELECT RAISE(ABORT,'import failed'); END`
    );
    await item.focus();
    await item.press('Enter');
    await expect(win.getByRole('alert')).toContainText('Try again');
    await expect(item).toBeVisible();
    const records = () =>
      surgery(session, db => db.shell.rows(`SELECT count(*) FROM "desktop$photo_asset" WHERE title='B06 cloud'`));
    await expect.poll(records).toEqual([[0]]);
    await sql('DROP TRIGGER reject_import');
    await item.press('Enter');
    await expect.poll(records).toEqual([[1]]);
    await session.reloadDesktop();
    await helpers.launch('Photos');
    await win.locator('[data-pv="Imported"]').click();
    await expect(win.locator('[data-pi][title="B06 cloud"]')).toHaveCount(1);
    return { photoWrites: { favourite: true, trashRestore: true, atomicDelete: true, importRetry: true } };
  }
};
