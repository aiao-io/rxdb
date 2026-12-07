import { describe, expect, it, vi } from 'vitest';
import { CodingSession } from './coding-session';

class Socket extends EventTarget {
  static readonly OPEN = 1;
  static latest: Socket;
  readonly readyState = 1;
  readonly send = vi.fn();
  readonly close = vi.fn();
  constructor(readonly url: string) {
    super();
    Socket.latest = this;
  }
  frame(value: unknown) {
    this.dispatchEvent(new MessageEvent('message', { data: JSON.stringify(value) }));
  }
}
const tokenReply = () => new Response(JSON.stringify({ token: 'synthetic-value' }));

describe('本机编码窗口', () => {
  it('不接受主机、URL、零端口或越界端口，也不发送配对码', async () => {
    const fetcher = vi.fn();
    vi.stubGlobal('fetch', fetcher);
    const session = new CodingSession();
    for (const port of ['http://example.com', 'localhost:9000', '0', '65536', '']) {
      await session.connect(port, 'code');
      expect(session.status()).toBe('badPort');
    }
    expect(fetcher).not.toHaveBeenCalled();
  });
  it('断开后迟到的配对响应不会重建连接', async () => {
    let finish: (res: Response) => void = () => {
      throw new Error('fetch not started');
    };
    vi.stubGlobal(
      'fetch',
      () =>
        new Promise<Response>(resolve => {
          finish = resolve;
        })
    );
    const ws = vi.fn();
    vi.stubGlobal('WebSocket', ws);
    const session = new CodingSession();
    const pending = session.connect('1234', 'code');
    session.disconnect();
    finish(tokenReply());
    await pending;
    expect(ws).not.toHaveBeenCalled();
    expect(session.ready()).toBe(false);
  });
  it('待配对不可发消息；只接收当前回合，最终快照不重复追加', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(tokenReply()));
    vi.stubGlobal('WebSocket', Socket);
    const session = new CodingSession();
    await session.connect('1234', 'code');
    const ws = Socket.latest;
    expect(ws.url).toBe('ws://127.0.0.1:1234/chat');
    session.submit('before pairing');
    expect(ws.send).not.toHaveBeenCalled();
    ws.dispatchEvent(new Event('open'));
    expect(ws.send).toHaveBeenCalledWith(JSON.stringify({ kind: 'auth', token: 'synthetic-value' }));
    ws.frame({ kind: 'ready' });
    session.submit('hello');
    session.submit('duplicate');
    ws.frame({ kind: 'started', turnId: 'one' });
    ws.frame({ kind: 'text', turnId: 'two', text: 'wrong' });
    ws.frame({ kind: 'text', turnId: 'one', text: 'a' });
    ws.frame({ kind: 'complete', turnId: 'one', text: 'ab', usage: { input: 1, output: 2 } });
    expect(session.replies()).toEqual([
      { prompt: 'hello', text: 'ab', result: 'complete', usage: { input: 1, output: 2 } }
    ]);
    session.disconnect();
  });
});

it('清除旧提问，拒绝和取消都发往当前回合，断线保留已收到的文本', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(tokenReply()));
  vi.stubGlobal('WebSocket', Socket);
  const session = new CodingSession();
  await session.connect('1234', 'code');
  const ws = Socket.latest;
  ws.frame({ kind: 'ready' });
  session.submit('ask');
  ws.frame({ kind: 'started', turnId: 'one' });
  ws.frame({ kind: 'tool_use', turnId: 'one', name: 'AskUserQuestion' });
  ws.frame({
    kind: 'question',
    turnId: 'one',
    questionId: 'q',
    questions: [{ question: 'Theme?', multiSelect: false, options: [{ label: 'Dark', description: 'dark' }] }]
  });
  expect(session.pending()?.questions[0]?.question).toBe('Theme?');
  session.answer(null);
  expect(ws.send).toHaveBeenLastCalledWith(
    JSON.stringify({ kind: 'answer', turnId: 'one', questionId: 'q', answers: null })
  );
  session.cancel();
  expect(ws.send).toHaveBeenLastCalledWith(JSON.stringify({ kind: 'cancel', turnId: 'one' }));
  ws.frame({ kind: 'cancelled', turnId: 'one' });
  expect(session.status()).toBe('cancelled');
  session.submit('again');
  ws.frame({ kind: 'started', turnId: 'two' });
  ws.frame({ kind: 'text', turnId: 'two', text: 'partial' });
  ws.dispatchEvent(new Event('close'));
  expect(session.replies().at(-1)).toEqual({ prompt: 'again', text: 'partial', result: 'disconnected' });
});
it('只关闭网关已结束的那张提问卡，过期后不能再提交', async () => {
  const { session, socket } = await pairedSession();
  session.submit('ask');
  socket.frame({ kind: 'started', turnId: 'turn' });
  socket.frame({ kind: 'question', turnId: 'turn', questionId: 'current', questions: [] });
  socket.frame({ kind: 'question_closed', turnId: 'turn', questionId: 'previous' });
  expect(session.pending()?.id).toBe('current');
  socket.frame({ kind: 'question_closed', turnId: 'turn', questionId: 'current' });
  expect(session.pending()).toBeNull();
  const sent = socket.send.mock.calls.length;
  session.answer(null);
  expect(socket.send).toHaveBeenCalledTimes(sent);
  expect(session.busy()).toBe(true);
});
it('网络不可用、配对拒绝和无效响应分别显示失败，不留下可发送的连接', async () => {
  const session = new CodingSession();
  const fetcher = vi
    .fn()
    .mockRejectedValueOnce(new Error('offline'))
    .mockResolvedValueOnce(new Response(null, { status: 401 }))
    .mockResolvedValueOnce(new Response('{}'));
  vi.stubGlobal('fetch', fetcher);
  vi.stubGlobal('WebSocket', Socket);
  for (const status of ['unreachable', 'rejected', 'rejected']) {
    await session.connect('1234', 'code');
    expect(session.status()).toBe(status);
    expect(session.ready()).toBe(false);
  }
});
it('非法消息不能成为成功或可回答的问题', async () => {
  vi.stubGlobal('fetch', vi.fn().mockImplementation(tokenReply));
  vi.stubGlobal('WebSocket', Socket);
  const session = new CodingSession();
  await session.connect('1234', 'code');
  const ws = Socket.latest;
  ws.frame({ kind: 'ready' });
  session.submit('ask');
  ws.frame({ kind: 'started', turnId: 'one' });
  ws.frame({ kind: 'question', turnId: 'one', questions: [{}] });
  /* 形状异常的提问不拆除连接：回合继续，等待终帧。 */
  expect(session.status()).toBe('running');
  expect(session.pending()).toBeNull();
  expect(session.busy()).toBe(true);
  ws.frame({ kind: 'complete', turnId: 'one', text: 'fake', usage: {} });
  /* 成功帧形状异常属于协议损坏，整条连接拆除。 */
  expect(session.status()).toBe('failed');
  expect(session.busy()).toBe(false);
});

it('未知错误帧把当前回合标失败，但保留连接与配对', async () => {
  vi.stubGlobal('fetch', vi.fn().mockImplementation(tokenReply));
  vi.stubGlobal('WebSocket', Socket);
  const session = new CodingSession();
  await session.connect('1234', 'code');
  const ws = Socket.latest;
  ws.frame({ kind: 'ready' });
  session.submit('ask');
  ws.frame({ kind: 'started', turnId: 'two' });
  ws.frame({ kind: 'error', turnId: 'two' });
  expect(session.status()).toBe('failed');
  expect(session.busy()).toBe(false);
  expect(session.pending()).toBeNull();
  expect(session.ready()).toBe(true);
});

it('取消/完成竞态的过期错误帧不会拆掉连接', async () => {
  vi.stubGlobal('fetch', vi.fn().mockImplementation(tokenReply));
  vi.stubGlobal('WebSocket', Socket);
  const session = new CodingSession();
  await session.connect('1234', 'code');
  const ws = Socket.latest;
  ws.frame({ kind: 'ready' });
  session.submit('ask');
  ws.frame({ kind: 'started', turnId: 'one' });
  ws.frame({ kind: 'complete', turnId: 'one', text: 'done', usage: { input: 1, output: 1 }, sessionId: 's1' });
  ws.frame({ kind: 'error', reason: 'unknown_turn' });
  expect(session.status()).toBe('connected');
  expect(session.ready()).toBe(true);
  expect(session.replies().at(-1)?.result).toBe('complete');
});

it('失败终帧保留会话句柄与供应商错误详情', async () => {
  vi.stubGlobal('fetch', vi.fn().mockImplementation(tokenReply));
  vi.stubGlobal('WebSocket', Socket);
  const session = new CodingSession();
  await session.connect('1234', 'code');
  const ws = Socket.latest;
  ws.frame({ kind: 'ready' });
  session.submit('ask');
  ws.frame({ kind: 'started', turnId: 'one', sessionId: 's1' });
  ws.frame({ kind: 'failed', turnId: 'one', reason: 'model_error', usage: { input: 5, output: 0 }, sessionId: 's1', detail: 'provider says no' });
  expect(session.status()).toBe('failed');
  expect(session.replies().at(-1)?.sessionId).toBe('s1');
  expect(session.replies().at(-1)?.detail).toBe('provider says no');
});

it('关联每条工具调用的结果；未知和重复的结果不能覆盖已完成的调用', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(tokenReply()));
  vi.stubGlobal('WebSocket', Socket);
  const session = new CodingSession();
  await session.connect('1234', 'code');
  const socket = Socket.latest;
  socket.frame({ kind: 'ready' });
  session.submit('ask');
  const emit = (data: object) => socket.frame({ ...data, turnId: 'turn' });
  emit({ kind: 'started' });
  emit({ kind: 'tool_use', id: 'a', name: 'AskUserQuestion' });
  emit({ kind: 'tool_result', id: 'unknown', failed: true });
  emit({ kind: 'tool_use', id: 'b', name: 'AskUserQuestion', input: 'Theme?' });
  emit({ kind: 'tool_result', id: 'b', failed: false, summary: 'Dark' });
  emit({ kind: 'tool_result', id: 'b', failed: true, summary: 'stale' });
  emit({ kind: 'cancelled' });
  expect(session.replies()[0].tools).toEqual([
    { id: 'a', name: 'AskUserQuestion', status: 'toolInterrupted' },
    { id: 'b', name: 'AskUserQuestion', status: 'toolDone', input: 'Theme?', summary: 'Dark' }
  ]);
});

it('同一回合的思考分块追加，重复使用块序号或旧回合事件不会混入正文', async () => {
  const { session, socket } = await pairedSession();
  session.submit('compare');
  socket.frame({ kind: 'started', turnId: 'one' });
  const emit = (text: string, start: boolean, turnId = 'one') =>
    socket.frame({ kind: 'thinking', turnId, text, start });
  emit('orphan', false);
  emit('First', true);
  emit(' summary', false);
  emit('stale', true, 'old');
  emit('Second', true);
  socket.frame({ kind: 'text', turnId: 'one', text: 'Answer' });
  socket.frame({ kind: 'cancelled', turnId: 'one' });
  expect(session.replies()[0]).toMatchObject({
    text: 'Answer',
    thinking: ['First summary', 'Second'],
    result: 'cancelled'
  });
});

async function pairedSession() {
  vi.stubGlobal('fetch', vi.fn().mockImplementation(tokenReply));
  vi.stubGlobal('WebSocket', Socket);
  const session = new CodingSession();
  await session.connect('1234', 'code');
  const socket = Socket.latest;
  socket.frame({ kind: 'ready' });
  return { session, socket };
}

it('回环端口相同时保留本页对话，切换网关时清空旧对话', async () => {
  const { session, socket } = await pairedSession();
  session.submit('First gateway only');
  socket.frame({ kind: 'started', turnId: 'one' });
  socket.frame({ kind: 'complete', turnId: 'one', text: 'First reply', usage: { input: 1, output: 2 } });
  await session.connect('1234', 'new code');
  Socket.latest.frame({ kind: 'ready' });
  expect(session.replies().map(reply => reply.text)).toEqual(['First reply']);
  await session.connect('2345', 'another code');
  expect(session.replies()).toEqual([]);
  expect(session.targetId()).toBeNull();
  session.disconnect();
});

it('列表和回放各自分页，读取途中重复点击只发送一次，换会话清空旧回放', async () => {
  const { session, socket } = await pairedSession();
  const sessions = Array.from({ length: 20 }, (_, i) => ({ id: `id-${i}`, title: `Title ${i}` }));
  session.listSessions();
  session.listSessions();
  expect(socket.send).toHaveBeenCalledTimes(1);
  socket.frame({ kind: 'sessions', offset: 0, rows: sessions });
  expect(session.moreSessions()).toBe(true);
  session.listSessions(20);
  expect(socket.send).toHaveBeenLastCalledWith(JSON.stringify({ kind: 'sessions', offset: 20 }));
  const last = { id: 'last', title: 'Last' };
  socket.frame({ kind: 'sessions', offset: 20, rows: [last] });
  expect(session.sessions()).toEqual([...sessions, last]);
  expect(session.moreSessions()).toBe(false);
  const messages = sessions.map(row => ({ role: 'user', text: row.title, interrupted: false }));
  session.readSession('id-0');
  socket.frame({ kind: 'messages', id: 'id-0', offset: 0, rows: messages });
  expect(session.moreMessages()).toBe(true);
  session.readSession('id-0', 20);
  const answer = { role: 'assistant', text: 'Finished', interrupted: false };
  socket.frame({ kind: 'messages', id: 'id-0', offset: 20, rows: [answer] });
  expect(session.playback()).toEqual([...messages, answer]);
  expect(session.moreMessages()).toBe(false);
  session.readSession('last');
  expect(session.playback()).toEqual([]);
  session.disconnect();
});

it('读取失败后可重试，断线清理列表、回放和续聊选择', async () => {
  const { session, socket } = await pairedSession();
  session.listSessions();
  socket.frame({ kind: 'history_error' });
  expect(session.historyError()).toBe(true);
  expect(session.loadingHistory()).toBe(false);
  session.listSessions();
  expect(session.historyError()).toBe(false);
  socket.frame({ kind: 'sessions', offset: 0, rows: [{ id: 'saved', title: 'Earlier' }] });
  session.readSession('saved');
  socket.frame({ kind: 'messages', id: 'saved', rows: [{ role: 'user', text: 'Earlier', interrupted: false }] });
  session.continuation.set('saved');
  session.disconnect();
  expect(session.sessions()).toBeNull();
  expect(session.playback()).toEqual([]);
  expect(session.selected()).toBeNull();
  expect(session.continuation()).toBeNull();
  socket.frame({ kind: 'sessions', offset: 0, rows: [{ id: 'late', title: 'Late' }] });
  expect(session.sessions()).toBeNull();
});

it('配对时显示该网关的历史留存设置，断开后清除', async () => {
  const { session, socket } = await pairedSession();
  expect(session.historyRetained()).toBe(false);
  socket.frame({ kind: 'ready', historyRetained: true });
  expect(session.historyRetained()).toBe(true);
  session.disconnect();
  expect(session.historyRetained()).toBe(false);
});

it('历史工具状态只读，过期的允许按钮不随回放恢复', async () => {
  const { session, socket } = await pairedSession();
  session.readSession('saved');
  const call = { id: 'call', name: 'create_file', input: 'draft.txt', status: 'toolInterrupted' };
  socket.frame({
    kind: 'messages',
    id: 'saved',
    rows: [{ role: 'assistant', text: '', interrupted: true, tools: [call] }]
  });
  expect(session.playback()[0]?.tools).toEqual([call]);
  expect(session.pending()).toBeNull();
  session.disconnect();
});

it('登记目标只向确认的来源配对，握手后显示目标和会话身份', async () => {
  const fetcher = vi.fn().mockResolvedValue(tokenReply());
  vi.stubGlobal('fetch', fetcher);
  vi.stubGlobal('WebSocket', Socket);
  const session = new CodingSession();
  const target = {
    id: 'target-a',
    address: 'https://build.example.invalid',
    name: 'Build',
    system: 'Linux',
    capabilities: ['coding'] as const
  };
  const registry = { entries: () => [target] };
  await session.connectTarget(registry, 'missing', 'unused');
  expect(fetcher).not.toHaveBeenCalled();
  await session.connectTarget(registry, target.id, 'operator-code');
  expect(fetcher.mock.calls[0]?.[0]).toBe('https://build.example.invalid/pair');
  const socket = Socket.latest;
  expect(socket.url).toBe('wss://build.example.invalid/chat');
  expect(session.connectionId()).toBeNull();
  socket.frame({ kind: 'ready' });
  expect(session.targetId()).toBe(target.id);
  expect(session.connectionId()).toBeTruthy();
  session.disconnect();
  expect(session.connectionId()).toBeNull();
});

it('同一登记目标意外断开后，重新认证自动定位原会话并取回历史', async () => {
  vi.stubGlobal('fetch', vi.fn().mockImplementation(tokenReply));
  vi.stubGlobal('WebSocket', Socket);
  const session = new CodingSession();
  const target = {
    id: 'id',
    address: 'https://test.invalid',
    system: 'Linux',
    name: 'Build',
    capabilities: ['coding'] as const
  };
  const registry = { entries: () => [target] };
  await session.connectTarget(registry, target.id, 'one');
  Socket.latest.frame({ kind: 'ready' });
  session.submit('Remember this');
  Socket.latest.frame({ kind: 'started', turnId: 'turn', sessionId: 'original' });
  Socket.latest.dispatchEvent(new Event('close'));
  await session.connectTarget(registry, target.id, 'two');
  const socket = Socket.latest;
  socket.frame({ kind: 'ready' });
  expect(socket.send).toHaveBeenLastCalledWith(JSON.stringify({ kind: 'sessions', offset: 0 }));
  socket.frame({ kind: 'sessions', offset: 0, rows: [{ id: 'original', title: 'Remember this' }] });
  expect(socket.send).toHaveBeenLastCalledWith(JSON.stringify({ kind: 'messages', id: 'original', offset: 0 }));
  socket.frame({ kind: 'messages', id: 'original', rows: [{ role: 'assistant', text: 'Partial', interrupted: true }] });
  expect(session.playback().at(-1)?.text).toBe('Partial');
  expect(session.pending()).toBeNull();
  session.disconnect();
});

it('只确认当前仓库的回显，并把已接收的未推送提交登记为基线', async () => {
  const { session } = await pairedSession();
  const target = {
    id: 'overlay',
    address: 'https://test.invalid',
    system: 'Linux',
    name: 'Build',
    capabilities: ['coding', 'overlay'] as const
  };
  await session.connectTarget({ entries: () => [target] }, target.id, 'code');
  const socket = Socket.latest;
  socket.frame({ kind: 'ready', repositoryInspection: true, overlaySync: true });
  session.inspectRepository();
  const identity = { origin: 'https://github.com/example/notebook', branch: 'main', baseCommit: 'a'.repeat(40) };
  socket.frame({ kind: 'repository', identity });
  const current = session.repository()!;
  const changes = { cursor: 'pending', baseCommit: 'b'.repeat(40) };
  session.confirmOverlay(current, changes);
  expect(session.repository()).toEqual({ ...identity, baseCommit: changes.baseCommit });
  expect(socket.send).toHaveBeenLastCalledWith(JSON.stringify({ kind: 'overlay_ack', cursor: changes.cursor }));
  const updated = session.repository()!;
  session.confirmOverlay(updated, { ...changes, cursor: 'unchanged' });
  expect(session.repository()).toBe(updated);
  expect(socket.send).toHaveBeenLastCalledWith(JSON.stringify({ kind: 'overlay_ack', cursor: 'unchanged' }));

  session.inspectRepository();
  const another = { ...identity, baseCommit: 'c'.repeat(40) };
  socket.frame({ kind: 'repository', identity: another });
  session.confirmOverlay(current, { ...changes, cursor: 'late' });
  expect(session.repository()).toEqual(another);
  expect(socket.send).not.toHaveBeenCalledWith(JSON.stringify({ kind: 'overlay_ack', cursor: 'late' }));
  session.disconnect();
});

it('只在已登记并授权回显的连接查询仓库身份，断开时清空结果', async () => {
  const { session, socket } = await pairedSession();
  session.inspectRepository();
  expect(socket.send).not.toHaveBeenCalled();
  const target = {
    id: 'overlay',
    address: 'https://test.invalid',
    system: 'Linux',
    name: 'Build',
    capabilities: ['coding', 'overlay'] as const
  };
  await session.connectTarget({ entries: () => [target] }, target.id, 'code');
  const ws = Socket.latest;
  ws.frame({ kind: 'ready', repositoryInspection: true });
  session.inspectRepository();
  session.inspectRepository();
  expect(ws.send).toHaveBeenCalledExactlyOnceWith(JSON.stringify({ kind: 'repository' }));
  const identity = { origin: 'https://github.com/example/notebook', branch: 'main', baseCommit: 'a'.repeat(40) };
  ws.frame({ kind: 'repository', identity: { ...identity, annotation: 'gateway-only' } });
  expect(session.repository()).toEqual(identity);
  session.inspectRepository();
  ws.frame({ kind: 'repository', identity: { ...identity, origin: 'https://user@github.com/a/b' } });
  expect(session.repository()).toBeNull();
  expect(session.repositoryStatus()).toBe('unavailable');
  session.disconnect();
  expect(session.canInspect()).toBe(false);
});

it('未就绪不发宿主票据，就绪后一次只换发一张并校验票据字段', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(tokenReply()));
  vi.stubGlobal('WebSocket', Socket);
  const session = new CodingSession();
  await session.connect('1234', 'code');
  await expect(session.hostTicket('https://vscode.aiao.io')).rejects.toThrow('Gateway unavailable');
  const { socket } = await reconnectReady();
  const ticket = session.hostTicket('https://vscode.aiao.io');
  await expect(session.hostTicket('https://vscode.aiao.io')).rejects.toThrow('Ticket pending');
  expect(socket.send).toHaveBeenLastCalledWith(
    JSON.stringify({ kind: 'host_ticket', origin: 'https://vscode.aiao.io' })
  );
  socket.frame({ kind: 'host_ticket', token: 'x'.repeat(43), expiresAt: 100 });
  await expect(ticket).resolves.toEqual({ token: 'x'.repeat(43), expiresAt: 100 });
  const invalid = session.hostTicket('https://vscode.aiao.io');
  socket.frame({ kind: 'host_ticket', token: 'short', expiresAt: 1 });
  await expect(invalid).rejects.toThrow('Ticket rejected');
  session.disconnect();
});

it('回显拉取与读取按当前仓库发请求，在途只允许一个并拒绝超时前的重复', async () => {
  const { session } = await pairedSession();
  await expect(session.pullOverlay()).rejects.toThrow('Overlay unavailable');
  const target = {
    id: 'overlay',
    address: 'https://test.invalid',
    system: 'Linux',
    name: 'Build',
    capabilities: ['coding', 'overlay'] as const
  };
  await session.connectTarget({ entries: () => [target] }, target.id, 'code');
  const ws = Socket.latest;
  ws.frame({ kind: 'ready', overlaySync: true, repositoryInspection: true });
  session.inspectRepository();
  const identity = { origin: 'https://github.com/example/notebook', branch: 'main', baseCommit: 'a'.repeat(40) };
  ws.frame({ kind: 'repository', identity });
  const pull = session.pullOverlay('cursor-1');
  expect(ws.send).toHaveBeenLastCalledWith(
    JSON.stringify({ kind: 'overlay_pull', repository: identity, cursor: 'cursor-1' })
  );
  await expect(session.pullOverlay()).rejects.toThrow('Overlay unavailable');
  ws.frame({ kind: 'overlay_changes', cursor: 'next' });
  await expect(pull).resolves.toEqual({ kind: 'overlay_changes', cursor: 'next' });
  const read = session.readOverlay('edit.txt', 'version-1', 0, 8);
  expect(ws.send).toHaveBeenLastCalledWith(
    JSON.stringify({ kind: 'overlay_read', path: 'edit.txt', version: 'version-1', offset: 0, length: 8 })
  );
  ws.frame({ kind: 'overlay_content' });
  await expect(read).resolves.toEqual({ kind: 'overlay_content' });
  const rejected = session.readOverlay('edit.txt', 'version-1', 0, 8);
  ws.frame({ kind: 'overlay_error' });
  await expect(rejected).rejects.toThrow('Overlay unavailable');
  session.disconnect();
});

it('延续会话的提交带 resume；没有会话与提问时取消和答复不发消息', async () => {
  const { session, socket } = await pairedSession();
  const sent = socket.send.mock.calls.length;
  session.cancel();
  session.answer({ choice: true });
  expect(socket.send).toHaveBeenCalledTimes(sent);
  session.continuation.set('saved');
  session.submit('continue this');
  expect(socket.send).toHaveBeenLastCalledWith(
    JSON.stringify({ kind: 'prompt', text: 'continue this', resume: 'saved' })
  );
  expect(session.continuation()).toBeNull();
  session.disconnect();
});

it('登记目标缺编码能力时拒绝，不发起配对', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(tokenReply()));
  vi.stubGlobal('WebSocket', Socket);
  const session = new CodingSession();
  const target = {
    id: 'finder-only',
    address: 'https://test.invalid',
    system: 'Linux',
    name: 'Build',
    capabilities: ['terminal'] as const
  };
  await session.connectTarget({ entries: () => [target] }, target.id, 'code');
  expect(session.status()).toBe('targetDenied');
  session.disconnect();
});

it('历史行按只读形态还原用量、原因、思考与工具', async () => {
  const { session, socket } = await pairedSession();
  session.readSession('saved');
  socket.frame({
    kind: 'messages',
    id: 'saved',
    rows: [
      {
        role: 'assistant',
        text: 'done',
        interrupted: false,
        outcome: 'complete',
        usage: { input: 10, output: 20 },
        reason: 'error_max_turns',
        thinking: ['step'],
        tools: [{ id: 't', name: 'create_file', input: 'a.txt', summary: 'ok', status: 'toolDone' }]
      }
    ]
  });
  expect(session.playback()[0]).toEqual({
    role: 'assistant',
    text: 'done',
    interrupted: false,
    outcome: 'complete',
    usage: { input: 10, output: 20 },
    reason: 'error_max_turns',
    thinking: ['step'],
    tools: [{ id: 't', name: 'create_file', input: 'a.txt', summary: 'ok', status: 'toolDone' }]
  });
  session.disconnect();
});

it('多选题与文件提问分别还原选项与受白名单约束的字段', async () => {
  const { session, socket } = await pairedSession();
  session.submit('ask');
  socket.frame({ kind: 'started', turnId: 'one' });
  socket.frame({
    kind: 'question',
    turnId: 'one',
    questionId: 'multi',
    questions: [{ question: 'Pick?', multiSelect: true, options: [{ label: 'A', description: 'first' }] }]
  });
  expect(session.pending()?.questions).toEqual([
    { question: 'Pick?', multiSelect: true, options: [{ label: 'A', description: 'first' }] }
  ]);
  socket.frame({
    kind: 'question',
    turnId: 'one',
    questionId: 'check',
    questions: [],
    file: { name: 'draft.txt', operation: 'check' }
  });
  expect(session.pending()).toEqual({
    id: 'check',
    questions: [],
    file: { name: 'draft.txt', operation: 'check', content: '' }
  });
  session.disconnect();
});

async function reconnectReady(): Promise<{ socket: Socket }> {
  const socket = Socket.latest;
  socket.frame({ kind: 'ready' });
  return { socket };
}
