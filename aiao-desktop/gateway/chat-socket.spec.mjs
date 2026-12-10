import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { channel } from 'node:diagnostics_channel';
import { on, once } from 'node:events';
import { mkdir, readFile, readdir, realpath, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import WebSocket from 'ws';
import { beginDelivery } from './delivery-journal.mjs';
import { startLoopback } from './loopback.mjs';
import { CODING_EFFORT_LEVELS } from './operator-config.mjs';
import { operatorGateway } from './operator.mjs';
import { modelFixture, modelGateway, questionReply, startReply, textReply } from './test-support/model-fixture.mjs';

const origin = 'http://127.0.0.1:4411';

async function open(t, gateway, source = origin, route = '/chat') {
  const socket = new WebSocket(gateway.url.replace(/^http/u, 'ws') + route, { origin: source });
  t.after(() => socket.terminate());
  await once(socket, 'open', { signal: AbortSignal.timeout(3000) });
  const rows = on(socket, 'message', { signal: AbortSignal.timeout(25_000) });
  t.after(() => rows.return());
  return {
    socket,
    send: frame => socket.send(JSON.stringify(frame)),
    read: async () => JSON.parse((await rows.next()).value[0])
  };
}

async function pair(gateway) {
  const response = await fetch(gateway.url + '/pair', {
    method: 'POST',
    headers: { origin, Authorization: `Bearer ${gateway.issue()}` }
  });
  assert.equal(response.status, 200);
  return (await response.json()).token;
}

async function accept(t, gateway) {
  const client = await open(t, gateway);
  client.send({ kind: 'auth', token: await pair(gateway) });
  assert.deepEqual(await client.read(), {
    kind: 'ready',
    sessionRename: true,
    sessionSearch: true,
    sessionHistoryTail: true,
    settings: { models: [], efforts: CODING_EFFORT_LEVELS, model: null, effort: null, modelCatalog: 'idle' }
  });
  return client;
}

test('Claude Code 默认目录中的独立转录可在重启后列出、改名和续聊', { timeout: 20000 }, async t => {
  const { cwd, env, requests } = await modelFixture(t, textReply);
  const transcriptRoot = join(cwd, '.claude', 'projects');
  const historyRoot = join(cwd, '.aiao-gateway', 'history');
  const unrelated = join(transcriptRoot, 'other-project');
  await mkdir(unrelated, { recursive: true });
  const unrelatedFile = join(unrelated, `${randomUUID()}.jsonl`);
  await writeFile(unrelatedFile, 'unrelated fixture');
  const start = async () => {
    const gateway = await operatorGateway(origin, env.ANTHROPIC_API_KEY, {
      baseUrl: env.ANTHROPIC_BASE_URL,
      historyRoot,
      transcriptRoot
    });
    t.after(() => gateway.close());
    const client = await open(t, gateway);
    client.send({ kind: 'auth', token: await pair(gateway) });
    const ready = await client.read();
    assert.equal(ready.historyRetained, true);
    return { gateway, client };
  };
  async function complete(client, frame) {
    client.send({ kind: 'prompt', ...frame });
    for (;;) {
      const event = await client.read();
      assert.ok(!['error', 'failed'].includes(event.kind), JSON.stringify(event));
      if (event.kind === 'complete') return event.sessionId;
    }
  }
  const first = await start();
  assert.equal(dirname(first.gateway.transcriptDirectory), transcriptRoot);
  const configProjects = join(first.gateway.directory, '.claude', 'projects');
  const [project] = await readdir(configProjects);
  assert.equal(await realpath(join(configProjects, project)), await realpath(first.gateway.transcriptDirectory));
  const id = await complete(first.client, { text: 'First message from cladue' });
  const file = join(first.gateway.transcriptDirectory, `${id}.jsonl`);
  assert.match(await readFile(file, 'utf8'), /First message from cladue/u);
  await first.gateway.close();

  const second = await start();
  assert.equal(second.gateway.transcriptDirectory, first.gateway.transcriptDirectory);
  second.client.send({ kind: 'sessions' });
  assert.deepEqual(
    (await second.client.read()).rows.map(row => row.id),
    [id]
  );
  second.client.send({ kind: 'session_rename', id, requestId: 'rename', title: 'Cladue fixture' });
  assert.equal((await second.client.read()).title, 'Cladue fixture');
  second.client.send({ kind: 'messages', id, before: 'latest' });
  assert.ok((await second.client.read()).rows.some(row => row.text === 'First message from cladue'));
  assert.equal(await complete(second.client, { resume: id, text: 'Second message from cladue' }), id);
  assert.match(JSON.stringify(requests.at(-1).messages), /First message from cladue/u);
  assert.match(await readFile(file, 'utf8'), /Second message from cladue/u);
  assert.equal(await readFile(unrelatedFile, 'utf8'), 'unrelated fixture');
});

test('配对后可从会话末尾向前分页，旧请求仍从开头读取', async t => {
  const config = await modelFixture(t, textReply);
  const id = randomUUID();
  for (let index = 0; index < 15; index++) {
    const turn = beginDelivery(config.cwd, { id: randomUUID(), sessionId: id }, `Turn ${index}`);
    turn.append(`Reply ${index}`);
    turn.close();
  }
  const gateway = await startLoopback(origin, config);
  t.after(() => gateway.close());
  const client = await accept(t, gateway);
  client.send({ kind: 'sessions' });
  assert.equal((await client.read()).rows[0].id, id);
  client.send({ kind: 'messages', id, before: 'latest' });
  const latest = await client.read();
  assert.deepEqual([latest.before, latest.offset, latest.rows.length], ['latest', 10, 20]);
  assert.equal(latest.canResume, false);
  assert.equal(latest.rows[0].text, 'Turn 5');
  assert.equal(latest.rows.at(-1).text, 'Reply 14');
  client.send({ kind: 'messages', id, before: latest.offset });
  const older = await client.read();
  assert.deepEqual([older.before, older.offset, older.rows.length], [10, 0, 10]);
  assert.equal(older.rows[0].text, 'Turn 0');
  assert.equal(older.rows.at(-1).text, 'Reply 4');
  client.send({ kind: 'messages', id });
  assert.equal((await client.read()).rows[0].text, 'Turn 0');
  client.send({ kind: 'prompt', resume: id, text: 'Attempt to continue a replay-only session' });
  assert.deepEqual(await client.read(), { kind: 'error', reason: 'unknown_session' });
  assert.equal(config.requests.length, 0);
});

for (const header of ['x-api-key', 'authorization']) {
  test(`操作者网关用 ${header} 连接自定义模型端点并向桌面转发真实    流`, async t => {
    const credential = 'fixture-not-a-credential';
    const { env, requests, authHeaders } = await modelFixture(t, textReply, { prefix: '/anthropic' });
    const usesKey = header === 'x-api-key';
    const gateway = await operatorGateway(origin, usesKey ? credential : undefined, {
      baseUrl: env.ANTHROPIC_BASE_URL + '/',
      authToken: usesKey ? undefined : credential
    });
    t.after(() => gateway.close());
    const client = await accept(t, gateway);
    assert.equal(requests.length, 0);
    client.send({ kind: 'prompt', text: 'Reply with the fixture text.' });
    const events = [];
    for (;;) {
      const event = await client.read();
      assert.notEqual(event.kind, 'failed');
      assert.notEqual(event.kind, 'error');
      events.push(event);
      if (event.kind === 'complete') break;
    }
    assert.equal(events[0].kind, 'started');
    const text = events
      .filter(event => event.kind === 'text')
      .map(event => event.text)
      .join('');
    assert.equal(text, '桌面');
    assert.deepEqual(events.at(-1).usage, { input: 17, output: 2 });
    assert.ok(!JSON.stringify(events).includes(credential));
    assert.equal(requests.length, 1);
    assert.equal(requests[0].stream, true);
    assert.deepEqual(authHeaders, [
      { authorization: usesKey ? undefined : `Bearer ${credential}`, 'x-api-key': usesKey ? credential : undefined }
    ]);
  });
}

test('编辑器延迟只在网关向已授权宿主页发送非空变更时取时间戳', async t => {
  const identity = { origin: 'github.com/example/fixture', branch: 'main', baseCommit: '0'.repeat(40) };
  const row = { path: 'edit.txt', oid: '1'.repeat(40), version: 'v1', size: 18 };
  let rows = [row];
  const gateway = await startLoopback(origin, {
    readRepository: () => identity,
    capture: { snapshot: () => ({ identity, rows }) }
  });
  t.after(() => gateway.close());
  const sent = [];
  const observer = channel('aiao.desktop.gateway.overlay-host-change-sent');
  const record = event => sent.push(event);
  observer.subscribe(record);
  t.after(() => observer.unsubscribe(record));

  const desktop = await open(t, gateway);
  desktop.send({ kind: 'auth', token: await pair(gateway) });
  assert.equal((await desktop.read()).kind, 'ready');
  desktop.send({ kind: 'overlay_pull', repository: identity });
  assert.equal((await desktop.read()).kind, 'overlay_changes');
  assert.deepEqual(sent, []);
  desktop.send({ kind: 'host_ticket', origin: 'https://vscode.aiao.io' });
  const ticket = await desktop.read();
  assert.equal(ticket.kind, 'host_ticket');

  const host = await open(t, gateway, gateway.url);
  host.send({ kind: 'auth_host', token: ticket.token });
  assert.equal((await host.read()).overlayHost, true);
  host.send({ kind: 'overlay_pull', repository: identity });
  const snapshot = await host.read();
  assert.equal(snapshot.full, true);
  assert.deepEqual(sent, []);
  host.send({ kind: 'overlay_ack', cursor: snapshot.cursor });
  assert.deepEqual(await host.read(), { kind: 'overlay_ack', accepted: true });

  const changed = { ...row, oid: '2'.repeat(40), version: 'v2' };
  rows = [changed];
  const started = Date.now();
  host.send({ kind: 'overlay_pull', repository: identity, cursor: snapshot.cursor });
  const changes = await host.read();
  assert.equal(changes.kind, 'overlay_changes');
  assert.equal(changes.full, false);
  assert.deepEqual(changes.rows, [changed]);
  assert.equal(sent.length, 1);
  assert.deepEqual(sent[0].rows, [changed]);
  assert.ok(sent[0].at >= started && sent[0].at <= Date.now());

  host.send({ kind: 'overlay_ack', cursor: changes.cursor });
  assert.deepEqual(await host.read(), { kind: 'overlay_ack', accepted: true });
  host.send({ kind: 'overlay_pull', repository: identity, cursor: changes.cursor });
  assert.deepEqual((await host.read()).rows, []);
  assert.equal(sent.length, 1);

  desktop.send({ kind: 'host_ticket', origin: 'https://vscode.aiao.io' });
  const unused = await desktop.read();
  const hostClosed = once(host.socket, 'close', { signal: AbortSignal.timeout(2000) });
  desktop.send({ kind: 'coding_detach' });
  assert.equal((await hostClosed)[0], 1008);

  const staleHost = await open(t, gateway, gateway.url);
  const staleHostClosed = once(staleHost.socket, 'close', { signal: AbortSignal.timeout(2000) });
  staleHost.send({ kind: 'auth_host', token: unused.token });
  assert.equal((await staleHostClosed)[0], 1008);

  desktop.send({ kind: 'host_ticket', origin: 'https://vscode.aiao.io' });
  const fresh = await desktop.read();
  const nextHost = await open(t, gateway, gateway.url);
  nextHost.send({ kind: 'auth_host', token: fresh.token });
  assert.equal((await nextHost.read()).overlayHost, true);
  const nextHostClosed = once(nextHost.socket, 'close', { signal: AbortSignal.timeout(2000) });
  desktop.socket.close();
  assert.equal((await nextHostClosed)[0], 1008);
});

test('unapproved origins, URL credentials and unauthenticated commands never reach the engine', async t => {
  const { gateway, requests } = await modelGateway(t, origin, textReply);
  await assert.rejects(open(t, gateway, 'null'), /403/u);
  await assert.rejects(open(t, gateway, origin, '/chat?token=invalid'), /403/u);
  for (const frame of [
    { kind: 'prompt', text: 'no' },
    { kind: 'auth', token: 'invalid' }
  ]) {
    const client = await open(t, gateway);
    const closed = once(client.socket, 'close');
    client.send(frame);
    assert.equal((await closed)[0], 1008);
  }
  assert.equal(requests.length, 0);
});

test('会话到期自动关闭已配对的 WebSocket，旧令牌不能重连或读取会话', async t => {
  const start = Date.now();
  let now = start;
  t.mock.method(Date, 'now', () => now);
  const { gateway, requests } = await modelGateway(t, origin, textReply);
  const token = await pair(gateway);
  now = start + 3_600_000 - 100;
  const client = await open(t, gateway);
  const expired = once(client.socket, 'close', { signal: AbortSignal.timeout(5000) });
  client.send({ kind: 'auth', token });
  assert.deepEqual(await client.read(), {
    kind: 'ready',
    sessionRename: true,
    sessionSearch: true,
    sessionHistoryTail: true,
    settings: { models: [], efforts: CODING_EFFORT_LEVELS, model: null, effort: null, modelCatalog: 'idle' }
  });
  now += 100;
  assert.equal((await expired)[0], 1008);
  const stale = await open(t, gateway);
  const rejected = once(stale.socket, 'close');
  stale.send({ kind: 'auth', token });
  assert.equal((await rejected)[0], 1008);
  const probe = await fetch(gateway.url + '/session', { headers: { origin, Authorization: `Bearer ${token}` } });
  assert.equal(probe.status, 401);
  assert.equal(requests.length, 0);
});

test('paired client exchanges a question and receives one ordered SDK result over the socket', async t => {
  const { gateway, requests } = await modelGateway(t, origin, (body, res) => {
    if (body.messages.some(m => Array.isArray(m.content) && m.content.some(c => c.type === 'tool_result')))
      return textReply(body, res);
    questionReply(body, res);
  });
  const client = await accept(t, gateway);
  client.send({ kind: 'prompt', text: 'Ask about the theme.' });
  const started = await client.read();
  assert.equal(started.kind, 'started');
  let text = '';
  let answered = false;
  for (;;) {
    const event = await client.read();
    assert.equal(event.turnId, started.turnId);
    if (event.kind === 'question') {
      assert.equal(event.questions[0].question, 'Which theme?');
      client.send({
        kind: 'answer',
        turnId: event.turnId,
        questionId: event.questionId,
        answers: { 'Which theme?': 'Dark' }
      });
      answered = true;
    }
    if (event.kind === 'text') text += event.text;
    if (event.kind === 'complete') break;
    assert.notEqual(event.kind, 'failed');
  }
  assert.equal(answered, true);
  assert.equal(text, '桌面');
  assert.match(JSON.stringify(requests.at(-1).messages), /Dark/u);
});

test('revoking a paired client cuts off an active SDK stream at the model endpoint', async t => {
  const closedAtModel = Promise.withResolvers();
  const { gateway } = await modelGateway(t, origin, (body, res) => {
    res.on('close', () => closedAtModel.resolve());
    textReply(body, res, false);
  });
  const client = await accept(t, gateway);
  client.send({ kind: 'prompt', text: 'Keep streaming' });
  assert.equal((await client.read()).kind, 'started');
  assert.equal((await client.read()).kind, 'environment');
  assert.equal((await client.read()).kind, 'text');
  const closed = once(client.socket, 'close', { signal: AbortSignal.timeout(3000) });
  gateway.revoke();
  assert.equal((await closed)[0], 1008);
  await closedAtModel.promise;
  const next = await accept(t, gateway);
  next.send({ kind: 'sessions' });
  const {
    rows: [session]
  } = await next.read();
  next.send({ kind: 'messages', id: session.id });
  const { rows } = await next.read();
  assert.equal(rows.at(-1).interrupted, true);
  assert.equal(rows.at(-1).outcome, undefined);
});

test('control frames are scoped to the active turn and prompt; bad frames never grant permissions', async t => {
  const { gateway, requests } = await modelGateway(t, origin, (body, res) => {
    if (body.messages.some(m => Array.isArray(m.content) && m.content.some(c => c.type === 'tool_result')))
      return textReply(body, res);
    questionReply(body, res);
  });
  const client = await accept(t, gateway);
  async function reject(frame, reason) {
    client.send(frame);
    assert.deepEqual(await client.read(), { kind: 'error', reason });
  }
  await reject({ kind: 'prompt', text: ' ' }, 'invalid_prompt');
  await reject({ kind: 'cancel', turnId: 'old' }, 'unknown_turn');
  client.send({ kind: 'prompt', text: 'Ask about my theme' });
  const { turnId } = await client.read();
  let q;
  do {
    q = await client.read();
  } while (q.kind !== 'question');
  await reject({ kind: 'prompt', text: 'duplicate' }, 'turn_active');
  await reject({ kind: 'answer', turnId, questionId: 'old', answers: null }, 'unknown_question');
  await reject({ kind: 'answer', turnId, questionId: q.questionId, answers: 'invalid' }, 'invalid_answers');
  client.send({ kind: 'answer', turnId, questionId: q.questionId, answers: null });
  let final;
  do {
    final = await client.read();
  } while (final.kind !== 'complete');
  const result = requests
    .at(-1)
    .messages.flatMap(m => m.content)
    .find(b => b.type === 'tool_result');
  assert.equal(result.is_error, true);
  const closed = once(client.socket, 'close');
  client.socket.send('not json');
  assert.equal((await closed)[0], 1008);
});

test('写者席位被占用时第二连接收到 writer_busy 并以 1013 关闭', async t => {
  const { gateway } = await modelGateway(t, origin, textReply);
  const token = await pair(gateway);
  const first = await open(t, gateway);
  first.send({ kind: 'auth', token });
  assert.deepEqual(await first.read(), {
    kind: 'ready',
    sessionRename: true,
    sessionSearch: true,
    sessionHistoryTail: true,
    settings: { models: [], efforts: CODING_EFFORT_LEVELS, model: null, effort: null, modelCatalog: 'idle' }
  });
  const second = await open(t, gateway);
  const closed = once(second.socket, 'close', { signal: AbortSignal.timeout(5000) });
  second.send({ kind: 'auth', token });
  assert.deepEqual(await second.read(), { kind: 'error', reason: 'writer_busy' });
  assert.equal((await closed)[0], 1013);
});

test('客户端停顿导致出站缓冲超限时以 1013 关闭，会话凭据仍可重新使用', async t => {
  const cutAtModel = Promise.withResolvers();
  const { gateway } = await modelGateway(t, origin, (body, res) => {
    res.on('close', () => cutAtModel.resolve());
    const send = startReply(body, res);
    send({ type: 'content_block_start', index: 0, content_block: { type: 'text', text: '' } });
    /* 洪流须超过 Linux 内核套接字缓冲的吸收上限（接收+发送两侧各自自动调大至数 MiB），
       否则停读客户端的内核窗口不关闭，网关侧 bufferedAmount 永远不涨、超限判定不触发。 */
    for (let i = 0; i < 32768; i++) {
      send({ type: 'content_block_delta', index: 0, delta: { type: 'text_delta', text: 'x'.repeat(1024) } });
    }
    send({ type: 'content_block_stop', index: 0 });
    send({
      type: 'message_delta',
      delta: { stop_reason: 'end_turn', stop_sequence: null },
      usage: { output_tokens: 2 }
    });
    send({ type: 'message_stop' });
    res.end();
  });
  const client = await accept(t, gateway);
  client.socket.pause();
  client.send({ kind: 'prompt', text: 'Flood me.' });
  /* 客户端停读，出站洪流在网关侧累积超限并中止 SDK；模型连接被网关关闭即是停止信号。 */
  await cutAtModel.promise;
  const closed = once(client.socket, 'close', { signal: AbortSignal.timeout(15_000) });
  client.socket.resume();
  const [code] = await closed;
  assert.equal(code, 1013);
});
