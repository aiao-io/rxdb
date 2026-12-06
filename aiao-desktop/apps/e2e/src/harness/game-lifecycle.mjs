import { expect as playwrightExpect } from 'playwright/test';

import { traced, until } from './host-calls.mjs';

const expect = playwrightExpect.configure({ timeout: 15_000 });
const timeout = 25_000;
const polling = { timeout, polling: 100 };

/** 真实游戏和 CI 替身均由桌面驱动；脚本只操作界面、读取游戏桥和帧数。 */
export async function checkGameLifecycle(page, { hiddenTab = false, fastClick = false } = {}) {
  const activate = locator =>
    fastClick ? locator.dispatchEvent('click', undefined, { timeout }) : locator.click({ timeout });
  const result = traced('game-lifecycle');
  const game = page.locator('.win[data-app="saltline"]:not(.closing)');
  const frame = await until(
    page,
    async () => page.frames().find(item => item.url().endsWith('/saltline.html')),
    timeout
  );
  if (!frame) throw new Error('找不到 Saltline 游戏文档');
  await frame.waitForFunction(() => Boolean(window.saltlineDesktop && window.__stats), undefined, polling);
  const identity = await frame.evaluate(() => (window.__lifecycleProof = crypto.randomUUID()));
  const state = () =>
    frame.evaluate(() => ({
      frames: window.__frames,
      game: window.__stats().state,
      error: window.saltlineDesktop.error ?? null,
      lifecycle: window.saltlineDesktop.state,
      identity: window.__lifecycleProof
    }));
  const waitFor = async (phase, expected) => {
    try {
      await frame.waitForFunction(value => [value, 'failed'].includes(window.saltlineDesktop.state), expected, polling);
    } catch (error) {
      throw new Error(`${phase}：游戏未回报${expected === 'paused' ? '暂停' : '运行'}`, { cause: error });
    }
    const sample = await state();
    expect(sample.identity, `${phase}：应保留同一游戏文档`).toBe(identity);
    expect(sample.lifecycle, `${phase}：游戏桥报告 ${sample.error ?? sample.lifecycle}`).toBe(expected);
    return sample;
  };
  const pause = async (phase, action) => {
    await action();
    await waitFor(phase, 'paused');
    const sample = await frame.evaluate(async () => {
      const bridge = window.saltlineDesktop;
      const frames = window.__frames;
      const audio = [bridge.audioState];
      let stable = true;
      const unsubscribe = bridge.subscribe(value => (stable &&= value === 'paused'));
      try {
        await new Promise(resolve => setTimeout(resolve, 600));
        return { stable, frames, after: window.__frames, audio: [...audio, bridge.audioState] };
      } finally {
        unsubscribe();
      }
    });
    expect(sample.stable, `${phase}：采样期间应保持暂停`).toBe(true);
    expect(Number.isSafeInteger(sample.frames), `${phase}：应能读取帧数`).toBe(true);
    expect(sample.after, `${phase}：暂停期间帧数不得增长`).toBe(sample.frames);
    expect(
      sample.audio.every(audio => audio === null || audio === 'suspended'),
      `${phase}：音频应暂停`
    ).toBe(true);
    return sample.frames;
  };
  const resume = async (phase, count) => {
    await waitFor(phase, 'running');
    try {
      await frame.waitForFunction(frames => window.__frames > frames, count, polling);
    } catch (error) {
      throw new Error(`${phase}：游戏未继续渲染`, { cause: error });
    }
    const current = await state();
    expect(current.identity, `${phase}：恢复后应保留同一游戏文档`).toBe(identity);
    expect(current.lifecycle, `${phase}：恢复后应继续运行`).toBe('running');
    return current;
  };
  const apple = async command => {
    const button = page.locator('#menubar [data-menu="apple"]');
    await button.press('ArrowDown', { timeout });
    const item = page.locator(`#layer-menu .pop .mi[data-act="${command}"]`);
    await expect(item, `Apple 菜单应显示 ${command}`).toBeVisible();
    await item.press('Enter', { timeout });
  };

  const before = await waitFor('启动', 'running');
  const minimized = await pause('最小化', () => activate(game.locator('.tl .m')));
  result.minimizedLoopStops = true;
  await activate(page.locator('#dock .di[data-app="saltline"]'));
  const restored = await resume('还原', minimized);
  expect(restored.game, '还原应保留游戏进度，不主动继续游玩').toBe(before.game === 'playing' ? 'paused' : before.game);
  result.restoreKeepsGame = true;

  const locked = await pause('锁屏', async () => {
    await apple('lock');
    await expect(page.locator('#lock')).toBeVisible();
  });
  result.lockedLoopStops = true;
  await activate(page.locator('#lock'));
  await expect(page.locator('#lock')).toBeHidden();
  await resume('解锁', locked);

  const asleep = await pause('睡眠', async () => {
    await apple('sleep');
    await expect(page.locator('#sleeper')).toBeAttached();
  });
  result.sleepLoopStops = true;
  await page.keyboard.press('a');
  await resume('唤醒', asleep);

  if (hiddenTab) {
    const other = await page.context().newPage();
    try {
      const hidden = await pause('切到后台', async () => {
        await other.bringToFront();
        await page.waitForFunction(() => document.visibilityState === 'hidden', undefined, polling);
      });
      result.hiddenPageStops = true;
      await page.bringToFront();
      await resume('切回前台', hidden);
      result.visiblePageResumes = true;
    } finally {
      await other.close();
    }
  }
  return result;
}
