import { Window } from 'happy-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { describe as describeBranch, mountBranchChip } from './branch-chip.js';
import type { SyncBranch } from './sync-workbench.js';

let window: Window;
beforeEach(() => {
  window = new Window();
  for (const name of ['document', 'HTMLElement', 'Node', 'SVGElement', 'KeyboardEvent'] as const)
    vi.stubGlobal(name, window[name]);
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

describe('芯片下拉（ADMIN-US-249 阶段 B、C）', () => {
  /** 带控制器的内核替身：下拉读分支清单，动作交给控制器。 */
  function withController(branch: SyncBranch, running: string | null = null, canEdit = true) {
    const controller = {
      snapshot: { earlier: { tasks: true } },
      branchMenu: vi.fn(() => [
        { id: 'b', name: '调价', state: 'local', unpushed: 2, fetched: true },
        { id: 'd', name: '丁', state: 'pushed', unpushed: 0, fetched: false },
        { id: 'c', name: '丙', state: 'merged', unpushed: 0, fetched: true }
      ]),
      switchBranch: vi.fn(async () => undefined),
      renameBranch: vi.fn(async (name: string) => {
        if (name === '盘点') throw Object.assign(new Error('与我已有的分支重名'), { code: 'conflict' });
      }),
      createBranch: vi.fn(async () => undefined),
      loadEarlierTasks: vi.fn(async () => undefined),
      failure: vi.fn(async () => undefined),
      unsavedInput: false,
      ensureSaved: vi.fn(function ensureSaved(this: { unsavedInput: boolean }) {
        if (this.unsavedInput)
          throw Object.assign(new Error('先在编辑界面里保存或取消未保存的输入'), { code: 'unsaved' });
      })
    };
    const workbench = {
      state: { branch, running },
      subscribe: () => () => undefined,
      controller: () => controller,
      access: { can: () => canEdit }
    };
    const host = document.createElement('div');
    document.body.append(host);
    mountBranchChip(host, { workbench: workbench as never });
    const open = () => host.querySelector<HTMLElement>('[data-testid="branch-chip"]')!.click();
    return { host, controller, open };
  }
  beforeEach(() => {
    const window = (globalThis as unknown as { document: Document }).document.defaultView as unknown as {
      HTMLDialogElement: { prototype: HTMLDialogElement };
    };
    window.HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
      this.setAttribute('open', '');
    };
  });

  it('有未保存的输入时「新建分支…」不打开对话框：交给控制器提示，焦点回到打开着的表单（AC#19）', async () => {
    const { host, controller, open } = withController(local);
    const form = document.createElement('div');
    form.setAttribute('role', 'dialog');
    const input = document.createElement('input');
    form.append(input);
    document.body.append(form);
    controller.unsavedInput = true;
    open();
    host.querySelector<HTMLElement>('[data-testid="branch-new"]')!.click();
    await vi.waitFor(() =>
      expect(controller.failure).toHaveBeenCalledWith(expect.objectContaining({ code: 'unsaved' }))
    );
    expect(document.querySelector('[data-testid="branch-dialog"]')).toBeNull();
    expect(controller.createBranch).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(input);
    form.remove();
  });

  it('下拉第一行是完整描述；列出主干、我的分支（状态、未推送数、未取回）、已合并分组、加载更早、新建与改名；当前位置有标记', () => {
    const { host, open } = withController(local);
    open();
    expect(host.querySelector('[data-testid="branch-chip"]')?.getAttribute('aria-expanded')).toBe('true');
    const menu = host.querySelector<HTMLElement>('[data-testid="branch-menu"]')!;
    expect(menu.getAttribute('role')).toBe('menu');
    expect(menu.querySelector('.menu-title')?.textContent).toBe(describeBranch(local));
    const items = [...menu.querySelectorAll<HTMLElement>('[data-testid="branch-menu-item"]')];
    expect(items.map(item => item.textContent)).toEqual([
      '主干',
      '调价 · 仅在此设备 · 未推送 2',
      '丁 · 已推送 · 未取回',
      '丙 · 已合并'
    ]);
    expect(items[1]!.getAttribute('aria-current')).toBe('true');
    expect(items[3]!.getAttribute('aria-disabled')).toBe('true');
    expect(menu.querySelector('[data-testid="branch-earlier"]')).not.toBeNull();
    expect(menu.querySelector('[data-testid="branch-new"]')).not.toBeNull();
    expect(menu.querySelector('[data-testid="branch-rename"]')).not.toBeNull();
    // 焦点落在第一项上，方向键移动，Esc 收起、焦点回到芯片
    expect(document.activeElement).toBe(items[0]);
    menu.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    expect(document.activeElement).toBe(items[1]);
    menu.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(host.querySelector('[data-testid="branch-menu"]')).toBeNull();
    expect(document.activeElement).toBe(host.querySelector('[data-testid="branch-chip"]'));
  });

  it('选一项就切换（离开的分支带上当前的未推送数）；推送进行中时切换、新建与改名停用、可聚焦并写明原因（AC#13、AC#18）', async () => {
    const { host, controller, open } = withController(local);
    open();
    host.querySelector<HTMLElement>('[data-branch-id="d"]')!.click();
    await vi.waitFor(() => expect(controller.switchBranch).toHaveBeenCalledWith('d', 2));
    const busy = withController(local, 'push');
    busy.open();
    const trunk = busy.host.querySelector<HTMLElement>('[data-branch-id="trunk"]')!;
    expect(trunk.getAttribute('aria-disabled')).toBe('true');
    expect(trunk.title).toBe('正在推送，结束后可以切换分支');
    trunk.click();
    expect(busy.controller.switchBranch).not.toHaveBeenCalled();
    expect(busy.host.querySelector('[data-testid="branch-new"]')?.getAttribute('aria-disabled')).toBe('true');
  });

  it('改名：重名时在对话框里写明原因、对话框保留；没有编辑权时没有新建入口；主干位置没有改名入口（AC#4、AC#11）', async () => {
    const { host, controller, open } = withController(local);
    open();
    host.querySelector<HTMLElement>('[data-testid="branch-rename"]')!.click();
    const dialog = await vi.waitFor(() => document.querySelector<HTMLDialogElement>('[data-testid="branch-dialog"]')!);
    dialog.querySelector<HTMLInputElement>('input')!.value = '盘点';
    [...dialog.querySelectorAll('button')].find(node => node.textContent === '保存名称')!.click();
    await vi.waitFor(() => expect(dialog.textContent).toContain('与我已有的分支重名'));
    expect(dialog.isConnected).toBe(true);
    expect(controller.renameBranch).toHaveBeenCalledWith('盘点');
    const viewer = withController(trunk, null, false);
    viewer.open();
    expect(viewer.host.querySelector('[data-testid="branch-new"]')).toBeNull();
    expect(viewer.host.querySelector('[data-testid="branch-rename"]')).toBeNull();
  });
});
