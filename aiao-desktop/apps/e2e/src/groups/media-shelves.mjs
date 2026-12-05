import { readFile } from 'node:fs/promises';
import { expect } from 'playwright/test';

async function checkBooks(session) {
  const { helpers, page } = session;
  await helpers.launch('Books');
  const win = helpers.win('books');
  const search = win.getByRole('searchbox', { name: 'Search' });
  const alice = win.getByRole('button', { name: /Alice’s Adventures in Wonderland/ });
  await expect(win.getByRole('heading', { name: 'All Books' })).toBeVisible();
  await expect(win.locator('.book')).toHaveCount(6);
  await expect.poll(() => alice.locator('img').evaluate(image => image.naturalWidth)).toBeGreaterThan(0);
  await win.getByRole('button', { name: 'List view' }).click();
  await expect(win.getByRole('button', { name: 'List view' })).toHaveAttribute('aria-pressed', 'true');
  await expect(win.locator('.book')).toHaveCount(6);
  await search.fill('missing edition');
  await expect(win.getByRole('status')).toHaveText('No matching books');
  await search.fill('lewis CARROLL');
  await expect(win.locator('.book')).toHaveCount(1);
  await alice.click();
  await expect(win.getByRole('heading', { name: 'Down the Rabbit-Hole' })).toBeVisible();
  await expect(win.locator('.reader-paragraph').first()).toContainText('Alice was beginning to get very tired');
  await expect(win.getByRole('link', { name: 'Standard Ebooks edition' })).toHaveAttribute(
    'href',
    /standardebooks\.org/
  );
  await win.getByRole('button', { name: 'Increase text size' }).click();
  await expect(win.locator('.reader-page')).toHaveCSS('font-size', '22px');
  await win.getByRole('button', { name: 'Contents' }).click();
  const contents = win.getByRole('navigation', { name: 'Contents' });
  await expect(contents.getByRole('button')).toHaveCount(12);
  await contents.getByRole('button', { name: 'The Pool of Tears' }).click();
  await expect(win.getByRole('region', { name: 'The Pool of Tears' })).toBeFocused();
  await expect(win.locator('.reader-paragraph').first()).toContainText('Curiouser and curiouser');
  await win.getByRole('button', { name: 'Next chapter' }).click();
  await expect(win.getByRole('heading', { name: 'A Caucus-Race and a Long Tale' })).toBeVisible();
  await win.getByRole('button', { name: 'Back to Library' }).click();
  await expect(alice).toBeFocused();
  await search.clear();
  await win.getByRole('button', { name: 'Reading Now' }).click();
  await expect(win.locator('.book')).toHaveCount(1);
  await win.locator('.tl .c').click();
  await expect(win).toHaveCount(0);
  await page.reload();
  await helpers.restored();
  await helpers.launch('Books');
  await alice.click();
  await expect(win.getByRole('heading', { name: 'A Caucus-Race and a Long Tale' })).toBeVisible();
  await win.getByRole('button', { name: 'Back to Library' }).click();

  const file = win.locator('input[type=file]');
  const text = 'Reader line 1\n读到这里 <script>literal</script>';
  const input = { name: 'book.txt', mimeType: 'text/plain' };
  await file.setInputFiles({ ...input, buffer: Buffer.from([0xff, 0xfe, 0xff]) });
  await expect(win.getByRole('alert')).toBeVisible();
  await file.setInputFiles({ ...input, buffer: Buffer.from(text) });
  await expect(win.locator('pre')).toHaveText(text);
  await win.getByRole('button', { name: 'Close file' }).click();
  await expect(win.locator('pre')).toHaveCount(0);
  await expect(win.getByRole('button', { name: 'Open Text…' })).toBeFocused();
}

export const mediaShelves = {
  name: 'media-shelves',
  description: '播客与电视播放本机媒体，图书阅读公版正文、恢复章节与打开本机文本',
  keys: ['mediaShelves.podcasts', 'mediaShelves.tv', 'mediaShelves.books'],
  async run(session) {
    const { helpers } = session;
    await session.openDesktop();
    const video = await readFile(new URL('../fixtures/preview-video.mp4', import.meta.url));
    const audio = Buffer.alloc(44 + 16000);
    audio.write('RIFF');
    audio.writeUInt32LE(audio.length - 8, 4);
    audio.write('WAVEfmt ', 8);
    audio.writeUInt32LE(16, 16);
    audio.writeUInt16LE(1, 20);
    audio.writeUInt16LE(1, 22);
    audio.writeUInt32LE(8000, 24);
    audio.writeUInt32LE(16000, 28);
    audio.writeUInt16LE(2, 32);
    audio.writeUInt16LE(16, 34);
    audio.write('data', 36);
    audio.writeUInt32LE(16000, 40);
    const mediaShelves = {};
    for (const [id, title, query, hit, name, mimeType, buffer] of [
      ['podcasts', 'Podcasts', 'liquid GLASS', 'Design Details', 'episode.wav', 'audio/wav', audio],
      ['tv', 'TV', 'thriller', 'Presumed Innocent', 'movie.mp4', 'video/mp4', video]
    ]) {
      await helpers.launch(title);
      const win = helpers.win(id);
      const search = win.getByRole('searchbox', { name: 'Search' });
      await search.fill(query);
      await expect(win.locator('.alb')).toHaveCount(1);
      await expect(win.locator('.alb')).toContainText(hit);
      await search.fill('zz_unmatched');
      await expect(win.getByRole('status')).toContainText('No matching samples');
      await search.fill('');
      await expect(win.locator('.alb')).toHaveCount(8);
      if (id === 'tv') await win.getByRole('button', { name: 'Library' }).click();
      const file = win.locator('input[type=file]');
      await file.setInputFiles({ name, mimeType, buffer: Buffer.from([0xff, 0xfe, 0xff]) });
      await expect(win.getByRole('alert')).toBeVisible();
      await file.setInputFiles({ name, mimeType, buffer });
      await expect(win.getByRole('alert')).toHaveCount(0);
      const player = win.locator('audio,video');
      await expect.poll(() => player.evaluate(el => el.readyState)).toBeGreaterThan(1);
      await player.focus();
      await player.press('Space');
      await expect.poll(() => player.evaluate(el => el.currentTime)).toBeGreaterThan(0);
      await win.getByRole('button', { name: 'Close file' }).click();
      await expect(win.locator('audio,video')).toHaveCount(0);
      await win.locator('.tl .c').click();
      await expect(win).toHaveCount(0);
      mediaShelves[id] = true;
    }
    await checkBooks(session);
    return { mediaShelves: { ...mediaShelves, books: true } };
  }
};
