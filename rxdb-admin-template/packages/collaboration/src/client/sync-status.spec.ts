import { Window } from 'happy-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mountSyncStatus, syncStatusFacts, syncStatusText } from './sync-status.js';
import type { SyncWorkbenchState } from './sync-workbench.js';

let window: Window;
beforeEach(() => {
  window = new Window();
  for (const name of ['document', 'HTMLElement', 'Node'] as const) vi.stubGlobal(name, window[name]);
});
afterEach(() => vi.unstubAllGlobals());

/** 只含状态部件读到的键的内核替身。 */
function source(initial: Partial<SyncWorkbenchState>) {
  const listeners = new Set<() => void>();
  let state = { running: null, session: 'active', online: true, checkedAt: null, ...initial } as SyncWorkbenchState;
  return {
    relogin: vi.fn(),
    get state() {
      return state;
    },
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    set(next: Partial<SyncWorkbenchState>) {
      state = { ...state, ...next };
      for (const listener of listeners) listener();
    }
  };
}

describe('底部状态栏的同步状态（ADMIN-US-227；ADMIN-US-249 AC#26）', () => {
  it('状态标识按优先级表取一个：会话已过期 → 离线 → 同步中 → 在线（ADMIN-US-232）', () => {
    expect(syncStatusText({ running: 'pull', session: 'active', online: true })).toBe('同步中');
    expect(syncStatusText({ running: null, session: 'expired', online: false })).toBe('会话已过期');
    expect(syncStatusText({ running: 'push', session: 'expired', online: false })).toBe('会话已过期');
    expect(syncStatusText({ running: null, session: 'active', online: false })).toBe('离线');
    expect(syncStatusText({ running: 'pull', session: 'active', online: false })).toBe('离线');
    expect(syncStatusText({ running: null, session: 'active', online: true })).toBe('在线');
  });

  it('其余同时成立的事实进读屏描述，不替换文字：会话已过期且离线写明重新登录需要先联网；同步中写明推送还是拉取', () => {
    expect(syncStatusFacts({ running: null, session: 'expired', online: false })).toEqual([
      '当前离线，重新登录需要先联网'
    ]);
    expect(syncStatusFacts({ running: 'push', session: 'active', online: true })).toEqual(['正在推送']);
    expect(syncStatusFacts({ running: 'pull', session: 'active', online: true })).toEqual(['正在拉取']);
    expect(syncStatusFacts({ running: null, session: 'active', online: true })).toEqual([]);
  });

  it('会话已过期（AC#6）：文字是「会话已过期」，读屏描述写明离线、需要先联网；「重新登录」保留、可聚焦，离线时 aria-disabled 并读出原因、点击不执行；联网后点它清除本机会话', () => {
    const host = document.createElement('div') as unknown as HTMLElement;
    document.body.append(host);
    const workbench = source({ session: 'expired', online: false });
    mountSyncStatus(host, { workbench });
    const status = host.querySelector<HTMLElement>('[data-testid="sync-status"]')!;
    expect(status.textContent).toBe('会话已过期');
    expect(status.textContent).not.toMatch(/\d/);
    const description = host.querySelector(`#${status.getAttribute('aria-describedby')}`)!;
    expect(description.textContent).toBe('当前离线，重新登录需要先联网');
    const relogin = host.querySelector<HTMLButtonElement>('[data-testid="sync-relogin"]')!;
    expect(relogin.disabled).toBe(false);
    expect(relogin.getAttribute('aria-disabled')).toBe('true');
    expect(host.querySelector(`#${relogin.getAttribute('aria-describedby')}`)?.textContent).toBe(
      '需要先联网才能重新登录'
    );
    relogin.focus();
    relogin.click();
    expect(workbench.relogin).not.toHaveBeenCalled();
    // 重绘后焦点仍在「重新登录」上
    workbench.set({ checkedAt: Date.now() });
    expect(document.activeElement?.getAttribute('data-testid')).toBe('sync-relogin');
    workbench.set({ online: true });
    expect(host.querySelector('[data-testid="sync-relogin"]')).not.toBeNull();
    host.querySelector<HTMLButtonElement>('[data-testid="sync-relogin"]')!.click();
    expect(workbench.relogin).toHaveBeenCalledOnce();
    workbench.set({ session: 'active' });
    expect(host.querySelector('[data-testid="sync-relogin"]')).toBeNull();
  });

  it('有修改长期未推送（ADMIN-US-234 AC#8）：状态文字不变，读屏描述带上同一条提醒', () => {
    const host = document.createElement('div') as unknown as HTMLElement;
    const workbench = { ...source({}), stale: { count: 3, days: 9, taskId: 'a' } };
    mountSyncStatus(host, { workbench });
    const status = host.querySelector<HTMLElement>('[data-testid="sync-status"]')!;
    expect(status.textContent).toBe('在线');
    const described = host.querySelector(`[id="${status.getAttribute('aria-describedby')}"]`);
    expect(described?.textContent).toContain('有 3 项修改已在此设备上停留 9 天未推送');
  });

  it('状态标识是 role="status"，跟随内核不刷新即变；检查过之后显示上次检查时间；卸载后清空', () => {
    const host = document.createElement('div') as unknown as HTMLElement;
    const workbench = source({});
    const dispose = mountSyncStatus(host, { workbench });
    const q = (testid: string) => host.querySelector<HTMLElement>(`[data-testid="${testid}"]`);
    expect(q('sync-status')!.getAttribute('role')).toBe('status');
    expect(q('sync-status')!.textContent).toBe('在线');
    expect(q('sync-checked-at')).toBeNull();
    const at = Date.now() - 60_000;
    workbench.set({ online: false, checkedAt: at });
    expect(q('sync-status')!.textContent).toBe('离线');
    expect(q('sync-checked-at')!.textContent).toContain('上次检查：');
    expect(q('sync-checked-at')!.dataset['checkedAt']).toBe(new Date(at).toISOString());
    dispose();
    expect(host.childElementCount).toBe(0);
    workbench.set({ online: true });
    expect(host.childElementCount).toBe(0);
  });
});
