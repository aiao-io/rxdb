import { readFile } from 'node:fs/promises';
import { expect } from 'playwright/test';

async function verifyLocalAudio({ page, helpers }) {
  const finder = helpers.win('finder');
  await finder.locator('[data-place="Desktop"]').click();
  // 夹具是由 LAME 编码的 5 秒单声道正弦波。
  const buffer = await readFile(new URL('../fixtures/music-a.mp3', import.meta.url));
  await finder.locator('input[type=file]').setInputFiles([
    { name: 'music-a.mp3', mimeType: 'audio/mpeg', buffer },
    { name: 'broken.mp3', mimeType: 'audio/mpeg', buffer: Buffer.from('not an audio file') }
  ]);
  await page.evaluate(() => {
    const revoke = URL.revokeObjectURL.bind(URL);
    window.__releasedMusicUrls = [];
    URL.revokeObjectURL = url => {
      window.__releasedMusicUrls.push(url);
      revoke(url);
    };
  });

  const win = helpers.win('music');
  const audio = win.locator('audio');
  const item = name => finder.locator(`[role="option"][data-name="${name}"]`);
  const verifyPlaying = async (name, seconds) => {
    await expect(win.locator('[data-npt]')).toHaveText(name);
    await expect.poll(() => audio.evaluate(media => Math.round(media.duration))).toBe(seconds);
    await expect.poll(() => audio.evaluate(media => media.currentTime)).toBeGreaterThan(0);
    await expect.poll(() => audio.evaluate(media => media.paused)).toBe(false);
    return audio.evaluate(media => media.currentSrc);
  };
  const released = url => page.evaluate(src => window.__releasedMusicUrls.includes(src), url);

  await item('music-a.mp3').dblclick();
  const firstUrl = await verifyPlaying('music-a.mp3', 5);
  expect(firstUrl).toMatch(/^blob:/u);
  const id = await win.getAttribute('id');
  await win.getByRole('button', { name: 'Pause', exact: true }).click();
  await expect.poll(() => audio.evaluate(media => media.paused)).toBe(true);

  await page.locator('#dock .di[data-app="finder"]').click();
  await expect(finder).toHaveClass(/\bfront\b/u);
  await finder.press('Meta+Shift+g');
  const path = page.getByRole('textbox', { name: 'Go to folder', exact: true });
  await path.fill('~/Music');
  await path.press('Enter');
  await item('lofi-loop.mp3').press('ControlOrMeta+o');
  const secondUrl = await verifyPlaying('lofi-loop.mp3', 2);
  await expect(win).toHaveAttribute('id', id);
  expect(secondUrl).not.toBe(firstUrl);
  await expect.poll(() => released(firstUrl)).toBe(true);

  await page.locator('#dock .di[data-app="finder"]').click();
  await item('aurora-synth-demo.wav').dblclick();
  const wavUrl = await verifyPlaying('aurora-synth-demo.wav', 4);
  await expect(win).toHaveAttribute('id', id);
  await expect.poll(() => released(secondUrl)).toBe(true);

  await helpers.closeAll();
  await expect.poll(() => released(wavUrl)).toBe(true);
  await page.locator('#desktop [data-id="file:music-a.mp3"]').dblclick();
  await verifyPlaying('music-a.mp3', 5);
  await helpers.closeAll();
  await page.locator('#desktop [data-id="file:broken.mp3"]').dblclick();
  await expect(win.locator('[data-npt]')).toHaveText('broken.mp3');
  await expect(win.getByRole('alert')).toContainText('Could not play this audio file');
  await expect.poll(() => audio.evaluate(media => media.paused)).toBe(true);
}

export const musicPlayback = {
  name: 'music-playback',
  description: '合成曲目可重试与暂停，Finder 和桌面交给 Music 播放真实音频文件',
  keys: [
    'musicPlayback.retry',
    'musicPlayback.progress',
    'musicPlayback.release',
    'musicPlayback.opensLocalAudio',
    'musicPlayback.replacesLocalAudio',
    'musicPlayback.rejectsInvalidAudio'
  ],
  async run(session) {
    const { page, helpers } = session;
    await session.openDesktop();
    await helpers.launch('Music');
    const win = helpers.win('music');
    const button = win.locator('[data-c="play"]');
    await expect(win.locator('[data-npt]')).toBeVisible();
    await expect(win).not.toContainText('Local synthesized sample library.');
    await page.evaluate(() => {
      const Base = window.AudioContext;
      window.__musicAudio = { allow: false, contexts: [], starts: 0 };
      window.AudioContext = class extends Base {
        constructor(...args) {
          if (!window.__musicAudio.allow) throw new DOMException('Unavailable', 'NotSupportedError');
          super(...args);
          window.__musicAudio.contexts.push(this);
        }
        createOscillator() {
          const osc = super.createOscillator();
          osc.addEventListener('ended', () => window.__musicAudio.starts++);
          return osc;
        }
      };
    });
    await button.click();
    await expect(win.getByRole('alert')).toContainText('audio output');
    await expect(win.locator('[data-cur]')).toHaveText('0:00');
    await page.evaluate(() => (window.__musicAudio.allow = true));
    await button.click();
    await expect(win.getByRole('alert')).toHaveCount(0);
    await expect.poll(() => page.evaluate(() => window.__musicAudio.starts)).toBeGreaterThan(0);
    await expect(win.locator('[data-cur]')).not.toHaveText('0:00');
    const closed = () => page.evaluate(() => window.__musicAudio.contexts.every(ctx => ctx.state === 'closed'));
    await button.click();
    await expect.poll(closed).toBe(true);
    await button.click();
    await win.locator('.tl .m').click();
    await expect.poll(closed).toBe(true);
    await page.locator('#dock .di[data-app="music"]').click();
    await button.click();
    await win.locator('.tl .c').click();
    await expect.poll(closed).toBe(true);
    await expect(win).toHaveCount(0);
    await verifyLocalAudio(session);
    return {
      musicPlayback: {
        retry: true,
        progress: true,
        release: true,
        opensLocalAudio: true,
        replacesLocalAudio: true,
        rejectsInvalidAudio: true
      }
    };
  }
};
