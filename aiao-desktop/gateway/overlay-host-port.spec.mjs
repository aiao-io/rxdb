import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { mock, test } from 'node:test';
import { promisify } from 'node:util';
import { overlayCapture } from './overlay-capture.mjs';
import { overlayChannel } from './overlay-channel.mjs';
import { serveOverlayHostPort } from './overlay-host-port.mjs';
import { OVERLAY_MAX_BYTES } from './overlay-limits.mjs';

const REPO = { origin: 'https://github.com/fixture/demo', branch: 'main', baseCommit: 'a'.repeat(40) };

function fixture({ ticketOrigin = 'https://vscode.aiao.io', parentOrigin = ticketOrigin } = {}) {
  const requests = [];
  let onRead;
  let ackAccepted = true;
  const wire = {
    ready: { workbenchOrigin: ticketOrigin, repository: REPO },
    request(frame) {
      requests.push(frame);
      if (frame.kind === 'overlay_pull')
        return Promise.resolve({
          kind: 'overlay_changes',
          identity: REPO,
          rows,
          removed,
          cursor: `cursor-${++version}`,
          full: false
        });
      if (frame.kind === 'overlay_ack') return Promise.resolve({ kind: 'overlay_ack', accepted: ackAccepted });
      const interrupted = onRead?.(frame);
      if (interrupted) return Promise.resolve(interrupted);
      return Promise.resolve({
        kind: 'overlay_content',
        path: frame.path,
        version: frame.version,
        offset: frame.offset,
        data: contentBytes(frame.path, frame.offset, frame.length).toString('base64')
      });
    },
    close() {
      wire.closed = true;
    },
    closed: false
  };
  const contentBytes = (path, offset, length) => {
    const source = Buffer.from(path);
    return Buffer.from(Array.from({ length }, (_, i) => source[(offset + i) % source.length]));
  };
  let version = 1;
  let removed = [];
  let rows = [
    {
      path: 'a.txt',
      version: 'v1',
      change: 'modified',
      oid: 'b'.repeat(40),
      size: 5,
      capturedAt: 1,
      baseCommit: REPO.baseCommit
    }
  ];
  const sent = [];
  let waiter;
  const port = {
    postMessage(message) {
      sent.push(message);
      waiter?.resolve();
      waiter = undefined;
    },
    onmessage: null
  };
  const next = () => {
    if (sent.length) return Promise.resolve(sent.shift());
    const pending = Promise.withResolvers();
    waiter = pending;
    return pending.promise.then(() => sent.shift());
  };
  const host = serveOverlayHostPort({
    port,
    parentOrigin,
    connect: async () => wire
  });
  return {
    host,
    wire,
    requests,
    setRows(next) {
      rows = next;
    },
    acceptAck(value) {
      ackAccepted = value;
    },
    onRead(next) {
      onRead = next;
    },
    setDisappeared(next) {
      removed = next;
    },
    async auth() {
      port.onmessage({ data: { type: 'auth', ticket: 'ticket' } });
      return next();
    },
    async call(method, extra = {}) {
      port.onmessage({ data: { type: 'call', id: 1, method, ...extra } });
      return next();
    },
    deliver: data => port.onmessage({ data }),
    async next() {
      return next();
    },
    pendingCount() {
      return sent.length;
    }
  };
}

test('认证成功后回送仓库身份与稳定 sourceId，来源不符被拒', async () => {
  const f = fixture();
  const ready = await f.auth();
  assert.equal(ready.type, 'ready');
  assert.deepEqual(ready.repository, REPO);
  assert.equal(ready.sourceId, `overlay:${REPO.origin}:${REPO.branch}`);
  assert.equal(f.wire.closed, false);

  const other = fixture({ parentOrigin: 'https://evil.example.invalid' });
  const fault = await other.auth();
  assert.equal(fault.type, 'fault');
  assert.equal(other.wire.closed, true);
});

test('snapshot 拉全量并组装字节，超限行拒收并注明原因，删除行进 removedPaths', async () => {
  const f = fixture();
  await f.auth();
  f.setRows([
    {
      path: 'a.txt',
      version: 'v1',
      change: 'modified',
      oid: 'b'.repeat(40),
      size: 5,
      capturedAt: 1,
      baseCommit: REPO.baseCommit
    },
    {
      path: 'big.bin',
      version: 'v3',
      change: 'added',
      oid: 'd'.repeat(40),
      size: OVERLAY_MAX_BYTES + 1,
      capturedAt: 1,
      baseCommit: REPO.baseCommit
    },
    {
      path: 'gone.txt',
      version: 'v4',
      change: 'deleted',
      oid: null,
      size: 0,
      capturedAt: 1,
      baseCommit: REPO.baseCommit
    }
  ]);
  f.setDisappeared(['committed.txt']);
  const result = await f.call('snapshot');
  assert.equal(result.type, 'result');
  assert.match(result.batch.cursor, /^cursor-/);
  assert.deepEqual(
    f.requests.map(frame => frame.kind),
    ['overlay_pull', 'overlay_read', 'overlay_ack']
  );
  assert.equal(f.requests.at(-1).cursor, result.batch.cursor);
  assert.deepEqual([...result.batch.files['a.txt']], [...Buffer.from('a.txt')]);
  assert.deepEqual(result.batch.removedPaths, ['gone.txt']);
  assert.deepEqual(result.batch.rejected, [{ path: 'big.bin', reason: 'too_large' }]);
  const reads = f.requests.filter(frame => frame.kind === 'overlay_read');
  assert.equal(reads.length, 1);
  assert.deepEqual(
    { path: reads[0].path, version: reads[0].version, offset: reads[0].offset, length: reads[0].length },
    { path: 'a.txt', version: 'v1', offset: 0, length: 5 }
  );
});

test('认证等到连接就绪的 promise 兑现，再校验来源与回送身份', async () => {
  /* 真实宿主页的 connect 返回 { ready: Promise }，这里锁定「先 await 再比对」的时序。 */
  const sent = [];
  let waiter;
  const port = {
    postMessage(message) {
      sent.push(message);
      waiter?.resolve();
      waiter = undefined;
    },
    onmessage: null
  };
  const next = () => {
    if (sent.length) return Promise.resolve(sent.shift());
    const pending = Promise.withResolvers();
    waiter = pending;
    return pending.promise.then(() => sent.shift());
  };
  let resolveReady;
  const wire = {
    ready: new Promise(resolve => {
      resolveReady = resolve;
    }),
    close() {
      wire.closed = true;
    },
    closed: false,
    request() {
      throw new Error('unused');
    }
  };
  const host = serveOverlayHostPort({
    port,
    parentOrigin: 'https://vscode.aiao.io',
    connect: async () => wire
  });
  port.onmessage({ data: { type: 'auth', ticket: 'ticket' } });
  await Promise.resolve();
  assert.equal(sent.length, 0, 'ready 未兑现前不得回送 auth 结果');
  resolveReady({ workbenchOrigin: 'https://vscode.aiao.io', repository: REPO });
  const ready = await next();
  assert.equal(ready.type, 'ready');
  assert.deepEqual(ready.repository, REPO);
  host.dispose();
});

test('pull 只读变更路径的字节，逐路径分块还原', async () => {
  const f = fixture();
  await f.auth();
  f.setRows([
    {
      path: 'a.txt',
      version: 'v1',
      change: 'modified',
      oid: 'b'.repeat(40),
      size: 5,
      capturedAt: 1,
      baseCommit: REPO.baseCommit
    },
    {
      path: 'nested/c.txt',
      version: 'v2',
      change: 'added',
      oid: 'c'.repeat(40),
      size: 10,
      capturedAt: 1,
      baseCommit: REPO.baseCommit
    }
  ]);
  const result = await f.call('pull', { cursor: 'cursor-0' });
  assert.equal(result.type, 'result');
  assert.deepEqual([...result.batch.files['nested/c.txt']], [...Buffer.from('nested/c.txt').subarray(0, 10)]);
  assert.deepEqual(result.batch.rejected, []);
  const reads = f.requests.filter(frame => frame.kind === 'overlay_read');
  assert.equal(reads.length, 2);
});

test('watch 推进已确认的空增量游标，但不向工作台发空变更', async () => {
  mock.timers.enable({ apis: ['setInterval'] });
  try {
    const f = fixture();
    await f.auth();
    f.deliver({ type: 'watch', id: 7, cursor: 'cursor-1' });
    mock.timers.tick(250);
    const change = await f.next();
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(change.type, 'change');
    assert.equal(change.id, 7);
    assert.deepEqual([...change.batch.files['a.txt']], [...Buffer.from('a.txt')]);
    assert.equal(f.requests[0].cursor, 'cursor-1');
    f.setRows([]);
    mock.timers.tick(250);
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(f.pendingCount(), 0);
    const emptyAck = f.requests.at(-1);
    assert.equal(emptyAck.kind, 'overlay_ack');
    mock.timers.tick(250);
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(f.pendingCount(), 0);
    assert.equal(f.requests.filter(frame => frame.kind === 'overlay_pull').at(-1).cursor, emptyAck.cursor);
    f.host.dispose();
  } finally {
    mock.timers.reset();
  }
});

test('快照拉取后文件被提交，旧版本读取失效时重新拉取，不交付部分批次', async () => {
  const f = fixture();
  await f.auth();
  f.onRead(() => {
    f.setRows([]);
    return { kind: 'overlay_error', error: 'stale_version' };
  });
  const reply = await f.call('snapshot');
  assert.equal(reply.type, 'result');
  assert.deepEqual(reply.batch.files, {});
  assert.deepEqual(reply.batch.removedPaths, []);
  assert.deepEqual(
    f.requests.map(frame => frame.kind),
    ['overlay_pull', 'overlay_read', 'overlay_pull', 'overlay_ack']
  );
  assert.equal(f.wire.closed, false);
  f.host.dispose();
});

test('预览版本连续失效不关闭观察连接，下次稳定时交付完整更新', async () => {
  mock.timers.enable({ apis: ['setInterval'] });
  try {
    const f = fixture();
    await f.auth();
    f.onRead(() => ({ kind: 'overlay_error', error: 'stale_version' }));
    f.deliver({ type: 'watch', id: 7, cursor: 'previously-delivered' });
    mock.timers.tick(250);
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(f.pendingCount(), 0);
    assert.equal(f.wire.closed, false);
    f.onRead(undefined);
    mock.timers.tick(250);
    const update = await f.next();
    assert.equal(update.type, 'change');
    assert.equal(update.id, 7);
    assert.deepEqual([...update.batch.files['a.txt']], [...Buffer.from('a.txt')]);
    assert.deepEqual(
      f.requests.filter(frame => frame.kind === 'overlay_pull').map(frame => frame.cursor),
      ['previously-delivered', 'previously-delivered', 'previously-delivered']
    );
    f.host.dispose();
  } finally {
    mock.timers.reset();
  }
});

test('手动快照等正在读取的 watch 完成回执，已经取消的 watch 不再交付', async () => {
  mock.timers.enable({ apis: ['setInterval'] });
  const entered = Promise.withResolvers();
  const release = Promise.withResolvers();
  try {
    const f = fixture();
    await f.auth();
    let reading = false;
    f.onRead(frame => {
      if (reading) return;
      reading = true;
      entered.resolve();
      return release.promise.then(() => ({
        kind: 'overlay_content',
        path: frame.path,
        version: frame.version,
        offset: frame.offset,
        data: Buffer.from('a.txt').toString('base64')
      }));
    });
    f.deliver({ type: 'watch', id: 7, cursor: 'before-watch' });
    mock.timers.tick(250);
    await entered.promise;
    f.deliver({ type: 'unwatch', id: 7 });
    f.deliver({ type: 'call', id: 13, method: 'snapshot' });
    await new Promise(resolve => setImmediate(resolve));
    assert.deepEqual(
      f.requests.map(frame => frame.kind),
      ['overlay_pull', 'overlay_read']
    );
    release.resolve();
    const reply = await f.next();
    assert.equal(reply.type, 'result');
    assert.equal(reply.id, 13);
    assert.deepEqual(
      f.requests.map(frame => frame.kind),
      ['overlay_pull', 'overlay_read', 'overlay_ack', 'overlay_pull', 'overlay_read', 'overlay_ack']
    );
    assert.equal(f.pendingCount(), 0);
    f.host.dispose();
  } finally {
    release.resolve();
    mock.timers.reset();
  }
});

test('拒绝回执不把组装的快照交付为成功', async () => {
  const f = fixture();
  await f.auth();
  f.acceptAck(false);
  assert.equal((await f.call('snapshot')).type, 'error');
  assert.equal(f.requests.at(-1).kind, 'overlay_ack');
  f.host.dispose();
});

test('非版本过期的读取失败会关闭观察连接，不重试', async () => {
  mock.timers.enable({ apis: ['setInterval'] });
  try {
    const f = fixture();
    await f.auth();
    f.onRead(() => ({ kind: 'overlay_error', error: 'unavailable' }));
    f.deliver({ type: 'watch', id: 7, cursor: 'previously-delivered' });
    mock.timers.tick(250);
    assert.deepEqual(await f.next(), { type: 'fault', message: 'Overlay connection lost' });
    assert.equal(f.wire.closed, true);
    assert.deepEqual(
      f.requests.map(frame => frame.kind),
      ['overlay_pull', 'overlay_read']
    );
  } finally {
    mock.timers.reset();
  }
});

test('工作树里的空文件按网关的区间口径读取，不让整批快照失败', async t => {
  const root = await mkdtemp(join(tmpdir(), 'adesk-host-port-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const git = (...args) =>
    promisify(execFile)(
      'git',
      ['-c', 'user.name=Fixture', '-c', 'user.email=a@example.invalid', '-c', 'commit.gpgsign=false', ...args],
      { cwd: root }
    );
  await git('init', '-b', 'main');
  await git('remote', 'add', 'origin', 'git@github.com:example/fixture.git');
  await git('commit', '--allow-empty', '-m', 'base');
  await writeFile(join(root, 'empty.txt'), '');
  await writeFile(join(root, 'note.txt'), 'remote');
  const capture = overlayCapture(root);
  const { identity } = await capture.snapshot();
  let respond;
  const gateway = overlayChannel(capture, frame => respond(frame));
  const wire = {
    ready: { workbenchOrigin: 'https://vscode.aiao.io', repository: identity },
    request(frame) {
      const pending = Promise.withResolvers();
      respond = pending.resolve;
      void gateway(frame);
      return pending.promise;
    },
    close: () => undefined
  };
  const sent = Promise.withResolvers();
  const port = { postMessage: message => message.type !== 'ready' && sent.resolve(message), onmessage: null };
  const host = serveOverlayHostPort({ port, parentOrigin: 'https://vscode.aiao.io', connect: async () => wire });
  t.after(() => host.dispose());
  port.onmessage({ data: { type: 'auth', ticket: 'ticket' } });
  await new Promise(resolve => setImmediate(resolve));
  port.onmessage({ data: { type: 'call', id: 1, method: 'snapshot' } });
  const reply = await sent.promise;
  assert.equal(reply.type, 'result', JSON.stringify(reply));
  assert.deepEqual(Object.keys(reply.batch.files).sort(), ['empty.txt', 'note.txt']);
  assert.equal(reply.batch.files['empty.txt'].length, 0);
  assert.equal(Buffer.from(reply.batch.files['note.txt']).toString(), 'remote');
});

test('teardown 关闭底层连接，未经认证的调用被拒', async () => {
  const f = fixture();
  const rejected = await f.call('snapshot');
  assert.equal(rejected.type, 'error');
  assert.equal(rejected.message, 'Not authenticated');
  await f.auth();
  f.deliver({ type: 'teardown' });
  assert.equal(f.wire.closed, true);
});
