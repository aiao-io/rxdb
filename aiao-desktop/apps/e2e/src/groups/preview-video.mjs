import { readFile } from 'node:fs/promises';
import { expect } from 'playwright/test';

/** 夹具是由 ffmpeg 的 color 源生成的 4 秒 80×48 VP9/MP4，无用户内容和外部请求。 */
export const previewVideo = {
  name: 'preview-video',
  description: '导入真实短片并在 Preview 解码、播放、暂停，坏影片不伪造规格',
  keys: [
    'previewVideo.decodesDiskBytes',
    'previewVideo.playAndPause',
    'previewVideo.releasesSource',
    'previewVideo.rejectsInvalidMovie',
    'previewVideo.rejectsAudioOnlyMovie'
  ],
  async run(session) {
    const { page, helpers } = session;
    await session.openDesktop();
    const finder = helpers.win('finder');
    await finder.locator('[data-place="Desktop"]').click();
    const buffer = await readFile(new URL('../fixtures/preview-video.mp4', import.meta.url));
    const audioOnly = await readFile(new URL('../fixtures/audio-only.mp4', import.meta.url));
    await finder.locator('input[type=file]').setInputFiles([
      { name: 'local-clip.mp4', mimeType: 'video/mp4', buffer },
      { name: 'audio-only.mp4', mimeType: 'video/mp4', buffer: audioOnly },
      { name: 'broken.mov', mimeType: 'video/quicktime', buffer: Buffer.from('not a movie') }
    ]);
    await page.evaluate(() => {
      const revoke = URL.revokeObjectURL.bind(URL);
      window.__closedVideos = [];
      URL.revokeObjectURL = url => {
        window.__closedVideos.push(url);
        revoke(url);
      };
    });
    const open = async name => {
      await finder.locator(`[role="option"][data-name="${name}"]`).dblclick();
    };
    await open('local-clip.mp4');
    const app = helpers.win('preview');
    const video = app.locator('video[controls]');
    await expect(video).toBeVisible();
    await expect
      .poll(() => video.evaluate(v => [v.videoWidth, v.videoHeight, v.duration, v.paused]))
      .toEqual([80, 48, 4, true]);
    await expect(app).toContainText('80 × 48');
    const src = await video.evaluate(v => v.currentSrc);
    expect(src).toMatch(/^blob:/u);
    await video.focus();
    await video.press('Space');
    await expect.poll(() => video.evaluate(v => v.currentTime)).toBeGreaterThan(0);
    await video.press('Space');
    await expect.poll(() => video.evaluate(v => v.paused)).toBe(true);
    await app.locator('.tl .c').click();
    await expect(app).toHaveCount(0);
    await expect.poll(() => page.evaluate(url => window.__closedVideos.includes(url), src)).toBe(true);
    await open('broken.mov');
    await expect(app.locator('[data-pv-failed]')).toContainText('cannot decode');
    await expect(app.locator('video')).toHaveCount(0);
    await app.locator('.tl .c').click();
    await expect(app).toHaveCount(0);
    await open('audio-only.mp4');
    await expect(app.locator('[data-pv-failed]')).toContainText('cannot decode');
    await expect(app.locator('video')).toHaveCount(0);
    return {
      previewVideo: {
        decodesDiskBytes: true,
        playAndPause: true,
        releasesSource: true,
        rejectsInvalidMovie: true,
        rejectsAudioOnlyMovie: true
      }
    };
  }
};
