import { expect } from 'playwright/test';
import { surgery } from '../harness/database.mjs';

export const photoWrites = {
  name: 'photo-writes',
  description: '收藏、软删除、恢复与永久删除在实际存储失败后可重试',
  keys: [
    'photoWrites.favourite',
    'photoWrites.trashRestore',
    'photoWrites.atomicDelete',
    'photoWrites.importRetry',
    'photoWrites.localFiles'
  ],
  async run(session) {
    const { helpers } = session;
    await session.openDesktop();
    await helpers.launch('Photos');
    const win = helpers.win('photos');
    expect(await session.page.evaluate(() => window.crossOriginIsolated)).toBe(true);
    const sql = statement => surgery(session, db => db.shell.execute(statement));
    const first = win.locator('[data-pi][title="Sydney (AU), Coast, Australian Fur Seals"]');
    const thumbnail = first.locator('img');
    await expect(thumbnail).toHaveAttribute('src', '/assets/photos/sydney-fur-seals-thumb.webp');
    await expect(thumbnail).toHaveJSProperty('naturalWidth', 500);
    const id = await first.getAttribute('data-pi');
    const tile = win.locator(`[data-pi="${id}"]`);
    await tile.dblclick();
    const detail = win.locator('.stage img');
    await expect(detail).toHaveAttribute('src', '/assets/photos/sydney-fur-seals.webp');
    await expect(detail).toHaveJSProperty('naturalWidth', 1280);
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
                    imageinfo: [{ thumburl: 'https://thumb.wikimedia.org/test/250px-cloud.jpg' }]
                  }
                }
              }
            })
          )
      })
    );
    await session.page.route('https://thumb.wikimedia.org/test/250px-cloud.jpg', route =>
      route.fulfill({ contentType: 'image/png', headers: { 'Access-Control-Allow-Origin': '*' }, body: PNG })
    );
    await win.locator('[data-pweb]').click();
    await expect(win).toContainText('Commons did not answer');
    offline = false;
    await win.getByRole('button', { name: 'Retry search' }).click();
    const item = win.getByRole('button', { name: 'B06 cloud', exact: true });
    await expect(item.locator('img')).toHaveJSProperty('naturalWidth', 3);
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
    await expect(win.locator('[data-pi][title="B06 cloud"] img')).toHaveJSProperty('naturalWidth', 3);
    await verifyLocalFiles(session, helpers, win, sql);
    return {
      photoWrites: { favourite: true, trashRestore: true, atomicDelete: true, importRetry: true, localFiles: true }
    };
  }
};

const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAMAAAACCAIAAAASFvFNAAAAFUlEQVR4nGOQKDghf6jqV54vA5wFAFR6CMEYy1HbAAAAAElFTkSuQmCC',
  'base64'
);
const photoFile = name => ({ name, mimeType: 'image/png', buffer: PNG });

async function verifyLocalFiles(session, helpers, win, sql) {
  const body = win.locator('[data-pbody]');
  const tile = win.locator('[data-pi][title="dragged.png"]');
  const picked = win.locator('[data-pi][title="picked.png"]');
  const dialog = win.getByRole('dialog');
  const imports = win.locator('[data-pv="Imported"]');
  const recent = win.locator('[data-pv="Recently Deleted"]');
  const bodies = () =>
    surgery(session, db =>
      db.shell.rows(`SELECT count(*) FROM "storage$storage_file_meta" WHERE opfs_path LIKE 'photos/%'`)
    );
  const loadedImage = async item => {
    await expect(item).toBeVisible();
    await expect.poll(() => item.locator('img').evaluate(img => img.naturalWidth)).toBe(3);
  };

  await body.drop({
    files: [photoFile('dragged.png'), { ...photoFile('broken.png'), buffer: Buffer.from('no image') }]
  });
  await expect(win.getByRole('alert')).toContainText('broken.png');
  await expect(win.locator('[data-pi][title="broken.png"]')).toHaveCount(0);
  await loadedImage(tile);
  const [picker] = await Promise.all([
    session.page.waitForEvent('filechooser'),
    win.getByRole('button', { name: 'Import…', exact: true }).click()
  ]);
  await picker.setFiles(photoFile('picked.png'));
  await loadedImage(picked);
  await expect.poll(bodies).toEqual([[2]]);

  await session.reloadDesktop();
  await helpers.launch('Photos');
  await imports.click();
  await loadedImage(tile);
  await tile.dblclick();
  const original = win.locator('.stage img');
  await expect(original).toHaveAttribute('src', `data:image/png;base64,${PNG.toString('base64')}`);
  await win.locator('[data-pback]').click();
  await tile.click();
  const modifier = process.platform === 'darwin' ? { metaKey: true } : { ctrlKey: true };
  await picked.dispatchEvent('click', modifier);
  await expect(picked).toBeFocused();
  await session.page.keyboard.press('Backspace');
  await dialog.getByRole('button', { name: 'Remove', exact: true }).click();
  await expect(tile).toHaveCount(0);
  await expect(picked).toHaveCount(0);
  await expect.poll(bodies).toEqual([[2]]);

  await recent.click();
  await tile.click({ button: 'right' });
  await session.page.getByRole('menuitem', { name: 'Recover', exact: true }).click();
  await expect(tile).toHaveCount(0);
  await picked.click();
  await picked.press('Delete');
  const remove = dialog.getByRole('button', { name: 'Delete', exact: true });
  await sql(
    `CREATE TRIGGER reject_local_clear BEFORE UPDATE ON "desktop$system_preference" WHEN NEW.key='com.apple.Photos.trash' BEGIN SELECT RAISE(ABORT,'trash cleanup failed'); END`
  );
  await remove.click();
  await expect(dialog.getByRole('alert')).toContainText('Try again');
  await expect.poll(bodies).toEqual([[2]]);
  await sql('DROP TRIGGER reject_local_clear');
  await sql(`CREATE TRIGGER reject_original_delete BEFORE DELETE ON "storage$storage_file_meta"
    WHEN OLD.opfs_path LIKE 'photos/%' BEGIN SELECT RAISE(ABORT,'original cleanup failed'); END`);
  await remove.click();
  await expect(dialog.getByRole('alert')).toContainText('Try again');
  await loadedImage(picked);
  await expect.poll(bodies).toEqual([[2]]);
  await sql('DROP TRIGGER reject_original_delete');
  await remove.click();
  await expect(picked).toHaveCount(0);
  await expect.poll(bodies).toEqual([[1]]);
  const originals = await session.page.evaluate(async () => {
    const root = await navigator.storage.getDirectory();
    const active = JSON.parse(localStorage.getItem('aiao-desktop:data-location') ?? 'null')?.active;
    const workspace = await root.getDirectoryHandle(active ? `aiao-desktop-files-${active}` : 'aiao-desktop-files');
    const photos = await workspace.getDirectoryHandle('photos');
    return Array.fromAsync(photos.keys());
  });
  expect(originals).toHaveLength(1);
  await imports.click();
  await loadedImage(tile);
}
