import assert from 'node:assert/strict';
import { test } from 'node:test';
import { setTimeout as delay } from 'node:timers/promises';
import { lanModelServer, latencySamples, overBudget, p95 } from './browser/lan-support.mjs';
import { editorLatency, gitBlobIds } from './browser/overlay-host/lan-editor.mjs';

test('终端按键和命令输出任一 P95 超过预算即失败，不四舍五入后再判定', () => {
  assert.equal(overBudget({ key: 300, output: 300 }, 300), false);
  assert.equal(overBudget({ key: 300.001, output: 100 }, 300), true);
  assert.equal(overBudget({ key: 100, output: 300.001 }, 300), true);
  assert.equal(overBudget(1000, 1000), false);
  assert.equal(overBudget(1000.001, 1000), true);
});

test('P95 使用恰好 30 个有效样本，不剔除离群值', () => {
  const values = Array.from({ length: 30 }, (_, index) => 30 - index);
  assert.equal(p95(values), 29);
  assert.equal(values[0], 30);
  assert.throws(() => p95(values.slice(1)), /30 samples/u);
  assert.throws(() => p95([...values, 1]), /30 samples/u);
  for (const invalid of [NaN, Infinity, -0.001, '2', undefined]) {
    assert.throws(() => p95([...values.slice(1), invalid]), /Invalid latency/u);
  }
});

test('关联两端唯一的标识，不用最后一个同名事件代替缺失的样本', () => {
  const started = Array.from({ length: 30 }, (_, id) => ({ id, at: 1000 + id }));
  const rendered = started.map(({ id, at }) => [id, at + 7]).reverse();
  const bounds = { upperMs: 3 };
  const identify = event => event.id;
  assert.deepEqual(latencySamples(started, rendered, bounds, identify), Array(30).fill(10));
  assert.throws(() => latencySamples(started, rendered.slice(1), bounds, identify), /30 samples/u);
  assert.throws(() => latencySamples(started, [...rendered.slice(1), rendered[1]], bounds, identify), /probe IDs/u);
  assert.throws(() => latencySamples([...started.slice(1), started[1]], rendered, bounds, identify), /probe IDs/u);
  const ordered = started.map(({ at }) => at + 5);
  assert.deepEqual(latencySamples(started, ordered, bounds), Array(30).fill(8));
  assert.throws(() => latencySamples(started, [Infinity, ...ordered.slice(1)], bounds), /timestamp/u);
});

test('编辑器局域网档按 Git blob 关联两端、不采纳无关或重复事件', () => {
  const clock = [{ sentAt: 100, receivedAt: 104, gatewayTime: 103 }];
  const rendered = Array.from({ length: 30 }, (_, id) => ({ id, oids: gitBlobIds(`编辑 ${id}`), at: 200 + id }));
  const starts = rendered.map(({ id, oids }) => ({ oid: oids[id % 2], at: 194 + id })).reverse();
  const input = { starts, rendered, beforeClock: clock, afterClock: clock };
  const report = editorLatency({ ...input, starts: [...starts, { oid: 'irrelevant', at: 200 }] });
  assert.equal(report.thresholdMs, 500);
  assert.equal(report.p95Ms, 10);
  assert.deepEqual(report.samplesMs, Array(30).fill(10));
  assert.throws(() => editorLatency({ ...input, starts: starts.slice(1) }), /30 samples/u);
  assert.throws(() => editorLatency({ ...input, starts: [...starts.slice(1), starts[1]] }), /probe IDs/u);
  assert.throws(() => editorLatency({ ...input, afterClock: [{ ...clock[0], gatewayTime: 200 }] }), /offset/u);
  const slow = editorLatency({ ...input, rendered: rendered.map(row => ({ ...row, at: row.at + 600 })) });
  assert.equal(overBudget(slow.p95Ms, slow.thresholdMs), true);
});

test('恢复夹具先完成正常回复，特定提示保持流打开直到验收员中断网关', async t => {
  const model = await lanModelServer(0, '127.0.0.1', { recovery: true });
  t.after(async () => {
    model.closeAllConnections();
    await model[Symbol.asyncDispose]();
  });
  const send = content =>
    fetch(`http://127.0.0.1:${model.address().port}/v1/messages`, {
      method: 'POST',
      body: JSON.stringify({ model: 'fixture', messages: [{ role: 'user', content }] }),
      signal: AbortSignal.timeout(3000)
    });
  const partial = await send([{ type: 'text', text: 'LAN recovery: hold' }]);
  assert.equal(partial.status, 200);
  const reader = partial.body.getReader();
  const decoder = new TextDecoder();
  let events = '';
  try {
    while (!events.includes('"text":"面"')) {
      const { value, done } = await reader.read();
      if (done) break;
      events += decoder.decode(value, { stream: true });
    }
    assert.match(events, /"text":"桌".*"text":"面"/su);
    assert.doesNotMatch(events, /event: message_stop/u);
    assert.equal(await Promise.race([reader.read(), delay(60, 'open')]), 'open');
  } finally {
    await reader.cancel();
  }
  const complete = await send('LAN recovery: complete');
  assert.match(await complete.text(), /"text":"面".*event: message_stop/su);
});
