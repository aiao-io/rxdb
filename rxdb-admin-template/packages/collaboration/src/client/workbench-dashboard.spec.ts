import { Window } from 'happy-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mountWorkbenchDashboard, type WorkbenchDashboardData } from './workbench-dashboard.js';

let window: Window;
beforeEach(() => {
  window = new Window();
  for (const name of ['document', 'HTMLElement', 'Node', 'SVGElement', 'CSS'] as const)
    vi.stubGlobal(name, window[name]);
});
afterEach(() => {
  vi.unstubAllGlobals();
});

/** 挂上概览：数据可由用例改，改完调 `changed()`。 */
function mount(patch: Partial<WorkbenchDashboardData> = {}) {
  const host = document.createElement('div');
  document.body.append(host);
  const listeners = new Set<() => void>();
  const state = {
    data: {
      branch: '我的分支',
      pushable: 2,
      pullable: 3,
      checkedAt: Date.UTC(2026, 0, 2, 3, 4),
      pendingReview: 1,
      reviewVisible: true,
      online: true,
      ...patch
    } as WorkbenchDashboardData
  };
  const navigate = vi.fn();
  const dispose = mountWorkbenchDashboard(host, {
    data: () => state.data,
    subscribe: listener => {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    navigate
  });
  const changed = () => listeners.forEach(listener => listener());
  const item = (name: string) =>
    host.querySelector<HTMLElement>(`[data-testid="dashboard-sync-item"][data-item="${name}"]`);
  return { host, state, changed, navigate, item, dispose };
}

describe('工作台的概览 /dashboard（ADMIN-US-247）', () => {
  it('2026-12-11 拍板：只保留分支状态——没有统计卡、当前分支说明、记录总数、空态、快捷操作与正在打开的提示', () => {
    const page = mount();
    expect(page.host.querySelector('[data-testid="dashboard-sync-status"]')).not.toBeNull();
    for (const testid of [
      'dashboard-metrics',
      'dashboard-metrics-scope',
      'dashboard-metric-card',
      'dashboard-total',
      'dashboard-empty',
      'dashboard-quick-actions',
      'dashboard-opening'
    ]) {
      expect(page.host.querySelector(`[data-testid="${testid}"]`), testid).toBeNull();
    }
    expect(page.host.textContent).not.toContain('记录数');
    expect(page.host.textContent).not.toContain('快捷操作');
  });

  it('ADMIN-US-267 既有用例：不显示连接提示与自己的「概览」标题（外壳页签栏已有）；页面不出现「最近活动」', () => {
    const page = mount();
    expect(page.host.querySelector('[data-testid="dashboard-connection-status"]')).toBeNull();
    expect(page.host.querySelector('h1')).toBeNull();
    expect(page.host.textContent).not.toContain('最近活动');
    page.changed();
    expect(page.host.querySelector('[data-testid="dashboard-connection-status"]')).toBeNull();
  });

  it('AC#3 分支状态四项：当前分支名、未推送（↑N）、待拉取（↓N，附上次检查时间）、待我审核；点开各自的页面', () => {
    const page = mount();
    expect(page.item('branch')?.textContent).toContain('我的分支');
    expect(page.item('pushable')?.dataset['value']).toBe('2');
    expect(page.item('pullable')?.dataset['value']).toBe('3');
    expect(page.item('pullable')?.textContent).toContain('上次检查');
    expect(page.item('pending-review')?.dataset['value']).toBe('1');
    page.item('pushable')!.click();
    page.item('pullable')!.click();
    page.item('pending-review')!.click();
    expect(page.navigate.mock.calls.map(call => call[0])).toEqual([
      '/my-changes',
      '/my-changes/history',
      '/pulls?group=review'
    ]);
  });

  it('在主干上：当前分支写「主干」；↓N 尚未检查时写明', () => {
    const page = mount({ branch: null, pullable: null, checkedAt: null });
    expect(page.item('branch')?.textContent).toContain('主干');
    expect(page.item('pullable')?.textContent).toContain('尚未检查');
  });

  it('AC#7 离线：未推送照常；待拉取与待我审核显示上次的值并标明离线', () => {
    const page = mount({ online: false });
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

  it('卸载：清空容器', () => {
    const page = mount();
    page.dispose();
    expect(page.host.childElementCount).toBe(0);
  });
});
