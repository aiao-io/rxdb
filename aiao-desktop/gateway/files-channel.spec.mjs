import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { filesChannel } from './files-channel.mjs';
import { filesIndex, filesRoots } from './files-index.mjs';

async function setup(t, options) {
  const root = await mkdtemp(join(tmpdir(), 'aiao-files-channel-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  await mkdir(join(root, 'logs'));
  await writeFile(join(root, 'logs/app.log'), 'line one\nline two\n');
  await writeFile(join(root, 'notes.txt'), 'notes');
  const index = await filesIndex(await filesRoots([root]), { debounceMs: 20, pollMs: 300 });
  t.after(() => index.close());
  const frames = [];
  const waiting = [];
  const send = frame => {
    frames.push(frame);
    for (const waiter of [...waiting]) {
      if (!waiter.match(frame)) continue;
      waiting.splice(waiting.indexOf(waiter), 1);
      waiter.resolve(frame);
    }
  };
  const channel = filesChannel(index, send, options);
  t.after(() => channel.close());
  const next = (kind, requestId) => {
    const match = frame => frame.kind === kind && (requestId === undefined || frame.requestId === requestId);
    const found = frames.find(match);
    if (found) {
      frames.splice(frames.indexOf(found), 1);
      return Promise.resolve(found);
    }
    const { promise, resolve } = Promise.withResolvers();
    waiting.push({ match, resolve });
    return Promise.race([
      promise,
      new Promise((_, reject) => setTimeout(() => reject(new Error(`no ${kind} frame`)), 8000))
    ]).then(frame => {
      frames.splice(frames.indexOf(frame), 1);
      return frame;
    });
  };
  return { root, channel, next, frames };
}

test('只认 files_ 前缀的帧，其余交还给其他通道', async t => {
  const { channel } = await setup(t);
  assert.equal(channel.command({ kind: 'shell_input', data: 'x' }), false);
  assert.equal(channel.command({ kind: 'prompt', text: 'hi' }), false);
  assert.equal(channel.command({ kind: 'files_index', requestId: 'a' }), true);
});

test('索引首拉为整份快照，之后按游标增量，并在磁盘变化后推送新游标', async t => {
  const { root, channel, next } = await setup(t);
  channel.command({ kind: 'files_index', requestId: 'i1' });
  const first = await next('files_index', 'i1');
  assert.equal(first.reset, true);
  assert.deepEqual(first.upserts.map(entry => entry.path).sort(), ['logs', 'logs/app.log', 'notes.txt']);
  assert.deepEqual(
    first.roots.map(root => root.id),
    ['r0']
  );
  await writeFile(join(root, 'logs/new.log'), 'new');
  const changed = await next('files_changed');
  assert.notEqual(changed.cursor, first.cursor);
  channel.command({ kind: 'files_index', requestId: 'i2', since: first.cursor });
  const delta = await next('files_index', 'i2');
  assert.equal(delta.reset, false);
  assert.deepEqual(
    delta.upserts.map(entry => entry.path),
    ['logs/new.log']
  );
});

test('读取按 64 KiB 以内的区间返回 base64，过期版本返回 conflict', async t => {
  const { channel, next } = await setup(t);
  channel.command({ kind: 'files_stat', requestId: 's1', root: 'r0', path: 'logs/app.log' });
  const { entry } = await next('files_stat', 's1');
  assert.equal(entry.size, 18);
  assert.match(entry.hash, /^[\da-f]{64}$/u);
  channel.command({
    kind: 'files_read',
    requestId: 'r1',
    root: 'r0',
    path: 'logs/app.log',
    version: entry.version,
    offset: 5,
    length: 3
  });
  const chunk = await next('files_read', 'r1');
  assert.deepEqual(
    [Buffer.from(chunk.data, 'base64').toString(), chunk.offset, chunk.eof, chunk.size],
    ['one', 5, false, 18]
  );
  channel.command({
    kind: 'files_read',
    requestId: 'r2',
    root: 'r0',
    path: 'logs/app.log',
    version: '1:1',
    offset: 0,
    length: 3
  });
  assert.equal((await next('files_error', 'r2')).error, 'conflict');
  channel.command({ kind: 'files_read', requestId: 'r3', root: 'r0', path: '../etc/passwd', version: entry.version });
  assert.equal((await next('files_error', 'r3')).error, 'refused');
});

test('畸形请求不执行：缺 requestId、未知帧、超长或非法参数都只回错误', async t => {
  const { channel, next, frames } = await setup(t);
  channel.command({ kind: 'files_index' });
  assert.equal((await next('files_error')).error, 'invalid');
  channel.command({ kind: 'files_format', requestId: 'u1' });
  assert.equal((await next('files_error', 'u1')).error, 'unsupported');
  channel.command({ kind: 'files_index', requestId: 'x'.repeat(65) });
  assert.equal((await next('files_error')).error, 'invalid');
  channel.command({ kind: 'files_index', requestId: 'l1', limit: 5000 });
  assert.equal((await next('files_error', 'l1')).error, 'invalid');
  assert.equal(frames.length, 0);
});

test('远程内复制先发确认卡，允许后落盘并报进度与结果', async t => {
  const { root, channel, next } = await setup(t);
  channel.command({ kind: 'files_stat', requestId: 's1', root: 'r0', path: 'notes.txt' });
  const { entry } = await next('files_stat', 's1');
  channel.command({
    kind: 'files_copy',
    requestId: 'c1',
    root: 'r0',
    path: 'notes.txt',
    version: entry.version,
    destination: 'logs'
  });
  const confirm = await next('files_confirm', 'c1');
  assert.deepEqual(
    {
      operation: confirm.operation,
      root: confirm.root,
      path: confirm.path,
      destination: confirm.destination,
      size: confirm.size
    },
    { operation: 'copy', root: 'r0', path: 'notes.txt', destination: 'logs', size: 5 }
  );
  assert.deepEqual(await readdir(join(root, 'logs')), ['app.log'], 'nothing is written before the decision');
  channel.command({ kind: 'files_decision', id: confirm.id, allow: true });
  const done = await next('files_copied', 'c1');
  assert.equal(done.path, 'logs/notes.txt');
  assert.equal(await readFile(join(root, 'logs/notes.txt'), 'utf8'), 'notes');
  assert.equal((await next('files_progress', 'c1')).total, 5);
});

test('拒绝、超时或取消确认时不改动远程', async t => {
  const { root, channel, next } = await setup(t, { confirmMs: 50 });
  channel.command({ kind: 'files_stat', requestId: 's1', root: 'r0', path: 'notes.txt' });
  const { entry } = await next('files_stat', 's1');
  const copy = requestId =>
    channel.command({
      kind: 'files_copy',
      requestId,
      root: 'r0',
      path: 'notes.txt',
      version: entry.version,
      destination: ''
    });

  copy('d1');
  const denied = await next('files_confirm', 'd1');
  channel.command({ kind: 'files_decision', id: denied.id, allow: false });
  assert.equal((await next('files_error', 'd1')).error, 'denied');

  copy('d2');
  await next('files_confirm', 'd2');
  assert.equal((await next('files_error', 'd2')).error, 'expired');

  copy('d3');
  await next('files_confirm', 'd3');
  channel.command({ kind: 'files_cancel', requestId: 'd3' });
  assert.equal((await next('files_error', 'd3')).error, 'cancelled');

  channel.command({ kind: 'files_decision', id: 'not-pending', allow: true });
  assert.deepEqual((await readdir(root)).sort(), ['logs', 'notes.txt']);
});

test('同一连接一次只处理一个写操作，越界目标在确认前就被拒绝', async t => {
  const { channel, next } = await setup(t);
  channel.command({ kind: 'files_stat', requestId: 's1', root: 'r0', path: 'notes.txt' });
  const { entry } = await next('files_stat', 's1');
  channel.command({
    kind: 'files_copy',
    requestId: 'b1',
    root: 'r0',
    path: 'notes.txt',
    version: entry.version,
    destination: '..'
  });
  assert.equal((await next('files_error', 'b1')).error, 'refused');
  channel.command({
    kind: 'files_copy',
    requestId: 'b2',
    root: 'r0',
    path: 'notes.txt',
    version: entry.version,
    destination: 'logs'
  });
  await next('files_confirm', 'b2');
  channel.command({
    kind: 'files_copy',
    requestId: 'b3',
    root: 'r0',
    path: 'notes.txt',
    version: entry.version,
    destination: 'logs'
  });
  assert.equal((await next('files_error', 'b3')).error, 'busy');
});

test('关闭通道时挂起的确认按拒绝处理，监听随之停止', async t => {
  const { channel, next } = await setup(t);
  channel.command({ kind: 'files_index', requestId: 'i1' });
  await next('files_index', 'i1');
  channel.command({ kind: 'files_stat', requestId: 's1', root: 'r0', path: 'notes.txt' });
  const { entry } = await next('files_stat', 's1');
  channel.command({
    kind: 'files_copy',
    requestId: 'c1',
    root: 'r0',
    path: 'notes.txt',
    version: entry.version,
    destination: 'logs'
  });
  await next('files_confirm', 'c1');
  channel.close();
  assert.equal((await next('files_error', 'c1')).error, 'cancelled');
});
