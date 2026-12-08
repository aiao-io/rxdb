import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { on, once } from 'node:events';
import { test } from 'node:test';
import WebSocket from 'ws';
import { beginDelivery } from './delivery-journal.mjs';
import { operatorWorkspace } from './operator-workspace.mjs';
import { forkGateway } from './test-support/fork-gateway.mjs';
import { modelFixture, startReply, textReply, thinkingSummary, toolReply } from './test-support/model-fixture.mjs';

import { fileTool } from './workspace-file.mjs';

const origin = 'http://127.0.0.1:4411';

async function start(t, fixture) {
  const { url, code, kill } = await forkGateway(t, origin, fixture);
  const response = await fetch(url + '/pair', { method: 'POST', headers: { origin, Authorization: `Bearer ${code}` } });
  const { token } = await response.json();
  const socket = new WebSocket(url.replace(/^http/u, 'ws') + '/chat', { origin });
  t.after(() => socket.terminate());
  await once(socket, 'open');
  const frames = on(socket, 'message', { signal: AbortSignal.timeout(20000) });
  t.after(() => frames.return());
  const send = frame => socket.send(JSON.stringify(frame));
  const until = async kind => {
    for (;;) {
      const frame = await frames.next();
      if (frame.done) assert.fail(`Missing ${kind}`);
      const event = JSON.parse(frame.value[0].toString());
      assert.ok(!['error', 'failed', 'history_error'].includes(event.kind), JSON.stringify(event));
      if (event.kind === kind) return event;
    }
  };
  send({ kind: 'auth', token });
  await until('ready');
  return { url, token, send, until, kill };
}

test('网关被终止后新进程重新配对、回放并续聊已完成的会话', { timeout: 45000 }, async t => {
  const fixture = await modelFixture(t, textReply);
  const first = await start(t, fixture);
  first.send({ kind: 'prompt', text: 'Remember the silver notebook.' });
  const { sessionId } = await first.until('complete');
  first.send({ kind: 'session_rename', id: sessionId, requestId: 'rename-1', title: ' Notebook session ' });
  assert.deepEqual(await first.until('session_renamed'), {
    kind: 'session_renamed',
    id: sessionId,
    requestId: 'rename-1',
    title: 'Notebook session'
  });
  first.send({
    kind: 'session_rename',
    id: '00000000-0000-0000-0000-000000000000',
    requestId: 'rename-2',
    title: 'Other session'
  });
  assert.equal((await first.until('session_renamed')).error, 'unavailable');
  await first.kill();
  const workspace = await operatorWorkspace(origin, fixture.cwd);
  try {
    for (let index = 0; index < 21; index++) {
      beginDelivery(workspace.directory, { id: randomUUID(), sessionId: randomUUID() }, `Later task ${index}`).close();
    }
  } finally {
    await workspace.close();
  }
  const second = await start(t, fixture);
  const stale = await fetch(second.url + '/session', { headers: { origin, Authorization: `Bearer ${first.token}` } });
  assert.equal(stale.status, 401);
  second.send({ kind: 'sessions' });
  const recent = (await second.until('sessions')).rows;
  assert.equal(recent.length, 20);
  assert.ok(recent.every(row => row.id !== sessionId));
  assert.ok(recent.every(row => Number.isSafeInteger(row.updatedAt) && row.updatedAt > 0));
  assert.deepEqual(
    recent.map(row => row.updatedAt),
    recent.map(row => row.updatedAt).sort((a, b) => b - a)
  );
  second.send({ kind: 'session_search', requestId: 'search-1', query: ' NOTEBOOK ', offset: 0 });
  const found = await second.until('session_search_results');
  const [{ updatedAt }] = found.rows;
  assert.ok(Number.isSafeInteger(updatedAt) && updatedAt > 0);
  assert.deepEqual(found, {
    kind: 'session_search_results',
    requestId: 'search-1',
    rows: [{ id: sessionId, title: 'Notebook session', updatedAt }],
    more: false
  });
  second.send({ kind: 'session_search', requestId: 'search-2', query: 'later task', offset: 0 });
  const firstPage = await second.until('session_search_results');
  assert.equal(firstPage.rows.length, 20);
  assert.equal(firstPage.more, true);
  second.send({ kind: 'session_search', requestId: 'search-3', query: 'later task', offset: 20 });
  const lastPage = await second.until('session_search_results');
  assert.equal(lastPage.rows.length, 1);
  assert.equal(lastPage.more, false);
  assert.ok(firstPage.rows.every(row => row.id !== lastPage.rows[0].id));
  second.send({ kind: 'messages', id: sessionId });
  const { rows } = await second.until('messages');
  assert.deepEqual(
    rows.map(row => row.text),
    ['Remember the silver notebook.', '桌面']
  );
  assert.equal(rows.at(-1).outcome, 'complete');
  assert.deepEqual(rows.at(-1).usage, { input: 17, output: 2 });
  second.send({ kind: 'prompt', resume: sessionId, text: 'What did I ask you to remember?' });
  assert.equal((await second.until('complete')).sessionId, sessionId);
  const context = JSON.stringify(fixture.requests.at(-1).messages);
  assert.match(context, /Remember the silver notebook/u);
  assert.match(context, /What did I ask you to remember/u);
});

test('流式回复中网关退出后可按原文回放已送达的文本', { timeout: 45000 }, async t => {
  let interrupt = false;
  const fixture = await modelFixture(t, (body, res) => textReply(body, res, !interrupt));
  const first = await start(t, fixture);
  first.send({ kind: 'prompt', text: 'Start a notebook.' });
  const { sessionId } = await first.until('complete');
  interrupt = true;
  first.send({ kind: 'prompt', resume: sessionId, text: 'Write the next entry.' });
  const one = await first.until('text');
  const two = await first.until('text');
  await first.kill();
  const second = await start(t, fixture);
  second.send({ kind: 'sessions' });
  await second.until('sessions');
  second.send({ kind: 'messages', id: sessionId });
  const { rows } = await second.until('messages');
  assert.deepEqual(
    rows.map(row => row.text),
    ['Start a notebook.', '桌面', 'Write the next entry.', one.text + two.text]
  );
  assert.equal(rows.at(-1).interrupted, true);
});

test('思考摘要未结束时杀掉网关，重新配对仍能完整回放此前已送达的部分', { timeout: 45000 }, async t => {
  const fixture = await modelFixture(t, (body, res) => {
    const send = startReply(body, res);
    thinkingSummary(send);
    send({ type: 'content_block_start', index: 2, content_block: { type: 'thinking', thinking: '', signature: '' } });
    for (const thinking of ['Still ', 'comparing.'])
      send({ type: 'content_block_delta', index: 2, delta: { type: 'thinking_delta', thinking } });
  });
  const first = await start(t, fixture);
  first.send({ kind: 'prompt', text: 'Compare the options.' });
  const delivered = [];
  while (delivered.join('') !== 'Comparing the options.Still comparing.') {
    const event = await first.until('thinking');
    if (event.start) delivered.push(event.text);
    else delivered[delivered.length - 1] += event.text;
  }
  assert.deepEqual(delivered, ['Comparing the options.', 'Still comparing.']);
  await first.kill();
  const second = await start(t, fixture);
  second.send({ kind: 'sessions' });
  const {
    rows: [session]
  } = await second.until('sessions');
  second.send({ kind: 'messages', id: session.id });
  const { rows } = await second.until('messages');
  assert.deepEqual(
    rows.flatMap(row => row.thinking ?? []),
    delivered
  );
  assert.equal(rows.at(-1).interrupted, true);
  assert.equal(rows.at(-1).text, '');
});

test('文件确认中途网关退出，重新配对后只回放中断的工具卡', { timeout: 45000 }, async t => {
  const fixture = await modelFixture(t, (body, res) =>
    toolReply(body, res, fileTool, { name: 'pending.txt', content: 'draft' })
  );
  const first = await start(t, fixture);
  first.send({ kind: 'prompt', text: 'Create pending.txt' });
  const call = await first.until('tool_use');
  const question = await first.until('question');
  assert.equal(question.file.name, 'pending.txt');
  await first.kill();
  const second = await start(t, fixture);
  second.send({ kind: 'sessions' });
  const {
    rows: [session]
  } = await second.until('sessions');
  second.send({ kind: 'messages', id: session.id });
  const { rows } = await second.until('messages');
  assert.deepEqual(
    rows.flatMap(row => row.tools ?? []),
    [{ id: call.id, name: fileTool, input: 'pending.txt', status: 'toolInterrupted' }]
  );
  assert.equal(rows.at(-1).interrupted, true);
});
