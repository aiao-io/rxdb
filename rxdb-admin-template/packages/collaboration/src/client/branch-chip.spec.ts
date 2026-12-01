import { Window } from 'happy-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { describe as describeBranch, mountBranchChip } from './branch-chip.js';
import type { SyncBranch } from './sync-workbench.js';

let window: Window;
beforeEach(() => {
  window = new Window();
  for (const name of ['document', 'HTMLElement', 'Node', 'SVGElement'] as const) vi.stubGlobal(name, window[name]);
});
afterEach(() => vi.unstubAllGlobals());

/** 内核替身：只有芯片读的 `state.branch` 与订阅。 */
function kernel(branch: SyncBranch | null) {
  const listeners = new Set<() => void>();
  const workbench = {
    state: { branch } as { branch: SyncBranch | null },
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    }
  };
  const set = (next: SyncBranch | null) => {
    workbench.state = { branch: next };
    listeners.forEach(listener => listener());
  };
  return { workbench: workbench as never, set, listeners };
}

const trunk: SyncBranch = { id: 'w', name: '', state: 'trunk', unpushed: 0, behind: 0 };
const local: SyncBranch = { id: 'b', name: '调价', state: 'local', unpushed: 2, behind: 1 };

describe('顶栏分支芯片（ADMIN-US-249）', () => {
  it('主干位置：只写「主干」，不带数字，读屏读出当前位置是主干', () => {
    const host = document.createElement('div');
    mountBranchChip(host, kernel(trunk));
    const chip = host.querySelector<HTMLElement>('[data-testid="branch-chip"]')!;
    expect(chip.dataset['branchState']).toBe('trunk');
    expect(chip.textContent).toBe('主干');
    expect(chip.getAttribute('aria-label')).toBe('当前位置：主干');
    expect(host.querySelector('[data-testid="branch-chip-unpushed"]')).toBeNull();
  });

  it('分支：名称、状态与为 0 以外的数字都用文字写出；可访问名称与悬停提示带单位（AC#3）', () => {
    const host = document.createElement('div');
    mountBranchChip(host, kernel(local));
    const chip = host.querySelector<HTMLElement>('[data-testid="branch-chip"]')!;
    expect(chip.dataset['branchState']).toBe('local');
    expect(chip.textContent).toBe('分支：调价 · 仅在此设备 · 未推送 2 · 落后 1');
    const full = '分支：调价 · 仅在此设备 · 未推送 2 条记录 · 落后 1 个主干版本';
    expect(chip.getAttribute('aria-label')).toBe(full);
    expect(chip.title).toBe(full);
    expect(describeBranch(local)).toBe(full);
    expect(host.querySelector('[data-testid="branch-chip-unpushed"]')?.textContent).toBe(' · 未推送 2');
    expect(host.querySelector('[data-testid="branch-chip-behind"]')?.textContent).toBe(' · 落后 1');
  });

  it('随内核变化重绘；不在空间里（没有位置）不渲染；卸载后不再订阅', () => {
    const host = document.createElement('div');
    const { workbench, set, listeners } = kernel(null);
    const dispose = mountBranchChip(host, { workbench });
    expect(host.children).toHaveLength(0);
    set({ ...local, unpushed: 0, behind: 0, state: 'pushed' });
    expect(host.textContent).toBe('分支：调价 · 已推送');
    dispose();
    expect(listeners.size).toBe(0);
    expect(host.children).toHaveLength(0);
  });
});
