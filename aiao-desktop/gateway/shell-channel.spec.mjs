import assert from 'node:assert/strict';
import { on, once } from 'node:events';
import { PassThrough } from 'node:stream';
import { test } from 'node:test';
import WebSocket from 'ws';
import { startLoopback } from './loopback.mjs';
import { CODING_EFFORT_LEVELS, DEFAULT_CODING_MODELS } from './operator-config.mjs';

const origin = 'http://127.0.0.1:4411';
const settings = { models: DEFAULT_CODING_MODELS, efforts: CODING_EFFORT_LEVELS, model: null, effort: null };

async function start(t, shellRuntime) {
  const gateway = await startLoopback(origin, { cwd: '.', env: {}, shellRuntime });
  t.after(() => gateway.close());
  return gateway;
}

async function open(t, gateway) {
  const socket = new WebSocket(gateway.url.replace(/^http/u, 'ws') + '/chat', { origin });
  t.after(() => socket.terminate());
  await once(socket, 'open', { signal: AbortSignal.timeout(3000) });
  const events = on(socket, 'message', { signal: AbortSignal.timeout(3000) });
  t.after(() => events.return());
  return {
    socket,
    send: frame => socket.send(JSON.stringify(frame)),
    read: async () => JSON.parse((await events.next()).value[0])
  };
}

async function pairToken(gateway) {
  const response = await fetch(gateway.url + '/pair', {
    method: 'POST',
    headers: { origin, Authorization: `Bearer ${gateway.issue()}` }
  });
  assert.equal(response.status, 200);
  return (await response.json()).token;
}

function authenticateToken(client, token) {
  client.send({ kind: 'auth', token });
  return client.read();
}

async function authenticate(gateway, client) {
  return authenticateToken(client, await pairToken(gateway));
}

function fakeShell() {
  const received = [];
  const opened = [];
  const output = new PassThrough();
  const ended = Promise.withResolvers();
  const resized = Promise.withResolvers();
  const runtime = {
    async open(size) {
      opened.push(size);
      return {
        output,
        finished: ended.promise,
        write: data => {
          received.push(data);
          return true;
        },
        resize: async value => {
          received.push(value);
          resized.resolve();
        },
        close: async () => {
          received.push('closed');
          ended.resolve({ exitCode: null });
        }
      };
    }
  };
  return { runtime, output, opened, received, ended, resized };
}

test('shell 命令必须先配对，且隔离运行时未启用时拒绝打开', async t => {
  const fixture = fakeShell();
  const locked = await start(t, fixture.runtime);
  const unauthorized = await open(t, locked);
  const closed = once(unauthorized.socket, 'close', { signal: AbortSignal.timeout(3000) });
  unauthorized.send({ kind: 'shell_open', rows: 24, columns: 80 });
  assert.equal((await closed)[0], 1008);
  assert.deepEqual(fixture.opened, []);

  const disabled = await start(t);
  const client = await open(t, disabled);
  assert.deepEqual(await authenticate(disabled, client), {
    kind: 'ready',
    sessionRename: true,
    sessionSearch: true,
    sessionHistoryTail: true,
    settings
  });
  client.send({ kind: 'shell_open', rows: 24, columns: 80 });
  assert.deepEqual(await client.read(), { kind: 'shell_error', reason: 'disabled' });
});

test('已配对的同一连接按序交互，延迟到达的输入无效，撤销后回收容器', async t => {
  const fixture = fakeShell();
  const gateway = await start(t, fixture.runtime);
  const client = await open(t, gateway);
  assert.deepEqual(await authenticate(gateway, client), {
    kind: 'ready',
    sessionRename: true,
    sessionSearch: true,
    sessionHistoryTail: true,
    isolatedShell: true,
    settings
  });
  client.send({ kind: 'shell_open', rows: 0, columns: 80 });
  assert.deepEqual(await client.read(), { kind: 'shell_error', reason: 'invalid_size' });
  client.send({ kind: 'shell_open', rows: 24, columns: 80 });
  const started = await client.read();
  assert.equal(started.kind, 'shell_started');
  assert.match(started.sessionId, /^[\da-f-]{36}$/u);
  assert.deepEqual(fixture.opened, [{ rows: 24, columns: 80 }]);
  client.send({ kind: 'shell_open', rows: 24, columns: 80 });
  assert.equal((await client.read()).reason, 'shell_active');
  client.send({ kind: 'shell_input', sessionId: 'previous', data: 'wrong' });
  assert.equal((await client.read()).reason, 'unknown_shell');
  client.send({ kind: 'shell_input', sessionId: started.sessionId, data: 'a'.repeat(4097) });
  assert.equal((await client.read()).reason, 'invalid_input');
  client.send({ kind: 'shell_input', sessionId: started.sessionId, data: '键盘\x03' });
  client.send({ kind: 'shell_resize', sessionId: started.sessionId, rows: 31, columns: 97 });
  await fixture.resized.promise;
  assert.deepEqual(await client.read(), { kind: 'shell_resized', sessionId: started.sessionId, rows: 31, columns: 97 });
  fixture.output.write(Buffer.alloc(4097, 'a'));
  for (const [sequence, size] of [
    [1, 4096],
    [2, 1]
  ]) {
    const event = await client.read();
    assert.equal(event.kind, 'shell_output');
    assert.equal(event.sequence, sequence);
    assert.equal(event.sessionId, started.sessionId);
    assert.equal(Buffer.from(event.data, 'base64').length, size);
  }
  const closed = once(client.socket, 'close', { signal: AbortSignal.timeout(3000) });
  gateway.revoke();
  assert.equal((await closed)[0], 1008);
  await fixture.ended.promise;
  assert.deepEqual(fixture.received, ['键盘\x03', { rows: 31, columns: 97 }, 'closed']);
});

test('隔离启动错误、无效窗口尺寸和显式关闭在同一连接上有独立状态', async t => {
  const fixture = fakeShell();
  let attempts = 0;
  const runtime = {
    async open(size) {
      if (attempts++ === 0) throw new Error('containment precondition failed');
      return fixture.runtime.open(size);
    }
  };
  const gateway = await start(t, runtime);
  const client = await open(t, gateway);
  await authenticate(gateway, client);
  client.send({ kind: 'shell_open', rows: 24, columns: 80 });
  const refused = await client.read();
  assert.equal(refused.kind, 'shell_error');
  assert.equal(refused.reason, 'unavailable');
  client.send({ kind: 'shell_open', rows: 24, columns: 80 });
  const { sessionId } = await client.read();
  client.send({ kind: 'shell_resize', sessionId, rows: 1600, columns: 80 });
  assert.deepEqual(await client.read(), { kind: 'shell_error', reason: 'invalid_size', sessionId });
  client.send({ kind: 'shell_close', sessionId });
  assert.deepEqual(await client.read(), { kind: 'shell_closed', sessionId, exitCode: null });
  client.send({ kind: 'shell_input', sessionId, data: 'after close' });
  assert.deepEqual(await client.read(), { kind: 'shell_error', reason: 'unknown_shell' });
  assert.deepEqual(fixture.received, ['closed']);
});

test('快速缩放时保留尚未提交的最新尺寸', async t => {
  const fixture = fakeShell();
  const pending = Promise.withResolvers();
  const first = Promise.withResolvers();
  const sizes = [];
  const runtime = {
    async open(size) {
      const shell = await fixture.runtime.open(size);
      return {
        ...shell,
        async resize(value) {
          sizes.push(value);
          if (sizes.length !== 1) return;
          first.resolve();
          await pending.promise;
        }
      };
    }
  };
  const gateway = await start(t, runtime);
  const client = await open(t, gateway);
  await authenticate(gateway, client);
  client.send({ kind: 'shell_open', rows: 24, columns: 80 });
  const { sessionId } = await client.read();
  client.send({ kind: 'shell_resize', sessionId, rows: 25, columns: 81 });
  await first.promise;
  client.send({ kind: 'shell_resize', sessionId, rows: 26, columns: 82 });
  client.send({ kind: 'shell_resize', sessionId, rows: 27, columns: 83 });
  client.send({ kind: 'shell_input', sessionId, data: '' });
  assert.equal((await client.read()).reason, 'invalid_input');
  pending.resolve();
  assert.equal((await client.read()).columns, 81);
  assert.equal((await client.read()).columns, 83);
  assert.deepEqual(sizes, [
    { rows: 25, columns: 81 },
    { rows: 27, columns: 83 }
  ]);
});

test('意外断线后同一配对按序追赶，再继续交互', async t => {
  const fixture = fakeShell();
  const gateway = await start(t, fixture.runtime);
  const token = await pairToken(gateway);
  const original = await open(t, gateway);
  await authenticateToken(original, token);
  original.send({ kind: 'shell_open', rows: 24, columns: 80 });
  const { sessionId } = await original.read();
  fixture.output.write(Buffer.from('收到'));
  assert.equal((await original.read()).sequence, 1);
  const dropped = once(original.socket, 'close', { signal: AbortSignal.timeout(3000) });
  original.socket.terminate();
  await dropped;
  fixture.output.write(Buffer.from('断线期间'));

  const recovered = await open(t, gateway);
  await authenticateToken(recovered, token);
  recovered.send({ kind: 'shell_resume', sessionId, sequence: 1 });
  assert.deepEqual(await recovered.read(), { kind: 'shell_resumed', sessionId });
  const replayed = await recovered.read();
  assert.equal(replayed.sequence, 2);
  assert.equal(Buffer.from(replayed.data, 'base64').toString(), '断线期间');
  recovered.send({ kind: 'shell_input', sessionId, data: '\x03' });
  fixture.output.write(Buffer.from('恢复后'));
  assert.equal((await recovered.read()).sequence, 3);
  recovered.send({ kind: 'shell_close', sessionId });
  assert.equal((await recovered.read()).kind, 'shell_closed');
  assert.deepEqual(fixture.opened, [{ rows: 24, columns: 80 }]);
  assert.deepEqual(fixture.received, ['\x03', 'closed']);
});

test('超过追赶窗口时明确报告丢失，并回收旧会话', async t => {
  const fixture = fakeShell();
  const gateway = await start(t, fixture.runtime);
  const token = await pairToken(gateway);
  const original = await open(t, gateway);
  await authenticateToken(original, token);
  original.send({ kind: 'shell_open', rows: 24, columns: 80 });
  const { sessionId } = await original.read();
  const dropped = once(original.socket, 'close', { signal: AbortSignal.timeout(3000) });
  original.socket.terminate();
  await dropped;
  fixture.output.write(Buffer.alloc(17 * 4096));
  const recovered = await open(t, gateway);
  await authenticateToken(recovered, token);
  recovered.send({ kind: 'shell_resume', sessionId, sequence: 0 });
  assert.deepEqual(await recovered.read(), { kind: 'shell_error', sessionId, reason: 'output_lost' });
  await fixture.ended.promise;
  assert.deepEqual(fixture.received, ['closed']);
});

test('新配对撤销离线会话，不能用已知会话 ID 恢复上一配对', async t => {
  const fixture = fakeShell();
  const gateway = await start(t, fixture.runtime);
  const original = await open(t, gateway);
  await authenticate(gateway, original);
  original.send({ kind: 'shell_open', rows: 24, columns: 80 });
  const { sessionId } = await original.read();
  const dropped = once(original.socket, 'close', { signal: AbortSignal.timeout(3000) });
  original.socket.terminate();
  await dropped;

  const replacement = await open(t, gateway);
  await authenticate(gateway, replacement);
  replacement.send({ kind: 'shell_resume', sessionId, sequence: 0 });
  assert.deepEqual(await replacement.read(), { kind: 'shell_error', sessionId, reason: 'unknown_shell' });
  await fixture.ended.promise;
  assert.deepEqual(fixture.received, ['closed']);
});
