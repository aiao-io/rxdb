import assert from 'node:assert/strict';
import test from 'node:test';

import { tabWalk } from './a11y.mjs';

const apple = { region: 'menubar', name: 'Apple', x: 20, y: 10 };
const dock = { region: 'dock', name: 'Finder', x: 150, y: 700 };
const desktop = { region: 'desktop', name: 'Probe.txt', x: 1100, y: 600 };

function focusSequence(initial, remaining) {
  let focused = initial;
  const keys = [];
  return {
    keys,
    evaluate: async () => focused,
    keyboard: {
      press: async key => {
        assert.ok(remaining.length, '绕回起点后不应再发一次 Tab');
        keys.push(key);
        focused = remaining.shift();
      }
    }
  };
}

test('反向焦点从末项开始，浏览器绕回末项时不把起点混入结果', async () => {
  const page = focusSequence(desktop, [dock, apple, { ...desktop }, dock]);
  assert.deepEqual(await tabWalk(page, { key: 'Shift+Tab' }), { stops: [dock, apple], ended: 'wrapped' });
  assert.deepEqual(page.keys, ['Shift+Tab', 'Shift+Tab', 'Shift+Tab']);
});

test('不吞掉反向路径中间多出来的停靠点', async () => {
  const extra = { ...desktop, x: 1200 };
  const page = focusSequence(desktop, [dock, extra, apple, desktop]);
  assert.deepEqual(await tabWalk(page, { key: 'Shift+Tab' }), { stops: [dock, extra, apple], ended: 'wrapped' });
});

test('从文档空焦点开始，仍识别返回首个可聚焦控件或退出文档', async () => {
  assert.deepEqual(await tabWalk(focusSequence(null, [apple, dock, desktop, apple])), {
    stops: [apple, dock, desktop],
    ended: 'wrapped'
  });
  assert.deepEqual(await tabWalk(focusSequence(desktop, [dock, apple, null]), { key: 'Shift+Tab' }), {
    stops: [dock, apple],
    ended: 'left'
  });
});
