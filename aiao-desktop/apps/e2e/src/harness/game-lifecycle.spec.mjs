import assert from 'node:assert/strict';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

import { checkGameLifecycle } from './game-lifecycle.mjs';

function fixture({ onMinimize, onRestore, duringSample } = {}) {
  let state = 'running';
  const listeners = new Set();
  const publish = value => {
    state = value;
    for (const listener of listeners) listener(state);
  };
  const bridgeWrites = [];
  const window = {
    __frames: 17,
    __stats: () => ({ state: 'playing' }),
    saltlineDesktop: {
      get state() {
        return state;
      },
      get audioState() {
        return state === 'paused' ? 'suspended' : 'running';
      },
      subscribe(listener) {
        listeners.add(listener);
        listener(state);
        return () => listeners.delete(listener);
      },
      setVisible(visible) {
        bridgeWrites.push(visible);
        publish(visible ? 'running' : 'paused');
      }
    }
  };
  const tick = () => duringSample?.({ window, publish });
  const evaluate = async (fn, arg) =>
    runInNewContext(`(${fn})(arg)`, {
      window,
      arg,
      crypto: { randomUUID: () => 'same-document' },
      setTimeout: (complete, delay) => {
        assert.equal(delay, 600);
        setImmediate(() => {
          tick();
          complete();
        });
      }
    });
  const frame = {
    url: () => 'http://localhost/saltline.html',
    evaluate,
    async waitForFunction(fn, arg) {
      if (!(await evaluate(fn, arg))) throw new Error('状态等待超时');
    }
  };
  const locator = name => ({
    locator,
    click: async () => {
      const action = { '.tl .m': onMinimize, '#dock .di[data-app="saltline"]': onRestore }[name];
      assert.equal(typeof action, 'function', `unexpected click: ${name}`);
      action({ window, publish });
    },
    dispatchEvent: async event => {
      assert.equal(event, 'click');
      await locator(name).click();
    }
  });
  return {
    bridgeWrites,
    listeners,
    page: { frames: () => [frame], locator }
  };
}

test('真实页面缺少宿主暂停时立即失败，快速点击不能向游戏桥补写可见性', async () => {
  const { page, bridgeWrites } = fixture({
    onMinimize: () => undefined,
    duringSample: ({ window }) => (window.__frames += 1)
  });
  await assert.rejects(checkGameLifecycle(page, { fastClick: true }), /最小化.*暂停/);
  assert.deepEqual(bridgeWrites, []);
});

test('不同阶段之间的恢复不能掩盖采样期短暂恢复，即使帧数未增加', async () => {
  const { page, listeners } = fixture({
    onMinimize: ({ publish }) => publish('paused'),
    duringSample: ({ publish }) => {
      publish('running');
      publish('paused');
    }
  });
  await assert.rejects(checkGameLifecycle(page), /最小化.*保持暂停/);
  assert.equal(listeners.size, 0);
});

test('暂停状态不能掩盖渲染帧继续增长', async () => {
  const { page, listeners } = fixture({
    onMinimize: ({ publish }) => publish('paused'),
    duringSample: ({ window }) => (window.__frames += 1)
  });
  await assert.rejects(checkGameLifecycle(page), /最小化.*帧数/);
  assert.equal(listeners.size, 0);
});

test('还原时即使新的游戏文档开始渲染，也不能作为原会话恢复证据', async () => {
  const { page, bridgeWrites } = fixture({
    onMinimize: ({ publish }) => publish('paused'),
    onRestore: ({ window, publish }) => {
      window.__lifecycleProof = 'different-document';
      window.__frames += 1;
      publish('running');
    }
  });
  await assert.rejects(checkGameLifecycle(page), /还原.*同一游戏文档/);
  assert.deepEqual(bridgeWrites, []);
});

test('还原后仅收到 running 但帧计数未增加，不算恢复', async () => {
  const { page } = fixture({
    onMinimize: ({ publish }) => publish('paused'),
    onRestore: ({ publish }) => publish('running')
  });
  await assert.rejects(checkGameLifecycle(page), /还原.*未继续渲染/);
});
