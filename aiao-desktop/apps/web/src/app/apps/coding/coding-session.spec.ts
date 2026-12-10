// @vitest-environment happy-dom

import '@angular/compiler';

import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { GatewayConnections } from '../../services/gateway-connections';
import { configureServices } from '../../testing/angular';
import { CODING_PROMPT_LIMIT, CODING_SESSION, CodingSession, draftWithFileReference } from './coding-session';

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
const pairingStore = () => ({
  remember: vi.fn<() => Promise<unknown>>().mockResolvedValue(undefined),
  clear: vi.fn<() => Promise<unknown>>().mockResolvedValue(undefined)
});

const remoteRegistry = () => ({
  entries: () => [
    {
      id: 'remote-1',
      name: 'Remote',
      system: 'linux',
      address: 'https://remote.example',
      capabilities: ['coding'] as const
    }
  ]
});
const registeredLocal = {
  id: 'local-1',
  name: 'Local gateway',
  system: 'macOS',
  address: 'http://127.0.0.1:4413',
  capabilities: ['coding', 'overlay'] as const
};
const localRegistry = { entries: () => [registeredLocal] };
const registeredPairing = { targetId: registeredLocal.id, origin: registeredLocal.address, code: 'fixed-code' };

describe('记住配对（ADESK-US-218）', () => {
  it('本机配对成功后记住配对码', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(tokenReply()));
    vi.stubGlobal('WebSocket', Socket);
    const pairing = pairingStore();
    const session = new CodingSession(new GatewayConnections(), pairing);
    await session.connect('1234', 'code');
    Socket.latest.dispatchEvent(new Event('open'));
    Socket.latest.frame({ kind: 'ready' });
    expect(pairing.remember).toHaveBeenCalledWith({ port: '1234', code: 'code' });
  });
  it('配对被拒时清除记住的配对码', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 401 })));
    vi.stubGlobal('WebSocket', Socket);
    const pairing = pairingStore();
    const session = new CodingSession(new GatewayConnections(), pairing);
    await session.connect('1234', 'code');
    expect(pairing.remember).not.toHaveBeenCalled();
    expect(pairing.clear).toHaveBeenCalledTimes(1);
  });
  it('网关不可达时不清除也不记住', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('offline')));
    vi.stubGlobal('WebSocket', Socket);
    const pairing = pairingStore();
    const session = new CodingSession(new GatewayConnections(), pairing);
    await session.connect('1234', 'code');
    expect(pairing.remember).not.toHaveBeenCalled();
    expect(pairing.clear).not.toHaveBeenCalled();
  });
  it('远程目标配对成功不记住本机配对码', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(tokenReply()));
    vi.stubGlobal('WebSocket', Socket);
    const pairing = pairingStore();
    const session = new CodingSession(new GatewayConnections(), pairing);
    await session.connectTarget(remoteRegistry(), 'remote-1', 'code');
    Socket.latest.dispatchEvent(new Event('open'));
    Socket.latest.frame({ kind: 'ready' });
    expect(pairing.remember).not.toHaveBeenCalled();
  });
  it('已登记的回环网关验证成功后记住原登记，主动断开时忘记', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(tokenReply()));
    vi.stubGlobal('WebSocket', Socket);
    const pairing = pairingStore();
    const session = new CodingSession(new GatewayConnections(), pairing);
    await session.connectTarget(localRegistry, registeredLocal.id, registeredPairing.code);
    expect(pairing.remember).not.toHaveBeenCalled();
    Socket.latest.dispatchEvent(new Event('open'));
    Socket.latest.frame({ kind: 'ready' });
    expect(pairing.remember).toHaveBeenCalledExactlyOnceWith(registeredPairing);
    session.disconnectAndForget();
    expect(pairing.clear).toHaveBeenCalledExactlyOnceWith({
      targetId: registeredLocal.id,
      origin: registeredLocal.address
    });
    expect(session.ready()).toBe(false);
  });
  it('自动连接已登记的回环网关时保留原授权', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(tokenReply()));
    vi.stubGlobal('WebSocket', Socket);
    const session = new CodingSession(new GatewayConnections(), pairingStore());
    await session.connectRememberedPairing(localRegistry, registeredPairing);
    Socket.latest.dispatchEvent(new Event('open'));
    Socket.latest.frame({ kind: 'ready', repositoryInspection: true });
    expect(session.targetId()).toBe(registeredLocal.id);
    expect(session.canInspect()).toBe(true);
  });
  it('已登记的回环网关拒绝配对时只清除该登记的码', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 401 })));
    const pairing = pairingStore();
    const session = new CodingSession(new GatewayConnections(), pairing);
    await session.connectRememberedPairing(localRegistry, registeredPairing);
    expect(session.status()).toBe('rejected');
    expect(pairing.remember).not.toHaveBeenCalled();
    expect(pairing.clear).toHaveBeenCalledExactlyOnceWith(registeredPairing, registeredPairing.code);
  });
  it('切换为已登记的回环网关时只在新连接就绪后记住配对码', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve(tokenReply()))
    );
    vi.stubGlobal('WebSocket', Socket);
    const pairing = pairingStore();
    const session = new CodingSession(new GatewayConnections(), pairing);
    await session.connectTarget(remoteRegistry(), 'remote-1', 'code');
    Socket.latest.frame({ kind: 'ready' });
    const switching = session.switchEnvironment(localRegistry, registeredLocal.id, '', registeredPairing.code);
    await vi.waitFor(() => expect(Socket.latest.url).toContain('4413'));
    expect(pairing.remember).not.toHaveBeenCalled();
    Socket.latest.frame({ kind: 'ready' });
    await expect(switching).resolves.toBe(true);
    expect(pairing.remember).toHaveBeenCalledExactlyOnceWith(registeredPairing);
  });
  it.each([
    { ...registeredLocal, id: 'different-id' },
    { ...registeredLocal, address: 'http://127.0.0.1:4414' },
    { ...registeredLocal, capabilities: ['overlay'] as const }
  ])('登记 ID、地址或授权不匹配时不发送保存的码', async target => {
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    const pairing = pairingStore();
    const session = new CodingSession(new GatewayConnections(), pairing);
    await session.connectRememberedPairing({ entries: () => [target] }, registeredPairing);
    expect(fetch).not.toHaveBeenCalled();
    expect(pairing.clear).toHaveBeenCalledExactlyOnceWith(registeredPairing, registeredPairing.code);
  });
  it('远程目标配对被拒不清除已记住的本机配对码', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 401 })));
    vi.stubGlobal('WebSocket', Socket);
    const pairing = pairingStore();
    const session = new CodingSession(new GatewayConnections(), pairing);
    await session.connectTarget(remoteRegistry(), 'remote-1', 'code');
    expect(pairing.remember).not.toHaveBeenCalled();
    expect(pairing.clear).not.toHaveBeenCalled();
  });
  it('网关拒收 coding 通道时不记住配对码', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(tokenReply()));
    vi.stubGlobal('WebSocket', Socket);
    const pairing = pairingStore();
    const session = new CodingSession(new GatewayConnections(), pairing);
    await session.connect('1234', 'code');
    Socket.latest.dispatchEvent(new Event('open'));
    Socket.latest.frame({ kind: 'ready', codingDisabled: true });
    expect(pairing.remember).not.toHaveBeenCalled();
  });
  it('本机连接拿不到新连接后，稍后远程配对成功不会误记失败的本机码', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve(tokenReply()))
    );
    vi.stubGlobal('WebSocket', Socket);
    const gateways = new GatewayConnections();
    const pairing = pairingStore();
    const session = new CodingSession(gateways, pairing);
    /* 另一个会话先占住本机网关：同源 join(reuse=false) 直接失败 */
    const occupied = new CodingSession(gateways);
    await occupied.connect('1234', 'code');
    Socket.latest.dispatchEvent(new Event('open'));
    Socket.latest.frame({ kind: 'ready' });
    await session.connect('1234', 'code');
    expect(pairing.remember).not.toHaveBeenCalled();
    /* 之后远程配对成功：ready 帧只属于远程这条连接 */
    await session.connectTarget(remoteRegistry(), 'remote-1', 'code');
    Socket.latest.dispatchEvent(new Event('open'));
    Socket.latest.frame({ kind: 'ready' });
    expect(pairing.remember).not.toHaveBeenCalled();
  });
  it('本机环境切换失败后，稍后远程成功不会误记切换时的码', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn((input: RequestInfo | URL) =>
        String(input).includes('4321') ? Promise.reject(new TypeError('offline')) : Promise.resolve(tokenReply())
      )
    );
    vi.stubGlobal('WebSocket', Socket);
    const pairing = pairingStore();
    const session = new CodingSession(new GatewayConnections(), pairing);
    await session.connect('1234', 'code');
    Socket.latest.dispatchEvent(new Event('open'));
    Socket.latest.frame({ kind: 'ready' });
    expect(pairing.remember).toHaveBeenCalledTimes(1);
    await vi.waitFor(() => expect(session.canSwitchSession()).toBe(true));
    expect(await session.switchEnvironment(remoteRegistry(), null, '4321', 'codeB')).toBe(false);
    expect(session.environmentSwitch()).toBe('unreachable');
    await session.connectTarget(remoteRegistry(), 'remote-1', 'code');
    Socket.latest.dispatchEvent(new Event('open'));
    Socket.latest.frame({ kind: 'ready' });
    expect(pairing.remember).toHaveBeenCalledTimes(1);
  });
  it('本机环境切换被拒(401)时清除记住的配对码，原会话保留', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn((input: RequestInfo | URL) =>
        String(input).includes('4321') ?
          Promise.resolve(new Response(null, { status: 401 }))
        : Promise.resolve(tokenReply())
      )
    );
    vi.stubGlobal('WebSocket', Socket);
    const pairing = pairingStore();
    const session = new CodingSession(new GatewayConnections(), pairing);
    await session.connect('1234', 'code');
    Socket.latest.dispatchEvent(new Event('open'));
    Socket.latest.frame({ kind: 'ready' });
    expect(pairing.remember).toHaveBeenCalledTimes(1);
    await vi.waitFor(() => expect(session.canSwitchSession()).toBe(true));
    expect(await session.switchEnvironment(remoteRegistry(), null, '4321', 'codeB')).toBe(false);
    expect(session.environmentSwitch()).toBe('rejected');
    expect(pairing.clear).toHaveBeenCalledTimes(1);
    expect(session.ready()).toBe(true);
  });
  it('取消本机环境切换后，稍后远程成功不会误记切换时的码', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve(tokenReply()))
    );
    vi.stubGlobal('WebSocket', Socket);
    const pairing = pairingStore();
    const session = new CodingSession(new GatewayConnections(), pairing);
    await session.connect('1234', 'code');
    Socket.latest.dispatchEvent(new Event('open'));
    Socket.latest.frame({ kind: 'ready' });
    await vi.waitFor(() => expect(session.canSwitchSession()).toBe(true));
    const switching = session.switchEnvironment(remoteRegistry(), null, '4321', 'codeB');
    session.cancelEnvironmentSwitch();
    await expect(switching).resolves.toBe(false);
    await session.connectTarget(remoteRegistry(), 'remote-1', 'code');
    Socket.latest.dispatchEvent(new Event('open'));
    Socket.latest.frame({ kind: 'ready' });
    expect(pairing.remember).toHaveBeenCalledTimes(1);
  });
  it('从远程切换到本机网关成功时记住新的配对码', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve(tokenReply()))
    );
    vi.stubGlobal('WebSocket', Socket);
    const pairing = pairingStore();
    const session = new CodingSession(new GatewayConnections(), pairing);
    await session.connectTarget(remoteRegistry(), 'remote-1', 'code');
    Socket.latest.dispatchEvent(new Event('open'));
    Socket.latest.frame({ kind: 'ready' });
    expect(pairing.remember).not.toHaveBeenCalled();
    await vi.waitFor(() => expect(session.canSwitchSession()).toBe(true));
    const switching = session.switchEnvironment(remoteRegistry(), null, '4321', 'codeB');
    await vi.waitFor(() => expect(Socket.latest.url).toContain('4321'));
    Socket.latest.dispatchEvent(new Event('open'));
    Socket.latest.frame({ kind: 'ready' });
    await expect(switching).resolves.toBe(true);
    expect(pairing.remember).toHaveBeenCalledWith({ port: '4321', code: 'codeB' });
  });
  it('已就绪 transport 的重放帧不会误记配对码（其他通道先占住网关）', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve(tokenReply()))
    );
    vi.stubGlobal('WebSocket', Socket);
    const gateways = new GatewayConnections();
    /* 终端通道先配对本机网关：同一 transport 已就绪，coding 通道仍空闲 */
    gateways.join(
      'http://127.0.0.1:1234',
      'code',
      'terminal',
      { receive: () => undefined, lost: () => undefined },
      false
    );
    await vi.waitFor(() => expect(Socket.latest.url).toContain('1234'));
    Socket.latest.dispatchEvent(new Event('open'));
    Socket.latest.frame({ kind: 'ready' });
    /* coding 通道复用已就绪 transport：收到的 ready 是重放帧，不是本次码的验证结果 */
    const pairing = pairingStore();
    const session = new CodingSession(gateways, pairing);
    await session.connectTarget(
      {
        entries: () => [
          {
            id: 'remote-1',
            name: 'Remote',
            system: 'linux',
            address: 'http://127.0.0.1:1234',
            capabilities: ['coding']
          }
        ]
      },
      'remote-1',
      'code'
    );
    expect(session.ready()).toBe(true);
    expect(pairing.remember).not.toHaveBeenCalled();
  });
  it('会话凭据失效不忘记已验证的配对码，重新配对被拒后才清除', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValueOnce(tokenReply())
        .mockResolvedValueOnce(new Response(null, { status: 401 }))
    );
    vi.stubGlobal('WebSocket', Socket);
    const pairing = pairingStore();
    const session = new CodingSession(new GatewayConnections(), pairing);
    await session.connect('1234', 'code');
    Socket.latest.dispatchEvent(new Event('open'));
    Socket.latest.frame({ kind: 'ready' });
    expect(pairing.remember).toHaveBeenCalledTimes(1);
    Socket.latest.dispatchEvent(new CloseEvent('close', { code: 1008 }));
    expect(pairing.clear).not.toHaveBeenCalled();
    await session.connect('1234', 'code');
    expect(pairing.clear).toHaveBeenCalledExactlyOnceWith({ port: '1234', code: 'code' }, 'code');
  });
});

describe('CODING_SESSION 工厂接线（ADESK-US-218）', () => {
  it('root 注入器解析真实工厂；未绑定配对记录器时连接安全，绑定后配对照常记住', async () => {
    configureServices([]);
    const session = TestBed.inject(CODING_SESSION);
    expect(session).toBeInstanceOf(CodingSession);
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve(tokenReply()))
    );
    vi.stubGlobal('WebSocket', Socket);
    /* 环境级消费者（如设置里的远程目标分区）会先拿到未绑定的会话，连接不能依赖配对记录器 */
    await session.connect('1234', 'code');
    Socket.latest.dispatchEvent(new Event('open'));
    Socket.latest.frame({ kind: 'ready' });
    const pairing = pairingStore();
    session.attachPairing(pairing);
    await session.connect('1234', 'code');
    Socket.latest.dispatchEvent(new Event('open'));
    Socket.latest.frame({ kind: 'ready' });
    expect(pairing.remember).toHaveBeenCalledWith({ port: '1234', code: 'code' });
  });
});

it('文件引用保留已有草稿和换行，并遵守消息长度限制', () => {
  expect(draftWithFileReference('', 'src/app.ts')).toBe('@src/app.ts ');
  expect(draftWithFileReference('检查代码', 'src/app.ts')).toBe('检查代码 @src/app.ts ');
  expect(draftWithFileReference('检查代码\n', 'src/app.ts')).toBe('检查代码\n@src/app.ts ');
  expect(draftWithFileReference('a'.repeat(CODING_PROMPT_LIMIT - 4), 'x')).toHaveLength(CODING_PROMPT_LIMIT);
  expect(draftWithFileReference('a'.repeat(CODING_PROMPT_LIMIT - 3), 'x')).toBeNull();
});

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

  it('运行环境和上下文属于特定回合，缺失数据不沿用上一轮或外来值', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(tokenReply()));
    vi.stubGlobal('WebSocket', Socket);
    const session = new CodingSession();
    await session.connect('1234', 'code');
    const ws = Socket.latest;
    ws.frame({ kind: 'ready' });
    const environment = {
      cwd: '/work/notebook',
      projectPath: '/projects/notebook',
      branch: 'feature/notebook',
      model: 'claude-opus-5-5',
      version: '2.1.333',
      permissionMode: 'default',
      tools: ['AskUserQuestion']
    };
    const context = {
      model: 'claude-opus-5-5',
      used: 190_000,
      limit: 200_000,
      categories: [{ name: 'Messages', tokens: 190_000, kind: 'used' }]
    };
    const live = { kind: 'complete', text: 'Answer', usage: { input: 34, output: 6 } };
    session.submit('First');
    ws.frame({ kind: 'started', turnId: 'one' });
    ws.frame({ kind: 'environment', turnId: 'stale', environment: { ...environment, cwd: '/elsewhere' } });
    expect(session.replies().at(-1)).not.toHaveProperty('environment');
    ws.frame({ kind: 'environment', turnId: 'one', environment: { ...environment, apiKey: 'never-display' } });
    ws.frame({ ...live, turnId: 'one', context });
    expect(session.replies().at(-1)).toMatchObject({ environment, context });
    expect(session.replies().at(-1)?.environment).toEqual(environment);
    session.submit('Second');
    ws.frame({ kind: 'started', turnId: 'two' });
    ws.frame({ ...live, turnId: 'two', context: { ...context, limit: 0 } });
    expect(session.replies().at(-1)).not.toHaveProperty('environment');
    expect(session.replies().at(-1)).not.toHaveProperty('context');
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
  ws.frame({
    kind: 'failed',
    turnId: 'one',
    reason: 'model_error',
    usage: { input: 5, output: 0 },
    sessionId: 's1',
    detail: 'provider says no'
  });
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

it('配对后按网关白名单展示模型与强度，选择只发送白名单内的值', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(tokenReply()));
  vi.stubGlobal('WebSocket', Socket);
  const session = new CodingSession();
  await session.connect('1234', 'code');
  const socket = Socket.latest;
  socket.dispatchEvent(new Event('open'));
  socket.frame({
    kind: 'ready',
    settings: {
      models: ['claude-opus-5-5'],
      efforts: ['low', 'max'],
      model: null,
      effort: 'low',
      modelCatalog: 'ready'
    },
    worktreePath: '/srv/notebook'
  });
  expect(session.settings()).toEqual({
    models: ['claude-opus-5-5'],
    modelCatalog: 'ready',
    efforts: ['low', 'max'],
    model: null,
    effort: 'low'
  });
  expect(session.worktreePath()).toBe('/srv/notebook');
  session.selectModel('claude-sonnet-5-5');
  session.selectModel('claude-opus-5-5');
  session.selectModel('claude-opus-5-5');
  session.selectEffort('max');
  expect(socket.send.mock.calls.map(call => JSON.parse(call[0])).slice(-2)).toEqual([
    { kind: 'settings', model: 'claude-opus-5-5' },
    { kind: 'settings', effort: 'max' }
  ]);
  socket.frame({
    kind: 'settings_changed',
    models: ['claude-opus-5-5'],
    modelCatalog: 'ready',
    efforts: ['low', 'max'],
    model: 'claude-opus-5-5',
    effort: 'max'
  });
  expect(session.settings()?.model).toBe('claude-opus-5-5');
  expect(session.settings()?.effort).toBe('max');
  session.disconnect();
  expect(session.settings()).toBeNull();
  expect(session.worktreePath()).toBeNull();
});

it('未声明接口目录的旧网关名单不会进入模型选择器', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(tokenReply()));
  vi.stubGlobal('WebSocket', Socket);
  const session = new CodingSession();
  await session.connect('1234', 'code');
  Socket.latest.dispatchEvent(new Event('open'));
  Socket.latest.frame({
    kind: 'ready',
    settings: { models: ['claude-opus-5-5'], efforts: ['high'], model: null, effort: null }
  });
  expect(session.ready()).toBe(true);
  expect(session.settings()).toBeNull();
});

it('接收目录能力后自动读取模型，失败后可重试', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(tokenReply()));
  vi.stubGlobal('WebSocket', Socket);
  const session = new CodingSession();
  await session.connect('1234', 'code');
  const socket = Socket.latest;
  socket.dispatchEvent(new Event('open'));
  const settings = { models: [], efforts: ['low'], model: null, effort: null };
  socket.frame({ kind: 'ready', settings: { ...settings, modelCatalog: 'idle' } });
  expect(JSON.parse(socket.send.mock.calls.at(-1)![0])).toEqual({ kind: 'settings', refreshModels: true });
  socket.frame({ kind: 'settings_changed', ...settings, modelCatalog: 'unavailable' });
  expect(session.settings()?.modelCatalog).toBe('unavailable');
  session.refreshModels();
  expect(socket.send.mock.calls.filter(call => JSON.parse(call[0]).refreshModels)).toHaveLength(2);
  socket.frame({ kind: 'settings_changed', ...settings, modelCatalog: 'ready', models: ['vendor/Custom-v2'] });
  session.selectModel('vendor/Custom-v2');
  expect(JSON.parse(socket.send.mock.calls.at(-1)![0])).toEqual({ kind: 'settings', model: 'vendor/Custom-v2' });
});

it('非法设置帧与非法工作树路径不进入界面状态', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(tokenReply()));
  vi.stubGlobal('WebSocket', Socket);
  const session = new CodingSession();
  await session.connect('1234', 'code');
  const socket = Socket.latest;
  socket.dispatchEvent(new Event('open'));
  socket.frame({
    kind: 'ready',
    settings: { models: [42], efforts: ['extreme'], model: 'x', effort: 'y' },
    worktreePath: 'srv\nnotebook'
  });
  expect(session.settings()).toBeNull();
  expect(session.worktreePath()).toBeNull();
  session.selectModel('claude-opus-5-5');
  session.selectEffort('high');
  expect(socket.send.mock.calls.every(call => JSON.parse(call[0]).kind !== 'settings')).toBe(true);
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

it('真机同步发送当前仓库和所选提交，确认成功后才推进远端版本', async () => {
  const { session, socket } = await pairedSession();
  const repository = { origin: 'https://github.com/example/notebook', branch: 'task', baseCommit: 'a'.repeat(40) };
  const head = 'b'.repeat(40);
  socket.frame({ kind: 'ready', taskWorktree: true, repositoryInspection: true, worktreeSync: true });
  session.inspectRepository();
  socket.frame({ kind: 'repository', identity: repository });
  const identity = session.repository()!;
  const sync = session.syncWorktree(identity, head);
  expect(session.canSwitchSession()).toBe(false);
  expect(session.syncingWorktree()).toBe(true);
  const request = JSON.parse(socket.send.mock.lastCall?.[0] ?? '{}');
  expect(request).toMatchObject({ kind: 'worktree_sync', ...repository, head });
  socket.frame({ kind: 'worktree_sync', requestId: request.requestId, data: { head } });
  expect(await sync).toBe(true);
  expect(session.repository()).toEqual({ ...repository, baseCommit: head });
  expect(session.canSwitchSession()).toBe(true);
  session.disconnect();
});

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

it('会话列表保留实际更新时间，旧网关和无效时间不显示伪造日期', async () => {
  const { session, socket } = await pairedSession();
  const updatedAt = Date.UTC(2026, 11, 8);
  const older = { id: 'older', title: 'Older' };
  const fresh = { id: 'fresh', title: 'Fresh', updatedAt };
  const invalid = { id: 'invalid', title: 'Invalid' };
  session.listSessions();
  socket.frame({ kind: 'sessions', offset: 0, rows: [fresh, older, { ...invalid, updatedAt: 9e15 }] });
  expect(session.sessions()).toEqual([fresh, older, invalid]);
  session.disconnect();
});

it('新网关先显示最新一页，加载较早消息时按原顺序前插，并忽略过期响应', async () => {
  const { session, socket } = await pairedSession();
  socket.frame({ kind: 'ready', sessionHistoryTail: true });
  session.openSession('history');
  expect(socket.send).toHaveBeenLastCalledWith(JSON.stringify({ kind: 'messages', id: 'history', before: 'latest' }));
  const rows = Array.from({ length: 25 }, (_, i) => ({ role: 'user', text: `Turn ${i}`, interrupted: false }));
  socket.frame({ kind: 'messages', id: 'history', before: 'latest', offset: 5, rows: rows.slice(5) });
  expect(session.playback()).toEqual(rows.slice(5));
  expect(session.moreMessages()).toBe(true);
  session.loadMoreMessages('history');
  expect(socket.send).toHaveBeenLastCalledWith(JSON.stringify({ kind: 'messages', id: 'history', before: 5 }));
  socket.frame({ kind: 'messages', id: 'history', before: 'latest', offset: 5, rows: rows.slice(5) });
  expect(session.loadingHistory()).toBe(true);
  expect(session.playback()).toEqual(rows.slice(5));
  socket.frame({ kind: 'messages', id: 'history', before: 5, offset: 0, rows: rows.slice(0, 5) });
  expect(session.playback()).toEqual(rows);
  expect(session.moreMessages()).toBe(false);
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

it('切换环境只在新网关通过握手后提交，拒绝或取消时保留原会话', async () => {
  const { session, socket } = await pairedSession();
  const mockFetch = vi
    .fn()
    .mockResolvedValueOnce(new Response(null, { status: 401 }))
    .mockImplementation(tokenReply);
  vi.stubGlobal('fetch', mockFetch);
  const target = {
    id: 'new',
    address: 'https://new.example.invalid',
    name: 'New',
    system: 'Linux',
    capabilities: ['coding'] as const
  };
  const registry = { entries: () => [target] };
  session.openSession('old');
  socket.frame({ kind: 'messages', id: 'old', offset: 0, rows: [{ role: 'assistant', text: 'Original reply' }] });
  session.setDraft('Original draft');

  await expect(session.switchEnvironment(registry, target.id, '', 'incorrect')).resolves.toBe(false);
  expect(session.environmentSwitch()).toBe('rejected');
  expect(session.ready()).toBe(true);
  expect(session.status()).toBe('connected');
  expect(session.selected()).toBe('old');
  expect(session.playback()[0]?.text).toBe('Original reply');
  expect(session.draft()).toBe('Original draft');
  expect(socket.close).not.toHaveBeenCalled();

  const discarded = session.switchEnvironment(registry, target.id, '', 'correct');
  await vi.waitFor(() => expect(Socket.latest).not.toBe(socket));
  const discardedSocket = Socket.latest;
  session.cancelEnvironmentSwitch();
  await expect(discarded).resolves.toBe(false);
  discardedSocket.frame({ kind: 'ready' });
  expect(discardedSocket.close).toHaveBeenCalledOnce();
  expect(session.targetId()).toBeNull();
  expect(session.draft()).toBe('Original draft');

  const switching = session.switchEnvironment(registry, target.id, '', 'correct');
  await vi.waitFor(() => expect(Socket.latest).not.toBe(discardedSocket));
  expect(session.environmentSwitch()).toBe('connecting');
  expect(socket.close).not.toHaveBeenCalled();
  Socket.latest.frame({ kind: 'ready', taskWorktree: true });
  await expect(switching).resolves.toBe(true);
  expect(socket.close).toHaveBeenCalledOnce();
  expect(session.environmentSwitch()).toBeNull();
  expect(session.targetId()).toBe('new');
  expect(session.draft()).toBe('');
  expect(session.playback()).toEqual([]);
  session.submit('Independent task');
  expect(Socket.latest.send).toHaveBeenLastCalledWith(JSON.stringify({ kind: 'prompt', text: 'Independent task' }));
  session.disconnect();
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

it('回显请求超时只让这次请求失败，不拆连接也不打断进行中的回合；迟到的应答不会错配给下一个请求', async () => {
  vi.useFakeTimers();
  const { session } = await pairedSession();
  try {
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
    ws.frame({
      kind: 'repository',
      identity: { origin: 'https://github.com/example/notebook', branch: 'main', baseCommit: 'a'.repeat(40) }
    });
    session.submit('long task');
    ws.frame({ kind: 'started', turnId: 'long', sessionId: 'session-long' });

    const stalled = session.pullOverlay('cursor-1');
    const timedOut = expect(stalled).rejects.toThrow('Overlay timeout');
    await vi.advanceTimersByTimeAsync(29_999);
    expect(session.ready()).toBe(true);
    await vi.advanceTimersByTimeAsync(1);
    await timedOut;
    expect(session.ready()).toBe(true);
    expect(session.busy()).toBe(true);
    expect(session.status()).toBe('running');
    expect(ws.close).not.toHaveBeenCalled();

    await expect(session.pullOverlay('cursor-1')).rejects.toThrow('Overlay unavailable');
    ws.frame({ kind: 'overlay_changes', cursor: 'stale' });
    await vi.advanceTimersByTimeAsync(0);
    const next = session.pullOverlay('cursor-1');
    ws.frame({ kind: 'overlay_changes', cursor: 'fresh' });
    await expect(next).resolves.toEqual({ kind: 'overlay_changes', cursor: 'fresh' });

    /* 迟到的应答一直没来时，断线（finally）拒绝并清掉占位，不留下未处理的拒绝。 */
    const abandoned = expect(session.pullOverlay('cursor-2')).rejects.toThrow('Overlay timeout');
    await vi.advanceTimersByTimeAsync(30_000);
    await abandoned;
  } finally {
    session.disconnect();
    vi.useRealTimers();
  }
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
  expect(session.continuation()).toBe('saved');
  socket.frame({ kind: 'started', turnId: 'continued', sessionId: 'saved' });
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

it('工作树提案只接收可显示的旧版本，兼容新建与旧版网关', async () => {
  const { session, socket } = await pairedSession();
  session.submit('write');
  socket.frame({ kind: 'started', turnId: 'turn' });
  const ask = (id: string, previous?: unknown) =>
    socket.frame({
      kind: 'question',
      turnId: 'turn',
      questionId: id,
      questions: [],
      file: { operation: 'worktree', name: 'app.ts', content: 'new', previous }
    });
  ask('existing', 'original');
  expect(session.pending()?.file?.previous).toBe('original');
  session.answer(null);
  ask('new', null);
  expect(session.pending()?.file?.previous).toBeNull();
  session.answer(null);
  ask('legacy');
  expect(session.pending()?.file).not.toHaveProperty('previous');
  session.answer(null);
  ask('invalid', { source: 'old' });
  expect(session.pending()).toBeNull();
  expect(session.status()).toBe('running');
  expect(socket.send).toHaveBeenLastCalledWith(
    JSON.stringify({
      kind: 'answer',
      turnId: 'turn',
      questionId: 'invalid',
      answers: null
    })
  );
  session.disconnect();
});

it('工作树差异与当前请求绑定，兼容旧网关并拒绝错误载荷', async () => {
  const { session, socket } = await pairedSession();
  const head = 'a'.repeat(40);
  socket.frame({ kind: 'ready', taskWorktree: true });
  await expect(session.worktreeChanges()).rejects.toThrow('Working tree unavailable');
  socket.frame({ kind: 'ready', taskWorktree: true, worktreeReview: true });
  const changes = session.worktreeChanges();
  const request = JSON.parse(socket.send.mock.lastCall?.[0] ?? '{}');
  expect(request).toMatchObject({ kind: 'worktree_changes', requestId: expect.any(String) });
  await expect(session.worktreeChanges()).rejects.toThrow('Working tree unavailable');
  socket.frame({ kind: 'worktree_changes', requestId: 'stale', data: null });
  const files = [{ path: 'src/edit.ts', kind: 'modified' }];
  socket.frame({ ...request, data: { head, files, hasMore: false } });
  await expect(changes).resolves.toEqual({ head, files, hasMore: false });

  const diff = session.worktreeDiff('src/edit.ts', head);
  const diffRequest = JSON.parse(socket.send.mock.lastCall?.[0] ?? '{}');
  expect(diffRequest).toMatchObject({ kind: 'worktree_change', path: 'src/edit.ts', head });
  socket.frame({ ...diffRequest, data: { previous: 0, current: 'modified' } });
  await expect(diff).rejects.toThrow('Invalid worktree diff');
  session.disconnect();
});

it('文件预览能力单独协商，校验列表并隔离旧请求', async () => {
  const { session, socket } = await pairedSession();
  const head = 'a'.repeat(40);
  socket.frame({ kind: 'ready', taskWorktree: true, worktreeReview: true });
  await expect(session.worktreeFiles()).rejects.toThrow('Working tree unavailable');
  socket.frame({ kind: 'ready', taskWorktree: true, worktreeFiles: true });
  const listing = session.worktreeFiles();
  const request = JSON.parse(socket.send.mock.lastCall?.[0] ?? '{}');
  expect(request).toMatchObject({ kind: 'worktree_files', requestId: expect.any(String) });
  const reopened = session.worktreeFiles();
  expect(JSON.parse(socket.send.mock.lastCall?.[0] ?? '{}')).toEqual(request);
  socket.frame({ ...request, requestId: 'stale', data: null });
  const snapshot = { head, paths: ['src/edit.ts'], hasMore: false };
  socket.frame({ ...request, data: snapshot });
  await expect(listing).resolves.toEqual(snapshot);
  await expect(reopened).resolves.toEqual(snapshot);

  const file = session.worktreeFile('src/edit.ts', head);
  const read = JSON.parse(socket.send.mock.lastCall?.[0] ?? '{}');
  expect(read).toMatchObject({ kind: 'worktree_file', path: 'src/edit.ts', head });
  socket.frame({ ...read, data: { content: '' } });
  await expect(file).resolves.toBe('');
  const disconnected = session.worktreeFiles();
  session.disconnect();
  await expect(disconnected).rejects.toThrow('Working tree disconnected');
  expect(session.canBrowseWorktree()).toBe(false);
});

it('用原配对重连回环网关并恢复当前回合的历史，保留输入草稿', async () => {
  const { session, socket } = await pairedSession();
  session.submit('Interrupted prompt');
  socket.frame({ kind: 'started', turnId: 'turn', sessionId: 'active-session' });
  socket.frame({ kind: 'text', turnId: 'turn', text: 'partial answer' });
  session.setDraft('Next draft');
  socket.dispatchEvent(new Event('close'));
  expect(session.canReconnect()).toBe(true);
  expect(session.pending()).toBeNull();
  expect(session.draft()).toBe('Next draft');
  session.reconnect();
  const replacement = Socket.latest;
  expect(replacement).not.toBe(socket);
  replacement.dispatchEvent(new Event('open'));
  expect(replacement.send).toHaveBeenLastCalledWith(JSON.stringify({ kind: 'auth', token: 'synthetic-value' }));
  expect(fetch).toHaveBeenCalledTimes(1);
  replacement.frame({ kind: 'ready' });
  expect(replacement.send).toHaveBeenLastCalledWith(JSON.stringify({ kind: 'sessions', offset: 0 }));
  replacement.frame({ kind: 'sessions', offset: 0, rows: [{ id: 'active-session', title: 'Interrupted prompt' }] });
  expect(replacement.send).toHaveBeenLastCalledWith(
    JSON.stringify({ kind: 'messages', id: 'active-session', offset: 0 })
  );
  replacement.frame({
    kind: 'messages',
    id: 'active-session',
    offset: 0,
    rows: [{ role: 'assistant', text: 'partial answer', interrupted: true }]
  });
  expect(session.playback()).toEqual([{ role: 'assistant', text: 'partial answer', interrupted: true }]);
  expect(session.visibleReplies()).toEqual([]);
  expect(session.draft()).toBe('Next draft');
  session.disconnect();
});

it('重连被拒绝后要求重新配对，切换网关清除旧草稿', async () => {
  const { session, socket } = await pairedSession();
  session.setDraft('This gateway only');
  socket.dispatchEvent(new Event('close'));
  session.reconnect();
  Socket.latest.dispatchEvent(Object.assign(new Event('close'), { code: 1008 }));
  expect(session.canReconnect()).toBe(false);
  expect(session.status()).toBe('rejected');
  expect(session.draft()).toBe('This gateway only');
  await session.connect('3456', 'another code');
  expect(session.draft()).toBe('');
  session.disconnect();
});

it('会话重命名等待网关确认，忽略其它请求的返回，断开时解除等待', async () => {
  const { session, socket } = await pairedSession();
  await expect(session.renameSession('session-1', 'A title')).resolves.toBe(false);
  socket.frame({ kind: 'ready', sessionRename: true });
  await expect(session.renameSession('session-1', '  ')).resolves.toBe(false);
  session.listSessions();
  socket.frame({ kind: 'sessions', offset: 0, rows: [{ id: 'session-1', title: 'Original' }] });

  const rename = session.renameSession('session-1', '  Review notes  ');
  const request = JSON.parse(socket.send.mock.lastCall?.[0] ?? '{}');
  expect(request).toMatchObject({ kind: 'session_rename', id: 'session-1', title: 'Review notes' });
  socket.frame({ kind: 'session_renamed', requestId: 'old-request', id: 'session-1', title: 'Wrong' });
  expect(session.sessions()?.[0]?.title).toBe('Original');
  socket.frame({ ...request, kind: 'session_renamed' });
  await expect(rename).resolves.toBe(true);
  expect(session.sessions()?.[0]?.title).toBe('Review notes');
  expect(session.renamedTitles().get('session-1')).toBe('Review notes');

  const pending = session.renameSession('session-1', 'Next');
  expect(session.renaming()).toBe(true);
  session.disconnect();
  await expect(pending).resolves.toBe(false);
  expect(session.renaming()).toBe(false);
  expect(session.renamedTitles().size).toBe(0);
});

it('搜索历史忽略过期结果，分页合并匹配的会话，退出后显示原列表', async () => {
  vi.useFakeTimers();
  const { session, socket } = await pairedSession();
  try {
    socket.frame({ kind: 'ready', sessionSearch: true });
    session.listSessions();
    const recent = [{ id: 'recent', title: 'Recent session' }];
    socket.frame({ kind: 'sessions', offset: 0, rows: recent });
    session.searchSessions('previous');
    await vi.advanceTimersByTimeAsync(200);
    const first = JSON.parse(socket.send.mock.lastCall?.[0] ?? '{}');
    expect(first).toMatchObject({ kind: 'session_search', query: 'previous', offset: 0 });
    session.searchSessions(' NOTEBOOK ');
    const old = { id: 'old', title: 'Old result' };
    socket.frame({ kind: 'session_search_results', requestId: first.requestId, rows: [old], more: false });
    expect(session.searchResults().rows).toEqual([]);
    await vi.advanceTimersByTimeAsync(200);
    const second = JSON.parse(socket.send.mock.lastCall?.[0] ?? '{}');
    expect(second).toMatchObject({ kind: 'session_search', query: 'notebook', offset: 0 });
    const matches = Array.from({ length: 20 }, (_, i) => ({ id: `match-${i}`, title: `Notebook ${i}` }));
    socket.frame({ kind: 'session_search_results', requestId: second.requestId, rows: matches, more: true });
    expect(session.searchResults().rows).toEqual(matches);
    session.loadMoreSearchResults();
    const third = JSON.parse(socket.send.mock.lastCall?.[0] ?? '{}');
    expect(third).toMatchObject({ kind: 'session_search', query: 'notebook', offset: 20 });
    const last = { id: 'older-than-recent-page', title: 'Older notebook' };
    socket.frame({ kind: 'session_search_results', requestId: third.requestId, rows: [last], more: false });
    session.openSession(last.id);
    session.searchSessions('');
    expect(session.selectedTitle()).toBe(last.title);
    expect(session.searchResults().rows).toEqual([]);
    expect(session.sessions()).toEqual(recent);
  } finally {
    session.disconnect();
    vi.useRealTimers();
  }
});

it('在多个已有会话与新会话之间切换时独立保存草稿，发送只清除当前草稿', async () => {
  const { session, socket } = await pairedSession();
  const open = (id: string) => {
    session.openSession(id);
    socket.frame({ kind: 'messages', id, offset: 0, rows: [] });
  };
  session.setDraft('New task draft');
  open('first');
  expect(session.draft()).toBe('');
  session.setDraft('First task draft');
  open('second');
  expect(session.draft()).toBe('');
  session.setDraft('Second task draft');
  open('first');
  expect(session.draft()).toBe('First task draft');
  session.newSession();
  expect(session.draft()).toBe('New task draft');
  open('second');
  expect(session.draft()).toBe('Second task draft');
  session.continuation.set('second');
  session.submit(session.draft());
  expect(session.draft()).toBe('Second task draft');
  socket.frame({ kind: 'started', turnId: 'turn', sessionId: 'second' });
  expect(session.draft()).toBe('');
  socket.frame({ kind: 'complete', turnId: 'turn', text: 'Done', usage: { input: 1, output: 1 }, sessionId: 'second' });
  open('first');
  expect(session.draft()).toBe('First task draft');
  session.newSession();
  expect(session.draft()).toBe('New task draft');
  session.disconnect();
});

it('前进和后退恢复每个会话与新建页的草稿，打开另一会话会丢弃前进路径', async () => {
  const { session, socket } = await pairedSession();
  const loaded = (id: string) => socket.frame({ kind: 'messages', id, offset: 0, rows: [] });
  session.setDraft('Unsent new task');
  session.openSession('first');
  expect(session.canNavigateBack()).toBe(false);
  expect(session.navigateSession(-1)).toBe(false);
  loaded('first');
  session.setDraft('Saved task draft');
  session.newSession();
  expect(session.navigateSession(-1)).toBe(true);
  expect(session.draft()).toBe('Saved task draft');
  loaded('first');
  expect(session.navigateSession(1)).toBe(true);
  expect(session.draft()).toBe('Unsent new task');
  expect(session.navigateSession(-1)).toBe(true);
  loaded('first');
  session.openSession('second');
  loaded('second');
  expect(session.canNavigateForward()).toBe(false);
  session.disconnect();
  await session.connect('1235', 'code');
  Socket.latest.frame({ kind: 'ready' });
  expect(session.canNavigateBack()).toBe(false);
  expect(session.navigateSession(-1)).toBe(false);
  session.disconnect();
});

it('新建页发出首条消息后，前进会重新打开已保存的会话', async () => {
  const { session, socket } = await pairedSession();
  session.openSession('existing');
  socket.frame({ kind: 'messages', id: 'existing', offset: 0, rows: [] });
  session.newSession();
  session.submit('Start the new task');
  socket.frame({ kind: 'started', turnId: 'turn', sessionId: 'created' });
  expect(session.canNavigateBack()).toBe(false);
  expect(session.navigateSession(-1)).toBe(false);
  socket.frame({
    kind: 'complete',
    turnId: 'turn',
    text: 'Done',
    usage: { input: 1, output: 1 },
    sessionId: 'created'
  });
  session.setDraft('Follow-up draft');
  expect(session.navigateSession(-1)).toBe(true);
  socket.frame({ kind: 'messages', id: 'existing', offset: 0, rows: [] });
  expect(session.navigateSession(1)).toBe(true);
  expect(session.selected()).toBe('created');
  expect(session.draft()).toBe('Follow-up draft');
  session.disconnect();
});

it('发送首条消息后，新草稿跟随该会话，切换网关会清空旧草稿', async () => {
  const { session, socket } = await pairedSession();
  session.setDraft('First message');
  session.submit(session.draft());
  socket.frame({ kind: 'started', turnId: 'turn', sessionId: 'created' });
  socket.frame({
    kind: 'complete',
    turnId: 'turn',
    text: 'Done',
    usage: { input: 1, output: 1 },
    sessionId: 'created'
  });
  session.setDraft('Follow-up draft');
  session.newSession();
  expect(session.draft()).toBe('');
  session.openSession('created');
  socket.frame({ kind: 'messages', id: 'created', offset: 0, rows: [] });
  expect(session.draft()).toBe('Follow-up draft');
  await session.connect('2345', 'another code');
  Socket.latest.frame({ kind: 'ready' });
  session.openSession('created');
  expect(session.draft()).toBe('');
  session.disconnect();
});

it('网关连接在发送时关闭会保留草稿，并且不会创建一条未送达的消息', async () => {
  const { session, socket } = await pairedSession();
  session.setDraft('Keep this draft');
  socket.send.mockImplementationOnce(() => {
    throw new Error('socket closed');
  });
  session.submit(session.draft());
  expect(session.draft()).toBe('Keep this draft');
  expect(session.replies()).toEqual([]);
  expect(session.busy()).toBe(false);
  expect(session.status()).toBe('disconnected');
});

it('网关拒绝接收时保留待发送的草稿，重试可正常开始新回合', async () => {
  const { session, socket } = await pairedSession();
  session.setDraft('Retry this draft');
  session.continuation.set('original-session');
  session.submit(session.draft());
  socket.frame({ kind: 'error', reason: 'turn_active' });
  expect(session.status()).toBe('failed');
  expect(session.busy()).toBe(false);
  expect(session.draft()).toBe('Retry this draft');
  expect(session.continuation()).toBe('original-session');
  session.submit(session.draft());
  expect(socket.send).toHaveBeenLastCalledWith(
    JSON.stringify({ kind: 'prompt', text: 'Retry this draft', resume: 'original-session' })
  );
  socket.frame({ kind: 'started', turnId: 'retry', sessionId: 'original-session' });
  expect(session.draft()).toBe('');
  expect(session.continuation()).toBeNull();
  session.disconnect();
});

it('加载会话期间不切换草稿，加载结束后可回到新会话草稿', async () => {
  const { session, socket } = await pairedSession();
  session.setDraft('New draft');
  session.openSession('old');
  session.setDraft('Old draft');
  expect(session.canSwitchSession()).toBe(false);
  expect(session.newSession()).toBe(false);
  expect(session.draft()).toBe('Old draft');
  socket.frame({ kind: 'messages', id: 'old', offset: 0, rows: [] });
  expect(session.canSwitchSession()).toBe(true);
  expect(session.newSession()).toBe(true);
  expect(session.draft()).toBe('New draft');
  session.disconnect();
});

for (const kind of ['cancelled', 'failed']) {
  it(`工作树首个回合 ${kind} 后直接使用可继续的会话，New 切断该上下文`, async () => {
    const { session, socket } = await pairedSession();
    socket.frame({ kind: 'ready', taskWorktree: true });
    session.submit('First task');
    socket.frame({ kind: 'started', turnId: 'one', sessionId: 'saved-task' });
    socket.frame({ kind, turnId: 'one', sessionId: 'saved-task', canResume: true });
    session.setDraft('Follow up');
    session.submit(session.draft());
    expect(socket.send).toHaveBeenLastCalledWith(
      JSON.stringify({ kind: 'prompt', text: 'Follow up', resume: 'saved-task' })
    );
    socket.frame({ kind: 'started', turnId: 'two', sessionId: 'saved-task' });
    socket.frame({
      kind: 'complete',
      turnId: 'two',
      sessionId: 'saved-task',
      text: 'Done',
      usage: { input: 1, output: 1 }
    });
    expect(session.newSession()).toBe(true);
    session.submit('Independent task');
    expect(socket.send).toHaveBeenLastCalledWith(JSON.stringify({ kind: 'prompt', text: 'Independent task' }));
    session.disconnect();
  });
}

it('首个回合未保存转录时，可在当前工作树重新发起任务', async () => {
  const { session, socket } = await pairedSession();
  socket.frame({ kind: 'ready', taskWorktree: true });
  session.submit('First task');
  socket.frame({ kind: 'started', turnId: 'one', sessionId: 'missing' });
  socket.frame({ kind: 'cancelled', turnId: 'one', sessionId: 'missing', canResume: false });
  session.submit('Try again');
  expect(socket.send).toHaveBeenLastCalledWith(JSON.stringify({ kind: 'prompt', text: 'Try again' }));
  session.disconnect();
});

it('只有回放记录的历史会话保留草稿并阻止发往缺失转录', async () => {
  const { session, socket } = await pairedSession();
  socket.frame({ kind: 'ready', taskWorktree: true, sessionHistoryTail: true });
  session.openSession('history');
  socket.frame({
    kind: 'messages',
    id: 'history',
    before: 'latest',
    offset: 0,
    canResume: false,
    rows: [{ role: 'user', text: 'Interrupted before the model started' }]
  });
  expect(session.playback()).toHaveLength(1);
  expect(session.selectedCanResume()).toBe(false);
  session.setDraft('Keep this draft');
  session.submit(session.draft());
  expect(socket.send).toHaveBeenLastCalledWith(JSON.stringify({ kind: 'messages', id: 'history', before: 'latest' }));
  expect(session.draft()).toBe('Keep this draft');
  expect(session.newSession()).toBe(true);
  expect(session.selectedCanResume()).toBe(true);
  session.disconnect();
});

it('项目模式在选择后才发送请求，切换后按项目加载历史并隔离草稿', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(tokenReply()));
  vi.stubGlobal('WebSocket', Socket);
  const session = new CodingSession();
  await session.connect('1234', 'code');
  const ws = Socket.latest;
  const alpha = { id: 'a'.repeat(64), name: 'alpha' };
  const beta = { id: 'b'.repeat(64), name: 'team/beta' };
  ws.frame({ kind: 'ready', projectSelection: true });
  session.submit('before selection');
  expect(ws.send).toHaveBeenLastCalledWith(JSON.stringify({ kind: 'projects' }));
  ws.frame({ kind: 'projects', rows: [alpha, beta] });
  const select = (id: string) => {
    session.selectProject(id);
    const request: unknown = JSON.parse(ws.send.mock.lastCall?.[0] ?? 'null');
    expect(request).toMatchObject({ kind: 'project_select', id });
    if (!request || typeof request !== 'object' || !('requestId' in request)) throw new Error('Missing request id');
    ws.frame({
      kind: 'project_selected',
      id,
      requestId: request.requestId,
      taskWorktree: true,
      settings: {
        models: ['fixture-model'],
        efforts: ['high'],
        model: 'fixture-model',
        effort: null,
        modelCatalog: 'ready'
      }
    });
    expect(JSON.parse(ws.send.mock.lastCall?.[0] ?? 'null')).toMatchObject({ kind: 'sessions', project: id });
    ws.frame({ kind: 'sessions', rows: [], more: false });
  };
  select(alpha.id);
  session.setDraft('alpha draft');
  select(beta.id);
  expect(session.draft()).toBe('');
  expect(session.projectId()).toBe(beta.id);
  expect(session.settings()?.models).toEqual(['fixture-model']);
  session.selectEffort('high');
  expect(ws.send).toHaveBeenLastCalledWith(JSON.stringify({ kind: 'settings', effort: 'high', project: beta.id }));
  select(alpha.id);
  expect(session.draft()).toBe('alpha draft');
  select(beta.id);
  session.submit('hello');
  expect(JSON.parse(ws.send.mock.lastCall?.[0] ?? 'null')).toEqual({ kind: 'prompt', text: 'hello', project: beta.id });
  session.disconnect();
});

it('网关不回 project_selected 时超时解锁界面并提示项目不可用，迟到的应答不再切换项目', async () => {
  vi.useFakeTimers();
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(tokenReply()));
  vi.stubGlobal('WebSocket', Socket);
  const session = new CodingSession();
  try {
    await session.connect('1234', 'code');
    const ws = Socket.latest;
    const alpha = { id: 'a'.repeat(64), name: 'alpha' };
    ws.frame({ kind: 'ready', projectSelection: true });
    ws.frame({ kind: 'projects', rows: [alpha] });
    const requestOf = (): { requestId: string } => JSON.parse(ws.send.mock.lastCall?.[0] ?? 'null');

    expect(session.selectProject(alpha.id)).toBe(true);
    const stalled = requestOf();
    expect(stalled).toMatchObject({ kind: 'project_select', id: alpha.id });
    expect(session.canSwitchSession()).toBe(false);
    await vi.advanceTimersByTimeAsync(49_999);
    expect(session.projectSwitching()).toBe(true);
    await vi.advanceTimersByTimeAsync(1);
    expect(session.projectSwitching()).toBe(false);
    expect(session.projectStatus()).toBe('unavailable');
    expect(session.canSwitchSession()).toBe(true);
    expect(session.ready()).toBe(true);

    ws.frame({ kind: 'project_selected', id: alpha.id, requestId: stalled.requestId });
    expect(session.projectId()).toBeNull();

    expect(session.selectProject(alpha.id)).toBe(true);
    ws.frame({ kind: 'project_selected', id: alpha.id, requestId: requestOf().requestId });
    expect(session.projectId()).toBe(alpha.id);
    await vi.advanceTimersByTimeAsync(50_000);
    expect(session.projectStatus()).toBeNull();
    expect(session.canSubmitToProject()).toBe(true);
  } finally {
    session.disconnect();
    vi.useRealTimers();
  }
});
