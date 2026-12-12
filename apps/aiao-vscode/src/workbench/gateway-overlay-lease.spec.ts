import { describe, expect, it, vi } from 'vitest';
import { createGatewayOverlayLease } from './gateway-overlay-lease.js';
import type { GatewayOverlayBinding, GatewayOverlaySource } from './gateway-overlay-source.js';

const binding = (ticket: string, hostPageUrl = 'https://gateway.example/overlay-host.html'): GatewayOverlayBinding => ({
  hostPageUrl,
  ticket,
  ticketOrigin: 'https://vscode.aiao.io',
  projectId: 'repo'
});

function source() {
  const closed = Promise.withResolvers<void>();
  return {
    disconnect: closed.resolve,
    value: {
      closed: closed.promise,
      dispose: vi.fn(closed.resolve),
      snapshot: vi.fn(async () => null),
      watch: vi.fn()
    } satisfies GatewayOverlaySource
  };
}

describe('overlay 宿主的一次性票据与连接生命周期', () => {
  it('换发票据保留存续连接，只有断开才拿最新未使用的票据重连', async () => {
    const active = source();
    const replacement = source();
    const connect = vi
      .fn<(next: GatewayOverlayBinding) => Promise<GatewayOverlaySource>>()
      .mockResolvedValueOnce(active.value)
      .mockResolvedValueOnce(replacement.value);
    const setSource = vi.fn();
    const lease = createGatewayOverlayLease(connect, setSource);
    lease.bind(binding('first'));
    await vi.waitFor(() => expect(setSource).toHaveBeenCalledWith(active.value));
    lease.bind(binding('second'));
    lease.bind(binding('third'));
    expect(connect).toHaveBeenCalledExactlyOnceWith(binding('first'));
    expect(active.value.dispose).not.toHaveBeenCalled();
    active.disconnect();
    await vi.waitFor(() => expect(setSource).toHaveBeenLastCalledWith(replacement.value));
    expect(connect.mock.calls.map(([next]) => next.ticket)).toEqual(['first', 'third']);
    expect(active.value.dispose).toHaveBeenCalledTimes(1);
    lease.dispose();
  });

  it('不重用已消费或失败的票据，切换网关时丢弃旧连接', async () => {
    const first = source();
    const other = source();
    const connect = vi
      .fn<(next: GatewayOverlayBinding) => Promise<GatewayOverlaySource>>()
      .mockRejectedValueOnce(new Error('拒绝'))
      .mockResolvedValueOnce(first.value)
      .mockResolvedValueOnce(other.value);
    const setSource = vi.fn();
    const lease = createGatewayOverlayLease(connect, setSource);
    lease.bind(binding('denied'));
    await Promise.resolve();
    lease.bind(binding('denied'));
    expect(connect).toHaveBeenCalledTimes(1);
    lease.bind(binding('allowed'));
    await vi.waitFor(() => expect(setSource).toHaveBeenLastCalledWith(first.value));
    lease.bind(binding('different', 'https://other.example/overlay-host.html'));
    await vi.waitFor(() => expect(setSource).toHaveBeenLastCalledWith(other.value));
    expect(first.value.dispose).toHaveBeenCalledTimes(1);
    expect(setSource.mock.calls).toEqual([[first.value], [undefined], [other.value]]);
    lease.dispose();
  });

  it('连接建立期间收到同目标续票不会丢弃成功连接，销毁忽略迟到结果', async () => {
    const opening = Promise.withResolvers<GatewayOverlaySource>();
    const active = source();
    const connect = vi.fn<(next: GatewayOverlayBinding) => Promise<GatewayOverlaySource>>(() => opening.promise);
    const setSource = vi.fn();
    const lease = createGatewayOverlayLease(connect, setSource);
    lease.bind(binding('first'));
    lease.bind(binding('renewed'));
    opening.resolve(active.value);
    await vi.waitFor(() => expect(setSource).toHaveBeenCalledExactlyOnceWith(active.value));
    expect(connect).toHaveBeenCalledTimes(1);
    lease.dispose();
    const late = source();
    const lateSet = vi.fn();
    const outstanding = Promise.withResolvers<GatewayOverlaySource>();
    const disposed = createGatewayOverlayLease(() => outstanding.promise, lateSet);
    disposed.bind(binding('stale'));
    disposed.dispose();
    outstanding.resolve(late.value);
    await vi.waitFor(() => expect(late.value.dispose).toHaveBeenCalledTimes(1));
    expect(lateSet).not.toHaveBeenCalled();
  });
});
