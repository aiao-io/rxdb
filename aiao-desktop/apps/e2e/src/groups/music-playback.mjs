import { expect } from 'playwright/test';

export const musicPlayback = {
  name: 'music-playback',
  description: '合成器启动失败可重试，音频时钟驱动进度，暂停、隐藏和关闭释放设备',
  keys: ['musicPlayback.retry', 'musicPlayback.progress', 'musicPlayback.release'],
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
    return { musicPlayback: { retry: true, progress: true, release: true } };
  }
};
