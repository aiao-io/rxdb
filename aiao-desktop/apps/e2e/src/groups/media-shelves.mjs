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
    const range = /^bytes=(\d+)-(\d*)$/.exec(route.request().headers().range ?? '');
    const audioHeaders = { ...headers, 'accept-ranges': 'bytes' };
    if (!range) return route.fulfill({ headers: audioHeaders, contentType: 'audio/wav', body: fixture });
    const start = Number(range[1]);
    const end = range[2] ? Number(range[2]) : fixture.length - 1;
    await route.fulfill({
      status: 206,
      headers: { ...audioHeaders, 'content-range': `bytes ${start}-${end}/${fixture.length}` },
      contentType: 'audio/wav',
      body: fixture.subarray(start, end + 1)
    });
  });
  await page.route('https://www.nasa.gov/wp-content/uploads/**/newgravityassist*.png', route =>
    route.fulfill({ headers, path: join(distRoot, 'icons/desktop/app-podcasts.webp') })
  );
  await helpers.launch('Podcasts');
  const win = helpers.win('podcasts');
  await expect(win.getByRole('heading', { name: 'Home' })).toBeVisible();
  const featured = win.getByRole('region', { name: 'Featured Episode' });
  await expect(featured).toContainText('Anyway.FM 设计杂谈');
  await expect(featured.getByRole('button', { name: /Play №195/ })).toBeVisible();
  expect(requests).toBe(0);
  const pane = win.locator('app-podcasts .content');
  await pane.hover();
  await page.mouse.wheel(0, 220);
  await expect.poll(() => pane.evaluate(el => el.scrollTop)).toBeGreaterThan(0);
  const bars = await pane.evaluate(el => {
    const root = el.closest('[data-bars]');
    const previous = root.dataset.bars;
    root.dataset.bars = 'always';
    el.style.scrollbarGutter = 'stable';
    const { scrollbarColor, scrollbarWidth } = getComputedStyle(el);
    el.style.removeProperty('scrollbar-gutter');
    root.dataset.bars = previous;
    return { scrollbarColor, scrollbarWidth };
  });
  expect(bars.scrollbarWidth).toBe('thin');
  expect(bars.scrollbarColor).toMatch(/rgba\(0, 0, 0, 0\)$/);
  const browse = win.getByRole('button', { name: 'Browse' });
  await browse.click();
  const anyway = win.getByRole('button', { name: /Anyway.FM 设计杂谈/ });
  await expect(anyway).toHaveCSS('cursor', /pointer$/);
  await anyway.click();
  await expect(win.getByRole('listitem')).toHaveCount(196);
  await expect(win.getByRole('button', { name: /Play №195/ })).toBeVisible();
  await expect(win.getByRole('link', { name: /Play on Website №1: 日本街头/ })).toHaveAttribute(
    'href',
    'https://anyway.fm/japan-street-visual-elements/'
  );
  await browse.click();
  const gravity = win.getByRole('button', { name: 'Gravity Assist NASA' });
  await expect.poll(() => gravity.locator('img').evaluate(image => image.naturalWidth)).toBeGreaterThan(0);
  await gravity.click();
  await expect(win.getByRole('heading', { name: 'Gravity Assist' })).toBeFocused();
  await expect(win.getByRole('link', { name: 'RSS' })).toHaveAttribute('href', /www\.nasa\.gov.*Gravity-Assist\.rss/);
  const search = win.getByRole('searchbox', { name: 'Search Podcasts' });
  await expect(search).toHaveCSS('cursor', /text$/);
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
  const timeline = player.locator('.timeline-slider');
  await expect(timeline).toHaveCSS('cursor', /pointer$/);
  const seek = player.getByRole('slider', { name: 'Playback Position' });
  await expect(seek).toHaveAttribute('aria-valuetext', /\d+:\d\d/);
  const { width, height } = await timeline.boundingBox();
  await timeline.click({ position: { x: width * 0.75, y: height / 2 } });
  await expect.poll(() => media.evaluate(el => el.currentTime)).toBeGreaterThan(40);
  await seek.press('Home');
  await expect.poll(() => media.evaluate(el => el.currentTime)).toBeLessThan(5);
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

async function checkTvLibrary(session) {
  const { helpers, page } = session;
  const buffer = await readFile(new URL('../fixtures/preview-video.mp4', import.meta.url));
  await helpers.launch('TV');
  const win = helpers.win('tv');
  await win.getByRole('button', { name: 'Library' }).click();
  const library = win.getByRole('region', { name: 'Video library' });
  const sample = library.getByRole('button', { name: /^TV Sample\.mp4/ });
  await expect(sample).toBeVisible();
  await expect(win.locator('input[type=file]')).toHaveCount(0);
  await sample.click();
  await expect(win.locator('video')).toHaveCount(0);
  await sample.dblclick();
  const sampleVideo = win.locator('video[aria-label="TV Sample.mp4"]');
  await expect.poll(() => sampleVideo.evaluate(video => [video.videoWidth, video.duration])).toEqual([128, 3]);
  await page.keyboard.press('Escape');
  await expect(sample).toBeFocused();

  await library.drop({ files: { name: 'notes.txt', mimeType: 'text/plain', buffer } });
  await expect(page.locator('#toast')).toHaveText('Drop MP4, MOV or WebM video files.');
  const payload = (name, data) => ({ name, mimeType: 'video/mp4', buffer: data });
  await library.drop({ files: [payload('movie.mp4', buffer), payload('broken.mp4', Buffer.from('broken video'))] });
  const first = library.getByRole('button', { name: /^movie\.mp4/ });
  await expect(first).toBeVisible();
  await library.drop({ files: payload('movie.mp4', buffer) });
  const duplicate = library.getByRole('button', { name: /^movie 2\.mp4/ });
  await expect(duplicate).toBeVisible();
  await expect(library.getByRole('listitem')).toHaveCount(4);
  await library.getByRole('button', { name: /^broken\.mp4/ }).dblclick();
  await expect(win.getByRole('alert')).toHaveText('Could not open or decode this video.');
  await win.getByRole('button', { name: 'Back to browsing' }).click();
  await duplicate.dblclick();
  const imported = win.locator('video[aria-label="movie 2.mp4"]');
  await expect.poll(() => imported.evaluate(video => video.currentTime)).toBeGreaterThan(0);
  await win.getByRole('button', { name: 'Back to browsing' }).click();
  await expect(duplicate).toBeFocused();

  await session.reloadDesktop();
  const finder = helpers.win('finder');
  await finder.locator('[role="option"][data-name="Movies"]').dblclick();
  await finder.locator('[role="option"][data-name="TV"]').dblclick();
  await expect(finder.locator('[role="option"][data-name="TV Sample.mp4"]')).toBeVisible();
  await expect(finder.locator('[role="option"][data-name="movie 2.mp4"]')).toBeVisible();
  await expect(finder.locator('[role="option"][data-name="notes.txt"]')).toHaveCount(0);
  await finder.locator('[role="option"][data-name="movie.mp4"]').dblclick();
  const preview = helpers.win('preview');
  await expect.poll(() => preview.locator('video').evaluate(video => video.duration)).toBe(4);
  await preview.locator('.tl .c').click();
}

export const mediaShelves = {
  name: 'media-shelves',
  description: '播客公开单集与本机音频、电视本机视频、图书公版正文与本机文本',
  keys: ['mediaShelves.podcasts', 'mediaShelves.tv', 'mediaShelves.books'],
  async run(session) {
    await session.openDesktop();
    await checkTvLibrary(session);
    await checkPodcasts(session);
    await checkBooks(session);
    return { mediaShelves: { podcasts: true, tv: true, books: true } };
  }
};
