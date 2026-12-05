import { describe, expect, it, vi } from 'vitest';
import { SpaceRouteBridge } from './space-route.js';

describe('地址与协作界面之间的桥（ADMIN-US-237）', () => {
  it('按站点根下的地址给出位置；地址变了才通知，同一个位置不重复通知；导航交给应用的路由', () => {
    const go = vi.fn();
    const bridge = new SpaceRouteBridge('/changes/p1', go);
    expect(bridge.current()).toEqual({ section: 'changes', changeId: 'p1', search: '' });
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

  it('同一分区里只换了查询也通知（历史页的位置与要定位的版本写在查询里，ADMIN-US-258）；查询不变、只换片段不通知', () => {
    const bridge = new SpaceRouteBridge('/history', vi.fn());
    const listener = vi.fn();
    bridge.subscribe(listener);
    bridge.follow('/history?branch=x');
    expect(listener).toHaveBeenCalledTimes(1);
    expect(bridge.current()).toEqual({ section: 'history', changeId: null, search: '?branch=x' });
    bridge.follow('/history?branch=x');
    bridge.follow('/history?branch=x#row');
    expect(listener).toHaveBeenCalledTimes(1);
    bridge.follow('/history');
    expect(listener).toHaveBeenCalledTimes(2);
    // 挂载时的地址已带查询（直接打开带分支标识的地址）：同一个地址不重复通知
    const deep = new SpaceRouteBridge('/history?branch=x', vi.fn());
    const quiet = vi.fn();
    deep.subscribe(quiet);
    deep.follow('/history?branch=x');
    expect(quiet).not.toHaveBeenCalled();
    expect(deep.current()).toEqual({ section: 'history', changeId: null, search: '?branch=x' });
  });

  it('位置带上地址的查询（ADMIN-US-259：审计页的筛选写在查询里）：只换查询时位置里的查询跟着变并通知，同一个地址不重复通知；片段不算', () => {
    const bridge = new SpaceRouteBridge('/audit?category=members&actor=u-yi#top', vi.fn());
    expect(bridge.current()).toEqual({ section: 'audit', changeId: null, search: '?category=members&actor=u-yi' });
    const listener = vi.fn();
    bridge.subscribe(listener);
    bridge.follow('/audit?category=members&actor=u-yi');
    expect(listener).not.toHaveBeenCalled();
    bridge.follow('/audit?category=branches');
    expect(listener).toHaveBeenCalledTimes(1);
    expect(bridge.current().search).toBe('?category=branches');
    // 去掉筛选回到全部：查询为空串
    bridge.follow('/audit');
    expect(listener).toHaveBeenCalledTimes(2);
    expect(bridge.current()).toEqual({ section: 'audit', changeId: null, search: '' });
    // 只有问号、没有参数的地址与没有查询相同
    bridge.follow('/audit?');
    expect(listener).toHaveBeenCalledTimes(2);
    expect(bridge.current().search).toBe('');
  });

  it('段不在路由清单里或页面尚未交付时替换成第一段，不通知', () => {
    const go = vi.fn();
    const bridge = new SpaceRouteBridge('/history', go);
    const listener = vi.fn();
    bridge.subscribe(listener);
    bridge.follow('/retired');
    expect(go).toHaveBeenLastCalledWith('/entities', true);
    // 清单里登记了、页面尚未交付的段（分支页）
    bridge.follow('/branches');
    expect(go).toHaveBeenLastCalledWith('/entities', true);
    expect(go).toHaveBeenCalledTimes(2);
    expect(listener).not.toHaveBeenCalled();
  });

  it('登记进工作台的自定义页面（ADMIN-US-242 AC#6）：它的段不被替换成第一段，位置是自定义页面', () => {
    const go = vi.fn();
    const pages = [
      { segment: 'report', menu: { key: 'space-report', label: '报表', group: 'collaboration' as const } }
    ];
    const bridge = new SpaceRouteBridge('/report', go, pages);
    expect(bridge.current()).toEqual({ section: 'page', changeId: null, search: '' });
    bridge.follow('/history');
    bridge.follow('/report');
    expect(go).not.toHaveBeenCalled();
    expect(bridge.current().section).toBe('page');
    // 没有登记的段照旧回到第一段
    new SpaceRouteBridge('/report', go).follow('/report');
    expect(go).toHaveBeenLastCalledWith('/entities', true);
  });
});
