import assert from 'node:assert/strict';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

import { observeGameBoot } from './game-boot.mjs';

const url = 'http://localhost/saltline.html';

function fixture({ ready = true, fatal = null, errors = [], standin, href = url, timeout = false } = {}) {
  const document = {
    querySelector: selector =>
      ({
        '.menu': { dataset: { screen: 'title' } },
        '#boot-msg': { textContent: '准备就绪' }
      })[selector]
  };
  const frame = {
    contentWindow: {
      location: { href },
      crossOriginIsolated: true,
      standin,
      __ready: ready,
      __fatal: fatal,
      __errors: errors,
      __frames: ready ? 2 : 0,
      saltlineDesktop: { state: ready ? 'running' : 'paused', error: null }
    },
    contentDocument: document
  };
  let disposed = 0;
  const page = {
    async waitForFunction(fn, args, options) {
      assert.equal(typeof options.timeout, 'number');
      const value = runInNewContext(`(${fn})(args)`, { document: { querySelector: () => frame }, args });
      if (!value || (timeout && options.timeout > 10_000)) throw new Error('renderer did not answer');
      return {
        async jsonValue() {
          return structuredClone(value);
        },
        async dispose() {
          disposed += 1;
        }
      };
    }
  };
  return { page, disposed: () => disposed };
}

test('同一轮采样核对真实 iframe 的启动状态，不再二次等待定位元素', async () => {
  const { page, disposed } = fixture();
  const { passed, snapshot } = await observeGameBoot(page, url);
  assert.equal(passed, true);
  assert.equal(snapshot.screen, 'title');
  assert.equal(snapshot.frames, 2);
  assert.equal(disposed(), 1);
});

for (const [label, options] of [
  ['替身', { standin: { id: 'standin' } }],
  ['挂错文档', { href: 'about:blank' }],
  ['启动报错', { fatal: 'WebGL unavailable' }],
  ['控制台报错', { errors: ['render failure'] }]
]) {
  test(`已看到标题画面也不能放过${label}`, async () => {
    assert.equal((await observeGameBoot(fixture(options).page, url)).passed, false);
  });
}

test('超过启动门限时可读现场，但迟到的标题画面不能算通过', async () => {
  const { page, disposed } = fixture({ timeout: true });
  const { passed, snapshot, error } = await observeGameBoot(page, url);
  assert.equal(passed, false);
  assert.equal(snapshot.ready, true);
  assert.match(error, /renderer did not answer/);
  assert.equal(disposed(), 1);
});
