import { Window } from 'happy-dom';
import { BehaviorSubject, type Observable } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useLabels } from './labels.js';
import { assetEntities } from './team-entities.testing.js';
import { mountWorkbenchDashboard, type WorkbenchDashboardData } from './workbench-dashboard.js';
import { visibleWorkbenchEntities, type WorkbenchEntity } from './workbench-overview.js';

let window: Window;
beforeEach(() => {
  window = new Window();
  for (const name of ['document', 'HTMLElement', 'Node', 'SVGElement', 'CSS'] as const)
    vi.stubGlobal(name, window[name]);
  useLabels({
    entity: entity => ({ AssetCategory: '分类', Asset: '资产', AssetEvent: '维护记录' })[entity] ?? entity,
    field: (_, __, declared) => declared
  });
});
afterEach(() => {
  useLabels(undefined);
  vi.unstubAllGlobals();
});

const entities = visibleWorkbenchEntities(
  assetEntities,
  { namespaces: ['assets'], access: {} },
  {
    status: 'known',
    permissions: ['read']
  }
);

/** 挂上概览：数据与位置可由用例改，改完调 `changed()`；计数按实体名各一个可推送的流。 */
function mount(patch: Partial<WorkbenchDashboardData> = {}) {
  const host = document.createElement('div');
  document.body.append(host);
  const listeners = new Set<() => void>();
  const counts = new Map<string, BehaviorSubject<number>>();
  const subscribed: string[] = [];
  const state = {
    data: {
      entities,
      indexing: false,
      branch: '我的分支',
      pushable: 2,
      pullable: 3,
      checkedAt: Date.UTC(2026, 0, 2, 3, 4),
      pendingReview: 1,
      reviewVisible: true,
      backupVisible: true,
      online: true,
      ...patch
    } as WorkbenchDashboardData,
    position: 'b1|0|2',
    links: [{ label: '管理资产', path: '/entities/assets/Asset' }]
  };
  const navigate = vi.fn();
  const count = (entity: WorkbenchEntity): Observable<number> => {
    subscribed.push(entity.name);
    const subject = new BehaviorSubject(entity.name.length);
    counts.set(entity.name, subject);
    return subject;
  };
  const dispose = mountWorkbenchDashboard(host, {
    data: () => state.data,
    count,
    position: () => state.position,
    subscribe: listener => {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    navigate,
    links: () => state.links
  });
  const changed = () => listeners.forEach(listener => listener());
  const item = (name: string) =>
    host.querySelector<HTMLElement>(`[data-testid="dashboard-sync-item"][data-item="${name}"]`);
  const card = (name: string) =>
    host.querySelector<HTMLElement>(`[data-testid="dashboard-metric-card"][data-entity="assets/${name}"]`);
  return { host, state, changed, navigate, counts, subscribed, item, card, dispose };
}

describe('工作台的概览 /dashboard（ADMIN-US-247）', () => {
  it('ADMIN-US-267 既有用例：标题旁写明数据库已连接；统计卡下给出记录总数，副本打开前写明正在连接、不给总数', () => {
    const page = mount();
    const status = () => page.host.querySelector('[data-testid="dashboard-connection-status"]')?.textContent;
    const total = () => page.host.querySelector('[data-testid="dashboard-total"]')?.textContent;
    expect(status()).toBe('数据库已连接');
    // 三个实体的初值是实体名的长度：Asset 5、AssetCategory 13、AssetEvent 10
    expect(total()).toBe('记录总数：28');
    page.counts.get('Asset')!.next(0);
    expect(total()).toBe('记录总数：23');
    expect(page.host.querySelector('[data-testid="dashboard-empty"]')).toBeNull();
    page.state.data = { ...page.state.data, entities: null };
    page.changed();
    expect(status()).toBe('正在连接数据库…');
    expect(total()).toBeUndefined();
  });

  it('ADMIN-US-267 既有用例：各实体的记录数都是 0 时给出空态', () => {
    const page = mount();
    for (const subject of page.counts.values()) subject.next(0);
    expect(page.host.querySelector('[data-testid="dashboard-total"]')?.textContent).toBe('记录总数：0');
    expect(page.host.querySelector('[data-testid="dashboard-empty"]')?.textContent).toContain('当前分支还没有记录');
  });

  it('快捷操作：宿主的入口、「搜索记录」与「备份」（ADMIN-US-268 的导出页）都是站点根下的链接，点开经导航进入；没有备份权限时不给「备份」', () => {
    const page = mount();
    const links = () =>
      [...page.host.querySelectorAll<HTMLAnchorElement>('[data-testid="dashboard-quick-actions"] a')].map(link => [
        link.textContent,
        link.getAttribute('href')
      ]);
    expect(links()).toEqual([
      ['管理资产', '/entities/assets/Asset'],
      ['搜索记录', '/search'],
      ['备份', '/backup']
    ]);
    page.host.querySelector<HTMLAnchorElement>('[data-testid="dashboard-quick-actions"] a[href="/backup"]')!.click();
    expect(page.navigate).toHaveBeenCalledWith('/backup');
    page.state.data = { ...page.state.data, backupVisible: false };
    page.changed();
    expect(links().map(([label]) => label)).toEqual(['管理资产', '搜索记录']);
  });

  it('AC#3 每张统计卡是当前分支该实体的记录数（条），卡片区写明「当前分支」；点卡进入该实体在站点根下的页面', () => {
    const page = mount();
    expect(page.host.querySelector('[data-testid="dashboard-page"]')).not.toBeNull();
    expect(page.host.querySelector('[data-testid="dashboard-metrics-scope"]')?.textContent).toContain('当前分支');
    const cards = [...page.host.querySelectorAll<HTMLElement>('[data-testid="dashboard-metric-card"]')];
    expect(cards.map(node => node.dataset['entity'])).toEqual([
      'assets/Asset',
      'assets/AssetCategory',
      'assets/AssetEvent'
    ]);
    expect(page.card('Asset')?.dataset['count']).toBe('5');
    expect(page.card('Asset')?.textContent).toContain('资产');
    expect(page.card('Asset')?.textContent).toContain('5 条');
    page.counts.get('Asset')!.next(6);
    expect(page.card('Asset')?.dataset['count']).toBe('6');
    page.card('AssetEvent')!.click();
    expect(page.navigate).toHaveBeenCalledWith('/entities/assets/AssetEvent');
  });

  it('AC#3 分支状态四项：当前分支名、未推送（↑N）、待拉取（↓N，附上次检查时间）、待我审核；点开各自的页面；页面不出现「最近活动」', () => {
    const page = mount();
    expect(page.item('branch')?.textContent).toContain('我的分支');
    expect(page.item('pushable')?.dataset['value']).toBe('2');
    expect(page.item('pullable')?.dataset['value']).toBe('3');
    expect(page.item('pullable')?.textContent).toContain('上次检查');
    expect(page.item('pending-review')?.dataset['value']).toBe('1');
    expect(page.host.textContent).not.toContain('最近活动');
    page.item('pushable')!.click();
    page.item('pullable')!.click();
    page.item('pending-review')!.click();
    expect(page.navigate.mock.calls.map(call => call[0])).toEqual([
      '/my-changes',
      '/my-changes?tab=history',
      '/changes?group=review'
    ]);
  });

  it('在主干上：当前分支写「主干」；↓N 尚未检查时写明', () => {
    const page = mount({ branch: null, pullable: null, checkedAt: null });
    expect(page.item('branch')?.textContent).toContain('主干');
    expect(page.item('pullable')?.textContent).toContain('尚未检查');
    expect(page.host.querySelector('[data-testid="dashboard-metrics-scope"]')?.textContent).toContain('主干');
  });

  it('AC#7 离线：统计卡与未推送照常；待拉取与待我审核显示上次的值并标明离线', () => {
    const page = mount({ online: false });
    expect(page.card('Asset')?.dataset['count']).toBe('5');
    expect(page.item('pushable')?.dataset['value']).toBe('2');
    expect(page.item('pullable')?.dataset['value']).toBe('3');
    expect(page.item('pullable')?.querySelector('[data-testid="dashboard-offline"]')).not.toBeNull();
    expect(page.item('pending-review')?.querySelector('[data-testid="dashboard-offline"]')).not.toBeNull();
    expect(page.item('pushable')?.querySelector('[data-testid="dashboard-offline"]')).toBeNull();
  });

  it('AC#8 没有浏览变更请求的权限时不出现「待我审核」；还没读到时写明', () => {
    expect(mount({ reviewVisible: false }).item('pending-review')).toBeNull();
    expect(mount({ pendingReview: null }).item('pending-review')?.textContent).toContain('尚未读到');
  });

  it('AC#2 数据换了（切换分支、拉取、放弃修改）：重新订阅各实体的计数；位置没变时不重订', () => {
    const page = mount();
    expect(page.subscribed).toHaveLength(3);
    page.changed();
    expect(page.subscribed).toHaveLength(3);
    page.state.position = 'b2|0|0';
    page.changed();
    expect(page.subscribed).toHaveLength(6);
  });

  it('AC#6 副本还没打开：写明正在打开，带搜索打开时写明正在为搜索建立索引，不出现空白页', () => {
    const page = mount({ entities: null, indexing: true });
    expect(page.host.querySelector('[data-testid="dashboard-opening"]')).not.toBeNull();
    expect(page.host.querySelector('[data-testid="search-indexing"]')?.textContent).toContain('正在为搜索建立索引');
    expect(page.item('pushable')).not.toBeNull();
  });

  it('卸载：退订计数、清空容器', () => {
    const page = mount();
    const subject = page.counts.get('Asset')!;
    page.dispose();
    expect(subject.observed).toBe(false);
    expect(page.host.childElementCount).toBe(0);
  });
});
