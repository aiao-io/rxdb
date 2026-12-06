import assert from 'node:assert/strict';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

import { verifyHiddenWindows } from './hidden-windows.mjs';

const target = '.win[data-app="finder"]:not(.closing)';
const hidden = id => ({ id, mini: true, visibility: 'hidden' });

function fixture({ before = ['w1', 'w2'], after = [[hidden('w1'), hidden('w2')]] } = {}) {
  let clicked = 0;
  let polled = 0;
  let disposed = 0;
  const page = {
    async waitForFunction(fn, args, options) {
      assert.equal(typeof options.timeout, 'number');
      for (const frame of clicked ? after : [before.map(id => ({ id }))]) {
        if (clicked) polled++;
        const nodes = frame.map(node => ({ ...node, classList: { contains: name => name === 'mini' && node.mini } }));
        const value = runInNewContext(`(${fn})(args)`, {
          document: { querySelectorAll: selector => (assert.equal(selector, target), nodes) },
          getComputedStyle: node => ({ visibility: node.visibility }),
          args
        });
        if (value)
          return {
            jsonValue: async () => structuredClone(value),
            dispose: async () => {
              disposed++;
            }
          };
      }
      throw Error('timed out');
    }
  };
  return {
    page,
    hide: async () => {
      clicked++;
    },
    clicked: () => clicked,
    polled: () => polled,
    disposed: () => disposed
  };
}

test('点击实际菜单后等到同两个窗口的最小化动画结束，而不是读取一次瞬时状态', async () => {
  const { page, hide, clicked, polled, disposed } = fixture({
    after: [
      [{ ...hidden('w1'), visibility: 'visible' }, hidden('w2')],
      [hidden('w2'), hidden('w1')]
    ]
  });
  assert.equal(await verifyHiddenWindows(page, target, hide), true);
  assert.equal(clicked(), 1);
  assert.equal(polled(), 2);
  assert.equal(disposed(), 2);
});

test('不把缺窗口、多窗口或窗口已替换当作两窗隐藏通过', async () => {
  for (const after of [[], [hidden('w1')], [hidden('w1'), hidden('w3')], [hidden('w1'), hidden('w2'), hidden('w3')]]) {
    const { page, hide, clicked } = fixture({ after: [after] });
    assert.equal(await verifyHiddenWindows(page, target, hide), false);
    assert.equal(clicked(), 1);
  }
});

test('没有得到第二个 Finder 时不触发 Hide 动作', async () => {
  const { page, hide, clicked } = fixture({ before: ['w1'] });
  assert.equal(await verifyHiddenWindows(page, target, hide), false);
  assert.equal(clicked(), 0);
});

test('菜单点击失败不能变成隐藏成功或被误报为等待超时', async () => {
  const { page } = fixture();
  await assert.rejects(
    verifyHiddenWindows(page, target, async () => {
      throw Error('no Hide item');
    }),
    /no Hide item/
  );
});
