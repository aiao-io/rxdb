import { expect, it, vi } from 'vitest';
import {
  createGatewayOverlaySource,
  type GatewayOverlayBinding,
  type OverlayHostPort
} from './gateway-overlay-source.js';
import { type WorkbenchRemoteBatch } from './remote-worktree.js';

type Frame = Record<string, unknown>;

interface Pending {
  readonly resolve: (frame: Frame) => void;
  readonly reject: (cause: Error) => void;
}

function fakePort() {
  const posted: Frame[] = [];
  const listeners = new Map<string, Set<(frame: Frame) => void>>();
  const pending = new Map<number, Pending>();
  let closed = false;
  const port: OverlayHostPort = {
    post: frame => {
      posted.push(frame);
    },
    request: (id, frame) => {
      posted.push(frame);
      return new Promise<Frame>((resolve, reject) => {
        pending.set(id, { resolve, reject });
      });
    },
    on: (type, handler) => {
      const set = listeners.get(type) ?? new Set<(frame: Frame) => void>();
      set.add(handler);
      listeners.set(type, set);
      return () => {
        set.delete(handler);
        if (!set.size) listeners.delete(type);
      };
    },
    close: () => {
      closed = true;
    }
  };
  return {
    port,
    posted,
    isClosed: () => closed,
    sent: (type: string) => posted.filter(frame => frame['type'] === type),
    reply: (id: number, batch: Frame): void => {
      const entry = pending.get(id);
      if (!entry) return;
      pending.delete(id);
      entry.resolve({ type: 'result', id, batch });
    },
    fail: (id: number, message: string): void => {
      const entry = pending.get(id);
      if (!entry) return;
      pending.delete(id);
      entry.reject(new Error(message));
    },
    emit: (frame: Frame): void => {
      for (const handler of listeners.get(String(frame['type'])) ?? []) handler(frame);
    }
  };
}

const ORIGIN = 'https://code.aiao.io';

const binding: GatewayOverlayBinding = {
  hostPageUrl: 'https://gateway.local:4311/overlay-host.html',
  ticket: 'A'.repeat(43),
  ticketOrigin: ORIGIN,
  projectId: 'repo-1'
};

const ready = { type: 'ready', repository: { origin: 'https://github.com/a/b', branch: 'main' }, sourceId: 'src-1' };

const batch = (
  cursor: string,
  files: Record<string, Uint8Array> = {},
  removedPaths: string[] = [],
  rejected: Array<{ path: string; reason: string }> = []
) => ({
  cursor,
  files,
  removedPaths,
  rejected
});

it('票据来源与工作台不符时直接拒绝，不向宿主发任何帧', async () => {
  const harness = fakePort();
  await expect(
    createGatewayOverlaySource(harness.port, { ...binding, ticketOrigin: 'https://evil.example.invalid' }, ORIGIN)
  ).rejects.toThrow('票据来源与工作台不符');
  expect(harness.posted).toHaveLength(0);
});

it('宿主用 fault 拒绝票据时认证失败', async () => {
  const harness = fakePort();
  const opening = createGatewayOverlaySource(harness.port, binding, ORIGIN);
  await expect(harness.sent('auth')[0]?.['ticket']).toBe(binding.ticket);
  harness.emit({ type: 'fault', message: 'bad ticket' });
  await expect(opening).rejects.toThrow('bad ticket');
});

it('认证后快照：匹配项目返回带 sourceId 的批次，不匹配项目返回 null 且不发请求', async () => {
  const harness = fakePort();
  const opening = createGatewayOverlaySource(harness.port, binding, ORIGIN);
  harness.emit(ready);
  const source = await opening;
  const controller = new AbortController();
  const snapshot = source.snapshot('repo-1', controller.signal);
  harness.reply(1, batch('c1', { 'a.txt': Uint8Array.of(1) }, []));
  await expect(snapshot).resolves.toEqual({
    sourceId: 'src-1',
    repository: ready.repository,
    cursor: 'c1',
    files: { 'a.txt': Uint8Array.of(1) },
    removedPaths: [],
    rejected: []
  });
  expect(harness.sent('call')).toHaveLength(1);
  await expect(source.snapshot('other', controller.signal)).resolves.toBeNull();
  expect(harness.sent('call')).toHaveLength(1);
});

it('快照携带超限拒收行，理由原样透传', async () => {
  const harness = fakePort();
  const opening = createGatewayOverlaySource(harness.port, binding, ORIGIN);
  harness.emit(ready);
  const source = await opening;
  const controller = new AbortController();
  const snapshot = source.snapshot('repo-1', controller.signal);
  harness.reply(1, batch('c1', {}, [], [{ path: 'big.bin', reason: 'too_large' }]));
  await expect(snapshot).resolves.toEqual({
    sourceId: 'src-1',
    repository: ready.repository,
    cursor: 'c1',
    files: {},
    removedPaths: [],
    rejected: [{ path: 'big.bin', reason: 'too_large' }]
  });
});

it('watch 按游标订阅并把 change 批次递送出去；abort 发 unwatch 并结束订阅', async () => {
  const harness = fakePort();
  const opening = createGatewayOverlaySource(harness.port, binding, ORIGIN);
  harness.emit(ready);
  const source = await opening;
  const controller = new AbortController();
  const deliver = vi.fn(async (batch: WorkbenchRemoteBatch) => {
    void batch;
  });
  const watching = source.watch('repo-1', 'c1', deliver, controller.signal);
  const watchFrame = harness.sent('watch')[0];
  expect(watchFrame?.['cursor']).toBe('c1');
  const id = watchFrame?.['id'];
  harness.emit({ type: 'change', id, batch: batch('c2', { 'b.txt': Uint8Array.of(2) }, ['gone.txt']) });
  await vi.waitFor(() => expect(deliver).toHaveBeenCalledTimes(1));
  expect(deliver.mock.calls[0]?.[0]).toEqual({
    cursor: 'c2',
    files: { 'b.txt': Uint8Array.of(2) },
    removedPaths: ['gone.txt'],
    rejected: []
  });
  controller.abort();
  await expect(watching).resolves.toBeUndefined();
  expect(harness.sent('unwatch')[0]?.['id']).toBe(id);
});

it('watch 收到 fault 或非法批次时拒绝订阅', async () => {
  const harness = fakePort();
  const opening = createGatewayOverlaySource(harness.port, binding, ORIGIN);
  harness.emit(ready);
  const source = await opening;
  const controller = new AbortController();
  const watching = source.watch('repo-1', 'c1', async () => undefined, controller.signal);
  const id = harness.sent('watch')[0]?.['id'];
  harness.emit({ type: 'fault', message: '连接中断' });
  await expect(watching).rejects.toThrow('连接中断');
  harness.emit({ type: 'change', id, batch: { cursor: 'c3', files: { 'bad.txt': '不是字节' }, removedPaths: [] } });
  const second = source.watch('repo-1', 'c1', async () => undefined, controller.signal);
  const secondId = harness.sent('watch')[1]?.['id'];
  harness.emit({
    type: 'change',
    id: secondId,
    batch: { cursor: 'c3', files: { 'bad.txt': '不是字节' }, removedPaths: [] }
  });
  await expect(second).rejects.toThrow('Invalid overlay file bytes');
});

it('dispose 发 teardown 并关闭端口', async () => {
  const harness = fakePort();
  const opening = createGatewayOverlaySource(harness.port, binding, ORIGIN);
  harness.emit(ready);
  const source = await opening;
  source.dispose();
  expect(harness.sent('teardown')).toHaveLength(1);
  expect(harness.isClosed()).toBe(true);
});

it('连接中断会通知持有者，不必等下一次文件更新', async () => {
  const harness = fakePort();
  const opening = createGatewayOverlaySource(harness.port, binding, ORIGIN);
  harness.emit(ready);
  const active = await opening;
  const lost = vi.fn();
  void active.closed.then(lost);
  await Promise.resolve();
  expect(lost).not.toHaveBeenCalled();
  harness.emit({ type: 'fault', message: '连接中断' });
  await expect(active.closed).resolves.toBeUndefined();
  expect(lost).toHaveBeenCalledTimes(1);
  active.dispose();
});
