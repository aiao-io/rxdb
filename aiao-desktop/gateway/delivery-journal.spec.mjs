import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';
import { beginDelivery, interruptedTurns } from './delivery-journal.mjs';

test('已完成回合移交转录；未完成回合按会话读取，活跃回合不误报中断', async t => {
  const cwd = await mkdtemp(join(tmpdir(), 'adesk-delivery-'));
  t.after(() => rm(cwd, { force: true, recursive: true }));
  assert.deepEqual(interruptedTurns(cwd, null), []);
  const first = beginDelivery(cwd, { id: 'one', sessionId: 'notebook' }, 'One');
  t.after(() => first.close());
  first.append('前');
  first.append('后');
  first.flush();
  const second = beginDelivery(cwd, { id: 'two', sessionId: 'other' }, 'Two');
  t.after(() => second.close());
  second.append('另一条');
  second.flush();
  assert.deepEqual(
    interruptedTurns(cwd, null, 'two').map(turn => turn.id),
    ['one']
  );
  assert.deepEqual(
    interruptedTurns(cwd, 'notebook').map(turn => turn.text),
    ['前后']
  );
  assert.throws(() => beginDelivery(cwd, { id: 'one', sessionId: 'other' }, 'Duplicate'), /UNIQUE/);
  first.complete();
  assert.deepEqual(interruptedTurns(cwd, 'notebook'), []);
  assert.deepEqual(
    interruptedTurns(cwd, 'other').map(turn => turn.text),
    ['另一条']
  );
});

test('增量先留在内存批次，flush 后才对其它连接可见，close 也会落盘', async t => {
  const cwd = await mkdtemp(join(tmpdir(), 'adesk-batch-'));
  t.after(() => rm(cwd, { force: true, recursive: true }));
  const journal = beginDelivery(cwd, { id: 'one', sessionId: 'session' }, 'Prompt');
  journal.append('缓冲中');
  assert.deepEqual(
    interruptedTurns(cwd, 'session').map(turn => turn.text),
    ['']
  );
  journal.flush();
  assert.deepEqual(
    interruptedTurns(cwd, 'session').map(turn => turn.text),
    ['缓冲中']
  );
  journal.append('关闭时落盘');
  journal.close();
  assert.deepEqual(
    interruptedTurns(cwd, 'session').map(turn => turn.text),
    ['缓冲中关闭时落盘']
  );
});

test('已送达的取消和失败终态不会在重启后被误报为意外中断', async t => {
  const cwd = await mkdtemp(join(tmpdir(), 'adesk-outcomes-'));
  t.after(() => rm(cwd, { force: true, recursive: true }));
  for (const kind of ['cancelled', 'failed']) {
    const journal = beginDelivery(cwd, { id: kind, sessionId: 'session' }, 'Text');
    try {
      journal.append(kind);
      journal.finish(kind);
    } finally {
      journal.close();
    }
  }
  assert.deepEqual(
    interruptedTurns(cwd, 'session').map(row => [row.text, row.outcome]),
    [
      ['cancelled', 'cancelled'],
      ['failed', 'failed']
    ]
  );
});

test('旧日志可直接读取，首次新写入升级表后保留已有增量', async t => {
  const cwd = await mkdtemp(join(tmpdir(), 'adesk-migrate-'));
  t.after(() => rm(cwd, { force: true, recursive: true }));
  const db = new DatabaseSync(join(cwd, '.aiao-delivery.sqlite'));
  try {
    db.exec(`CREATE TABLE turns(id TEXT PRIMARY KEY, session TEXT, prompt TEXT, started INTEGER);
      CREATE TABLE deltas(turn TEXT REFERENCES turns(id) ON DELETE CASCADE, text TEXT);
      INSERT INTO turns VALUES ('old', 'session', 'Old prompt', 1);
      INSERT INTO deltas VALUES ('old', '早期文本')`);
  } finally {
    db.close();
  }
  assert.equal(interruptedTurns(cwd, 'session')[0].text, '早期文本');
  const journal = beginDelivery(cwd, { id: 'new', sessionId: 'session' }, 'New prompt');
  try {
    journal.finish('cancelled');
  } finally {
    journal.close();
  }
  assert.deepEqual(
    interruptedTurns(cwd, 'session').map(turn => [turn.text, turn.outcome]),
    [
      ['早期文本', null],
      ['', 'cancelled']
    ]
  );
});

test('工具名、结果摘要和错误按调用匹配，成功移交 SDK 后清理中断日志', async t => {
  const cwd = await mkdtemp(join(tmpdir(), 'adesk-tools-'));
  t.after(() => rm(cwd, { force: true, recursive: true }));
  const delivery = beginDelivery(cwd, { id: 'one', sessionId: 'session' }, 'Tools');
  t.after(() => delivery.close());
  for (const [id, failed] of [
    ['a', false],
    ['b', true]
  ]) {
    delivery.tool({ kind: 'tool_use', id, name: 'AskUserQuestion', input: 'Which theme?' });
    delivery.tool({ kind: 'tool_result', id, failed, summary: failed ? 'Declined' : 'Dark' });
  }
  const [{ tools }] = interruptedTurns(cwd, 'session');
  assert.deepEqual(
    tools.map(call => [call.id, call.status, call.summary]),
    [
      ['a', 'toolDone', 'Dark'],
      ['b', 'toolFailed', 'Declined']
    ]
  );
  delivery.complete();
  assert.deepEqual(interruptedTurns(cwd, 'session'), []);
});

test('失败用量和原因可在网关重启后从原回合读取', async t => {
  const cwd = await mkdtemp(join(tmpdir(), 'adesk-failed-usage-'));
  t.after(() => rm(cwd, { force: true, recursive: true }));
  const journal = beginDelivery(cwd, { id: 'turn', sessionId: 'session' }, 'Prompt');
  journal.finish('failed', { reason: 'model_error', usage: { input: 12, output: 0 } });
  journal.close();
  const [turn] = interruptedTurns(cwd, 'session');
  assert.deepEqual(turn.usage, { input: 12, output: 0 });
  assert.equal(turn.reason, 'model_error');
});
