import { describe, expect, it, vi } from 'vitest';
import { SpaceRouteBridge } from './space-route.js';

describe('地址与协作界面之间的桥（ADMIN-US-237）', () => {
  it('按站点根下的地址给出位置；地址变了才通知，同一个位置不重复通知；导航交给应用的路由', () => {
    const go = vi.fn();
    const bridge = new SpaceRouteBridge('/changes/p1', go);
    expect(bridge.current()).toEqual({ section: 'changes', changeId: 'p1' });
    const listener = vi.fn();
    bridge.subscribe(listener);
    bridge.follow('/changes/p1');
    expect(listener).not.toHaveBeenCalled();
    bridge.follow('/history');
    expect(listener).toHaveBeenCalledTimes(1);
    expect(bridge.current().section).toBe('history');
    bridge.navigate('/');
    expect(go).toHaveBeenLastCalledWith('/', false);
  });

  it('段不在路由清单里或页面尚未交付时替换成第一段，不通知', () => {
    const go = vi.fn();
    const bridge = new SpaceRouteBridge('/history', go);
    const listener = vi.fn();
    bridge.subscribe(listener);
    bridge.follow('/retired');
    expect(go).toHaveBeenLastCalledWith('/entities', true);
    bridge.follow('/audit');
    expect(go).toHaveBeenLastCalledWith('/entities', true);
    expect(listener).not.toHaveBeenCalled();
  });
});
