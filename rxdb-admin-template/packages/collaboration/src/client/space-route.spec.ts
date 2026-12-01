import { describe, expect, it, vi } from 'vitest';
import { spacePath } from './space-directory.js';
import { SpaceRouteBridge } from './space-route.js';

const alpha = { teamId: 'a', appId: 'assets' };

describe('地址与协作界面之间的桥（ADMIN-US-237）', () => {
  it('按地址给出位置；地址变了才通知，同一个位置不重复通知；导航交给应用的路由', () => {
    const go = vi.fn();
    const bridge = new SpaceRouteBridge(spacePath(alpha, 'changes/p1'), go);
    expect(bridge.current()).toEqual({ space: alpha, section: 'changes', changeId: 'p1' });
    const listener = vi.fn();
    bridge.subscribe(listener);
    bridge.follow(spacePath(alpha, 'changes/p1'));
    expect(listener).not.toHaveBeenCalled();
    bridge.follow(spacePath(alpha, 'history'));
    expect(listener).toHaveBeenCalledTimes(1);
    expect(bridge.current().section).toBe('history');
    bridge.navigate('/s');
    expect(go).toHaveBeenLastCalledWith('/s', false);
  });

  it('子树里的段不在路由清单里时替换成第一段，不通知', () => {
    const go = vi.fn();
    const bridge = new SpaceRouteBridge('/s', go);
    const listener = vi.fn();
    bridge.subscribe(listener);
    bridge.follow(`${spacePath(alpha, 'retired')}`);
    expect(go).toHaveBeenLastCalledWith(spacePath(alpha), true);
    expect(listener).not.toHaveBeenCalled();
  });
});
