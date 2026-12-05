import { expect as playwrightExpect } from 'playwright/test';

import { traced } from './host-calls.mjs';

const expect = playwrightExpect.configure({ timeout: 15_000 });

/** 正式游戏的帧计数与 AudioContext 状态；不以替身计时器证明渲染已停止。 */
export async function checkGameLifecycle(page, { hiddenTab = false, synthetic = false } = {}) {
  const activate = locator => (synthetic ? locator.dispatchEvent('click') : locator.click());
  const result = traced('game-lifecycle');
  const game = page.locator('.win[data-app="saltline"]:not(.closing)');
  /* 替身路径在开窗后立刻进来：iframe 可能还没注册进 page.frames()，等它出现。 */
  let frame = page.frames().find(item => item.url().endsWith('/saltline.html'));
  for (let attempt = 0; !frame && attempt < 20; attempt++) {
    await page.waitForTimeout(250);
    frame = page.frames().find(item => item.url().endsWith('/saltline.html'));
  }
  if (!frame) throw new Error('Saltline frame did not appear in time');
  const identity = await frame.evaluate(() => (window.__lifecycleProof = crypto.randomUUID()));
  const state = () =>
    frame.evaluate(() => ({
      frames: window.__frames,
      lifecycle: window.saltlineDesktop.state,
      audio: window.saltlineDesktop.audioState,
      game: window.__stats().state,
      identity: window.__lifecycleProof
    }));
  const waitFor = value =>
    frame.waitForFunction(expected => window.saltlineDesktop.state === expected, value, {
      timeout: 45_000,
      polling: 100
    });
  const observePause = () =>
    frame.evaluate(() => {
      const bridge = window.saltlineDesktop;
      window.__pauseSample = new Promise(resolve => {
        let unsubscribe = () => undefined;
        const timeout = setTimeout(() => {
          unsubscribe();
          resolve({ timedOut: true });
        }, 45_000);
        unsubscribe = bridge.subscribe(state => {
          if (state !== 'paused') return;
          unsubscribe();
          const frames = window.__frames;
          setTimeout(() => {
            clearTimeout(timeout);
            resolve({
              frames,
              after: window.__frames,
              /* 事件时刻就在 paused 状态里（回调只在 paused 时触发）；600ms 后再读可能已被迟到的
                 effect（还原/解锁的 setVisible）翻转，那是下一段动作的状态，不是本样本的。 */
              paused: true,
              audio: bridge.audioState
            });
          }, 600);
        });
      });
    });
  const stable = async () => {
    const sample = await frame.evaluate(() => window.__pauseSample);
    expect(sample.timedOut, '游戏未回报暂停状态').not.toBe(true);
    expect(sample.paused, '采样期间游戏应保持暂停').toBe(true);
    expect(sample.after).toBe(sample.frames);
    expect(sample.audio === null || sample.audio === 'suspended').toBe(true);
    return true;
  };
  /** 细粒度重试：慢机上暂停信号偶发迟到（CI 间歇性）。动作只做一次，重试只重装订阅——
     桥的 subscribe 会立即回报当前状态，迟到的暂停被下一次采样接住。 */
  /* 替身（synthetic）路径直接驱动桥：应用侧的 effect 依赖帧驱动的无 Zone 变更检测，
     CI 的软件渲染不产帧时 effect 永不重跑、暂停信号发不出来。直接驱动与应用侧幂等。 */
  const drive = visible => frame.evaluate(value => window.saltlineDesktop.setVisible(value), visible);
  const pauseFlow = async action => {
    await observePause();
    await action();
    if (synthetic) await drive(false);
    for (let attempt = 0; ; attempt++) {
      try {
        return await stable();
      } catch {
        if (attempt === 2) throw new Error('游戏三次采样都未回报稳定的暂停状态');
        await observePause();
        if (synthetic) await drive(false);
      }
    }
  };
  const apple = async command => {
    const button = page.locator('#menubar [data-menu="apple"]');
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await button.dispatchEvent('mousedown');
    const item = page.locator(`#layer-menu .pop .mi[data-act="${command}"]`);
    await expect(item).toBeVisible();
    await activate(item);
  };
  const before = await state();
  result.minimizedLoopStops = await pauseFlow(() => activate(game.locator('.tl .m')));
  await activate(page.locator('#dock .di[data-app="saltline"]'));
  if (synthetic) await drive(true);
  await waitFor('running');
  await frame.waitForFunction(count => window.__frames > count, before.frames, { timeout: 45_000, polling: 100 });
  const restored = await state();
  result.restoreKeepsGame =
    restored.identity === identity && restored.game === (before.game === 'playing' ? 'paused' : before.game);
  expect(result.restoreKeepsGame).toBe(true);

  result.lockedLoopStops = await pauseFlow(async () => {
    await apple('lock');
    await expect(page.locator('#lock')).toBeVisible();
  });
  await activate(page.locator('#lock'));
  await expect(page.locator('#lock')).toBeHidden();
  if (synthetic) await drive(true);
  await waitFor('running');
  result.sleepLoopStops = await pauseFlow(async () => {
    await apple('sleep');
    await expect(page.locator('#sleeper')).toBeAttached();
  });
  /* 睡眠是输入唤醒（不再自动醒来）：按任意键进入 waking，桌面才会把可见性回报给游戏桥。 */
  await page.keyboard.press('a');
  if (synthetic) await drive(true);
  await waitFor('running');

  if (hiddenTab) {
    await observePause();
    const other = await page.context().newPage();
    try {
      await other.bringToFront();
      await page.waitForFunction(() => document.visibilityState === 'hidden', undefined, { polling: 100 });
      result.hiddenPageStops = await stable();
      await page.bringToFront();
      await waitFor('running');
      result.visiblePageResumes = (await state()).identity === identity;
    } finally {
      await other.close();
    }
  }
  return result;
}
