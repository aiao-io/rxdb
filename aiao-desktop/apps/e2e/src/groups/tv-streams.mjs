import { readFile } from 'node:fs/promises';
import { expect } from 'playwright/test';

const MUX_SOURCE = 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8';
const NHK_SOURCE = 'https://media-osa.hls.nhkworld.jp/hls/w/live/master.m3u8';
const SINTEL_SOURCE = 'https://d2zihajmogu5jn.cloudfront.net/sintel/master.m3u8';
const STREAM_ORIGINS = new Set([MUX_SOURCE, NHK_SOURCE, SINTEL_SOURCE].map(url => new URL(url).origin));
const SEGMENT_PATH = '/fixture.m4s';
const INIT_PATH = '/fixture-init.mp4';
const MANIFEST = [
  '#EXTM3U',
  '#EXT-X-VERSION:7',
  '#EXT-X-TARGETDURATION:4',
  `#EXT-X-MAP:URI="${INIT_PATH}"`,
  '#EXTINF:4.0,',
  SEGMENT_PATH,
  '#EXT-X-ENDLIST',
  ''
].join('\n');

export const tvStreams = {
  name: 'tv-streams',
  description: 'TV 真实片单和直播按需播放，支持搜索、重试、续播和恢复焦点',
  keys: ['tvStreams.playback'],
  async run(session) {
    const { page, helpers } = session;
    // 将已有的 preview-video.mp4 重封装成 HLS 的 VP9 fMP4 片段。
    const [init, segment] = await Promise.all([
      readFile(new URL('../fixtures/tv-stream-init.mp4', import.meta.url)),
      readFile(new URL('../fixtures/tv-stream.m4s', import.meta.url))
    ]);
    const requests = [];
    const headers = { 'access-control-allow-origin': '*' };
    let failMux = true;
    await page.route(
      url => STREAM_ORIGINS.has(url.origin),
      async route => {
        const url = new URL(route.request().url());
        requests.push(url.href);
        if (url.pathname === SEGMENT_PATH || url.pathname === INIT_PATH) {
          await route.fulfill({ headers, body: url.pathname === INIT_PATH ? init : segment, contentType: 'video/mp4' });
          return;
        }
        if (url.href === MUX_SOURCE && failMux) {
          await route.fulfill({ headers, status: 404 });
          return;
        }
        await route.fulfill({ headers, body: MANIFEST, contentType: 'application/vnd.apple.mpegurl' });
      }
    );

    await session.openDesktop();
    await helpers.launch('TV');
    const win = helpers.win('tv');
    const featured = win.getByRole('region', { name: 'Featured' });
    const play = featured.getByRole('button', { name: 'Play', exact: true });
    const nav = win.getByRole('navigation', { name: 'TV' });
    const films = win.getByRole('region', { name: 'Films', exact: true });
    const search = win.getByRole('searchbox', { name: 'Search' });
    await expect(nav.getByRole('button', { name: 'Home' })).toHaveAttribute('aria-current', 'page');
    await expect(films.getByRole('button')).toHaveCount(3);
    await expect(win.getByRole('heading', { name: 'Sample catalog' })).toHaveCount(0);
    await expect(featured.getByRole('heading', { name: 'Big Buck Bunny' })).toBeVisible();
    await featured.getByRole('button', { name: 'Next featured film' }).click();
    await expect(featured.getByRole('heading', { name: 'Tears of Steel' })).toBeVisible();
    await featured.getByRole('button', { name: 'Previous featured film' }).click();
    await expect(win.locator('video')).toHaveCount(0);
    expect(requests).toEqual([]);

    await play.click();
    await expect(win.getByRole('alert')).toContainText('Could not play this stream');
    expect(requests).toContain(MUX_SOURCE);
    failMux = false;
    await win.getByRole('button', { name: 'Retry' }).click();
    await expect(win.getByRole('alert')).toHaveCount(0);
    const muxVideo = win.locator('video[aria-label="Big Buck Bunny"]');
    await expect.poll(() => muxVideo.evaluate(player => player.currentTime)).toBeGreaterThan(0.8);
    await page.keyboard.press('Escape');
    await expect(muxVideo).toHaveCount(0);
    await expect(play).toBeFocused();
    const resume = win
      .getByRole('region', { name: 'Continue Watching' })
      .getByRole('button', { name: 'Big Buck Bunny' });
    await resume.click();
    await expect.poll(() => muxVideo.evaluate(player => player.currentTime)).toBeGreaterThan(0.7);
    await win.getByRole('button', { name: 'Back to browsing' }).click();
    await expect(resume).toBeFocused();

    await nav.getByRole('button', { name: 'Live TV' }).click();
    const nhk = win.getByRole('button', { name: 'NHK WORLD-JAPAN' });
    await nhk.click();
    const nhkVideo = win.locator('video[aria-label="NHK WORLD-JAPAN"]');
    await expect.poll(() => requests).toContain(new URL(SEGMENT_PATH, NHK_SOURCE).href);
    await expect.poll(() => nhkVideo.evaluate(player => player.currentTime)).toBeGreaterThan(0.1);
    await win.getByRole('button', { name: 'Back to browsing' }).click();
    await expect(nhk).toBeFocused();

    await search.fill('Presumed Innocent');
    await expect(win.getByRole('status')).toHaveText('No matching films or channels.');
    await search.fill('  sInTeL  ');
    await expect(films.getByRole('button')).toHaveCount(1);
    const sintel = films.getByRole('button', { name: /^Sintel/ });
    await sintel.click();
    const sintelVideo = win.locator('video[aria-label="Sintel"]');
    await expect.poll(() => requests).toContain(SINTEL_SOURCE);
    await expect.poll(() => sintelVideo.evaluate(player => player.currentTime)).toBeGreaterThan(0.1);
    await page.keyboard.press('Escape');
    await expect(sintel).toBeFocused();

    await nav.getByRole('button', { name: 'Home' }).click();
    await expect(sintelVideo).toHaveCount(0);
    await play.click();
    await expect.poll(() => muxVideo.evaluate(player => player.currentTime)).toBeGreaterThan(0.1);

    await win.locator('.tl .c').click();
    await expect(win).toHaveCount(0);
    await helpers.launch('TV');
    await expect(nav.getByRole('button', { name: 'Home' })).toHaveAttribute('aria-current', 'page');
    await expect(win.locator('video')).toHaveCount(0);
    await expect(resume).toBeVisible();
    return { tvStreams: { playback: true } };
  }
};
