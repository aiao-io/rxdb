import { Window } from 'happy-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mountShellLocation, shellLocationLabel, ShellLocationSignal, showsSyncGroup } from './shell-location.js';

let window: Window;
beforeEach(() => {
  window = new Window();
  vi.stubGlobal('document', window.document);
});
afterEach(() => vi.unstubAllGlobals());

const space = {
  kind: 'space' as const,
  teamId: 't1',
  appId: 'assets',
  name: '资产团队',
  role: 'editor' as const,
  permissions: ['read', 'edit', 'comment'],
  loading: false
};

describe('外壳的位置信号（ADMIN-US-227）', () => {
  it('起始是本机数据；写入相同的位置不通知', () => {
    const signal = new ShellLocationSignal();
    const listener = vi.fn();
    signal.subscribe(listener);
    expect(signal.value).toEqual({ kind: 'local' });
    signal.set({ kind: 'local' });
    expect(listener).not.toHaveBeenCalled();
    signal.set(space);
    signal.set({ ...space });
    expect(listener).toHaveBeenCalledOnce();
    signal.set({ ...space, role: null });
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it('显示文字：本机数据（未同步）或空间名；载入中的空间不挂同步组', () => {
    expect(shellLocationLabel({ kind: 'local' })).toBe('本机数据（未同步）');
    expect(shellLocationLabel(space)).toBe('资产团队');
    expect(showsSyncGroup({ kind: 'local' })).toBe(false);
    expect(showsSyncGroup(space)).toBe(true);
    expect(showsSyncGroup({ ...space, loading: true })).toBe(false);
  });

  it('位置标识跟随信号重绘，卸载后清空', () => {
    const signal = new ShellLocationSignal();
    const host = document.createElement('div');
    const dispose = mountShellLocation(host as unknown as HTMLElement, { signal });
    const label = () => host.querySelector('[data-testid="shell-location"]')?.textContent;
    expect(label()).toBe('本机数据（未同步）');
    signal.set(space);
    expect(label()).toBe('资产团队');
    dispose();
    expect(host.childElementCount).toBe(0);
  });
});
