import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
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

function audioFixture(seconds) {
  const bytes = seconds * 16000;
  const audio = Buffer.alloc(44 + bytes);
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
  audio.writeUInt32LE(bytes, 40);
  return audio;
}

async function checkPodcasts({ page, helpers, distRoot }) {
  const fixture = audioFixture(65);
  const headers = { 'access-control-allow-origin': '*' };
  let requests = 0;
  await page.route('https://www.nasa.gov/wp-content/uploads/**/gajohnmatherfinal.mp3', async route => {
    requests++;
    if (requests === 1) return route.abort();
    await route.fulfill({ headers, contentType: 'audio/wav', body: fixture });
  });
  await page.route('https://www.nasa.gov/wp-content/uploads/**/newgravityassist*.png', route =>
    route.fulfill({ headers, path: join(distRoot, 'icons/desktop/app-podcasts.webp') })
  );
  await helpers.launch('Podcasts');
  const win = helpers.win('podcasts');
  await expect(win.getByRole('heading', { name: 'Home' })).toBeVisible();
  expect(requests).toBe(0);
  await win.getByRole('button', { name: 'Browse' }).click();
  const gravity = win.getByRole('button', { name: 'Gravity Assist NASA' });
  await expect.poll(() => gravity.locator('img').evaluate(image => image.naturalWidth)).toBeGreaterThan(0);
  await gravity.click();
  await expect(win.getByRole('heading', { name: 'Gravity Assist' })).toBeFocused();
  await expect(win.getByRole('link', { name: 'RSS' })).toHaveAttribute('href', /www\.nasa\.gov.*Gravity-Assist\.rss/);
  const search = win.getByRole('searchbox', { name: 'Search Podcasts' });
  await search.fill('not a matching episode');
  await expect(win.getByRole('status')).toHaveText('No matching episodes');
  await search.fill(' WEBB ');
  const hit = win.getByRole('button', { name: /Play.*Webb Scientist/ });
  await expect(win.getByRole('listitem')).toHaveCount(1);
  await hit.click();
  await expect(win.getByRole('alert')).toContainText('Could not play this episode');
  await expect(win.getByRole('link', { name: 'Episode Website' })).toHaveAttribute('href', /www\.nasa\.gov.*webb/);
  await win.getByRole('button', { name: 'Retry Playback' }).click();
  const player = win.getByRole('group', { name: 'Podcast Player' });
  const media = win.locator('audio');
  await expect.poll(() => media.evaluate(el => el.currentTime)).toBeGreaterThan(0);
  await player.getByRole('button', { name: 'Skip Forward 30 Seconds' }).click();
  await expect.poll(() => media.evaluate(el => el.currentTime)).toBeGreaterThan(30);
  await player.getByRole('button', { name: 'Skip Back 15 Seconds' }).click();
  await expect.poll(() => media.evaluate(el => el.currentTime)).toBeLessThan(30);
  await player.getByRole('button', { name: 'Playback Speed 1×' }).click();
  await expect.poll(() => media.evaluate(el => el.playbackRate)).toBe(1.25);
  await win.getByRole('button', { name: 'Local Audio' }).click();
  await expect(player).toContainText('Webb Scientist');
  await win.locator('.tl .m').click();
  await expect.poll(() => media.evaluate(el => el.paused)).toBe(true);
  await page.locator('#dock .di[data-app="podcasts"]').click();
  const file = win.locator('input[type=file]');
  await file.setInputFiles({ name: 'invalid.wav', mimeType: 'audio/wav', buffer: Buffer.from([0xff, 0xfe, 0xff]) });
  await expect(win.getByRole('alert')).toContainText('Could not read or decode this file');
  await file.setInputFiles({ name: 'episode.wav', mimeType: 'audio/wav', buffer: audioFixture(2) });
  await expect(win.getByRole('alert')).toHaveCount(0);
  await player.getByRole('button', { name: 'Play', exact: true }).press('Space');
  await expect.poll(() => media.evaluate(el => el.currentTime)).toBeGreaterThan(0);
  await player.getByRole('button', { name: 'Close file' }).click();
  await expect(media).not.toHaveAttribute('src', /./);
  await expect(win.getByRole('button', { name: 'Open Audio…' })).toBeFocused();
  await win.locator('.tl .c').click();
  await expect(win).toHaveCount(0);
}

export const mediaShelves = {
  name: 'media-shelves',
  description: '播客公开单集与本机音频、电视本机视频、图书公版正文与本机文本',
  keys: ['mediaShelves.podcasts', 'mediaShelves.tv', 'mediaShelves.books'],
  async run(session) {
    const { helpers } = session;
    await session.openDesktop();
    const video = await readFile(new URL('../fixtures/preview-video.mp4', import.meta.url));
    await checkPodcasts(session);
    const mediaShelves = { podcasts: true };
    for (const [id, title, query, hit, name, mimeType, buffer] of [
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
