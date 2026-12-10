import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  hasPushBoxRequest,
  onPushBoxRequest,
  openPushBox,
  pushBoxRequestLifetimeMs,
  requestPushBox,
  takePushBoxRequest
} from './push-box-request.js';

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  takePushBoxRequest();
  vi.useRealTimers();
});

describe('去推送框的请求（ADMIN-US-229）', () => {
  it('没有发出过请求时认领不到', () => {
    expect(takePushBoxRequest()).toBe(false);
  });

  it('请求只认领一次：第一个来认领的拿到，之后为空', () => {
    requestPushBox();
    expect(takePushBoxRequest()).toBe(true);
    expect(takePushBoxRequest()).toBe(false);
  });

  it('页面还没挂载时请求留着，时效之内挂上的页面认领得到', () => {
    requestPushBox();
    vi.advanceTimersByTime(pushBoxRequestLifetimeMs);
    expect(takePushBoxRequest()).toBe(true);
  });

  it('超过时效的请求作废，认领不到，也不会留到下一次', () => {
    requestPushBox();
    vi.advanceTimersByTime(pushBoxRequestLifetimeMs + 1);
    expect(takePushBoxRequest()).toBe(false);
    expect(takePushBoxRequest()).toBe(false);
  });

  it('只看不认领：页面还没法落焦点时请求留着，过了时效或认领之后才没有', () => {
    expect(hasPushBoxRequest()).toBe(false);
    requestPushBox();
    expect(hasPushBoxRequest()).toBe(true);
    expect(hasPushBoxRequest()).toBe(true);
    vi.advanceTimersByTime(pushBoxRequestLifetimeMs + 1);
    expect(hasPushBoxRequest()).toBe(false);
    requestPushBox();
    expect(takePushBoxRequest()).toBe(true);
    expect(hasPushBoxRequest()).toBe(false);
  });

  describe('去推送框', () => {
    const at = (pathname: string, search = '') => vi.stubGlobal('window', { location: { pathname, search } });
    afterEach(() => vi.unstubAllGlobals());

    it('先发请求、再导航到「我的修改」页', () => {
      at('/entities/assets/Asset');
      const order: string[] = [];
      const navigate = vi.fn((path: string) => order.push(`navigate:${path}:${hasPushBoxRequest()}`));
      openPushBox(navigate);
      expect(order).toEqual(['navigate:/my-changes:true']);
    });

    it('在历史页签上（地址带查询）也导航，换回没有查询的修改页签', () => {
      at('/my-changes', '?tab=history');
      const navigate = vi.fn();
      openPushBox(navigate);
      expect(navigate).toHaveBeenCalledExactlyOnceWith('/my-changes');
    });

    it('已经在修改页签上：只发请求、不导航，免得路由器为同一个地址多记一条历史', () => {
      at('/my-changes');
      const navigate = vi.fn();
      openPushBox(navigate);
      expect(navigate).not.toHaveBeenCalled();
      expect(hasPushBoxRequest()).toBe(true);
    });
  });

  it('已挂载的页面订阅之后，发出请求时马上收到通知；取消订阅之后不再通知', () => {
    const listener = vi.fn();
    const unsubscribe = onPushBoxRequest(listener);
    requestPushBox();
    expect(listener).toHaveBeenCalledOnce();
    expect(takePushBoxRequest()).toBe(true);
    unsubscribe();
    requestPushBox();
    expect(listener).toHaveBeenCalledOnce();
  });
});
