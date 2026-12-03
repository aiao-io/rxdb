import { Window } from 'happy-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { describe as describeBranch, mountBranchChip } from './branch-chip.js';
import { carryRefusal } from './carry.js';
import type { SubmitOutcome } from './submit-command.js';
import type { SyncBranch, SyncMainAction } from './sync-workbench.js';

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
  it('内核发布了但芯片的内容没变：保留原节点（不打断焦点、悬停与正在进行的点击），内容变了才换', () => {
    const host = document.createElement('div');
    const { workbench, set } = kernel(local);
    mountBranchChip(host, { workbench });
    const before = host.querySelector('[data-testid="branch-chip"]');
    set({ ...local });
    expect(host.querySelector('[data-testid="branch-chip"]')).toBe(before);
    set({ ...local, unpushed: 3 });
    expect(host.querySelector('[data-testid="branch-chip"]')).not.toBe(before);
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
      // 新建分支查功能权限表（ADMIN-US-242）
      access: {
        feature: () =>
          canEdit ? ({ state: 'available' } as const) : ({ state: 'hidden', reason: 'missing-permission' } as const)
      }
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

  /** 会重绘的内核替身：切换分支的动作挂起，直到测试调用 `finish()`。 */
  function switching() {
    const listeners = new Set<() => void>();
    let finish: () => void = () => undefined;
    const controller = {
      snapshot: { earlier: { tasks: true } },
      branchMenu: () => [{ id: 'b', name: '调价', state: 'local', unpushed: 2, fetched: true }],
      switchBranch: vi.fn(
        () =>
          new Promise<void>(resolve => {
            finish = resolve;
          })
      ),
      failure: vi.fn(async () => undefined),
      ensureSaved: vi.fn()
    };
    const workbench = {
      state: { branch: local as SyncBranch | null, running: null },
      subscribe: (listener: () => void) => {
        listeners.add(listener);
        return () => void listeners.delete(listener);
      },
      controller: () => controller,
      access: { feature: () => ({ state: 'available' }) as const }
    };
    const set = (branch: SyncBranch | null) => {
      workbench.state = { branch, running: null };
      listeners.forEach(listener => listener());
    };
    const host = document.createElement('div');
    document.body.append(host);
    mountBranchChip(host, { workbench: workbench as never });
    host.querySelector<HTMLElement>('[data-testid="branch-chip"]')!.click();
    host.querySelector<HTMLElement>('[data-branch-id="trunk"]')!.click();
    return { host, set, finish: () => finish(), chip: () => host.querySelector('[data-testid="branch-chip"]') };
  }

  it('切换期间芯片消失又重绘、焦点落回页面：动作完成之后焦点回到芯片（AC#13）', async () => {
    const { set, finish, chip } = switching();
    // 切换中：位置未定时芯片不渲染，焦点随之落回页面
    set(null);
    set(trunk);
    expect(document.activeElement).not.toBe(chip());
    finish();
    await vi.waitFor(() => expect(document.activeElement).toBe(chip()));
  });

  it('切换期间用户把焦点移到了别处：动作完成之后不抢焦点', async () => {
    const { set, finish, chip } = switching();
    set(null);
    const elsewhere = document.createElement('button');
    document.body.append(elsewhere);
    elsewhere.focus();
    set(trunk);
    finish();
    await new Promise(resolve => setTimeout(resolve, 120));
    expect(document.activeElement).toBe(elsewhere);
    expect(document.activeElement).not.toBe(chip());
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

describe('新建分支：把已推送分支上的修改带过去（ADMIN-US-273）', () => {
  beforeEach(() => {
    const window = (globalThis as unknown as { document: Document }).document.defaultView as unknown as {
      HTMLDialogElement: { prototype: HTMLDialogElement };
    };
    window.HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
      this.setAttribute('open', '');
    };
  });
  const pushed: SyncBranch = { id: 'p', name: '乙', state: 'pushed', unpushed: 2, behind: 0 };
  /** 在已推送的分支上打开「新建分支…」对话框；`blocked` 是控制器给的停用原因。 */
  function dialogFor(blocked: string | null, createBranch: () => Promise<void> = async () => undefined) {
    const controller = {
      snapshot: { earlier: { tasks: false } },
      branchMenu: () => [],
      unsavedInput: false,
      carryBlocker: vi.fn(() => blocked),
      createBranch: vi.fn(createBranch),
      failure: vi.fn(async () => undefined),
      ensureSaved: vi.fn()
    };
    const workbench = {
      state: { branch: pushed, running: null },
      subscribe: () => () => undefined,
      controller: () => controller,
      access: { feature: () => ({ state: 'available' }) as const }
    };
    const host = document.createElement('div');
    document.body.append(host);
    mountBranchChip(host, { workbench: workbench as never });
    host.querySelector<HTMLElement>('[data-testid="branch-chip"]')!.click();
    host.querySelector<HTMLElement>('[data-testid="branch-new"]')!.click();
    const dialog = document.querySelector<HTMLDialogElement>('[data-testid="branch-dialog"]')!;
    dialog.querySelector<HTMLInputElement>('input[type="text"], input:not([type])')!.value = '调价';
    const radio = (mode: 'carry' | 'stay') =>
      dialog.querySelector<HTMLInputElement>(`[data-testid="branch-carry-${mode}"]`)!;
    const confirm = () => [...dialog.querySelectorAll('button')].find(node => node.textContent === '新建分支')!;
    return { controller, dialog, radio, confirm };
  }

  it('已推送的分支：「把这些修改带到新分支」可以选，确认后按带走交给控制器（AC#1）', async () => {
    const { controller, dialog, radio, confirm } = dialogFor(null);
    expect(dialog.textContent).toContain('当前有 2 项未推送的修改，选择怎么处理');
    expect(radio('carry').getAttribute('aria-disabled')).toBeNull();
    expect(confirm().disabled).toBe(true);
    radio('carry').click();
    expect(confirm().disabled).toBe(false);
    confirm().click();
    await vi.waitFor(() => expect(controller.createBranch).toHaveBeenCalledWith('调价', 'carry', 2));
    await vi.waitFor(() => expect(dialog.isConnected).toBe(false));
  });

  it('有存成了却没确认上传的版本：「带到新分支」停用、可聚焦并读出原因，只能选「留在原分支」（AC#5）', () => {
    const reason = '上次推送的结果尚未确认，先重试或确认上次推送';
    const { radio, confirm } = dialogFor(reason);
    const carry = radio('carry');
    expect(carry.getAttribute('aria-disabled')).toBe('true');
    expect(carry.getAttribute('aria-description')).toBe(reason);
    expect(carry.title).toBe(reason);
    expect(carry.disabled).toBe(false);
    carry.focus();
    expect(document.activeElement).toBe(carry);
    carry.click();
    expect(confirm().disabled).toBe(true);
    radio('stay').click();
    expect(confirm().disabled).toBe(false);
  });

  it('带不走：对话框保留，写明整组都没带走、逐项原因（记录名是用户内容）与出路；改选「留在原分支」后照常新建（AC#2～#4）', async () => {
    const refusal = carryRefusal([
      { kind: 'depends', entity: 'AssetCategory', recordId: 'a', name: '戊的分类' },
      { kind: 'field', entity: 'AssetCategory', recordId: 'b', name: '办公', label: '说明' }
    ]);
    let calls = 0;
    const { controller, dialog, radio, confirm } = dialogFor(null, async () => {
      if (calls++ === 0) throw refusal;
    });
    radio('carry').click();
    confirm().click();
    const note = await vi.waitFor(() => {
      const found = dialog.querySelector<HTMLElement>('[data-testid="branch-carry-problem"]');
      expect(found).not.toBeNull();
      return found!;
    });
    expect(note.textContent).toContain('这些修改都没有带走，仍留在原分支上');
    const items = [...note.querySelectorAll<HTMLElement>('[data-testid="branch-carry-problem-item"]')];
    expect(items.map(item => [item.dataset['kind'], item.dataset['recordId'], item.textContent])).toEqual([
      ['depends', 'a', '「戊的分类」的修改依赖本分支已推送的内容'],
      ['field', 'b', '「办公」的「说明」与本机主干不一致']
    ]);
    expect(items.map(item => item.querySelector('[data-user-content]')?.textContent)).toEqual(['戊的分类', '办公']);
    expect(note.textContent).toContain('可以留在原分支，之后用「更新分支」处理');
    expect(dialog.isConnected).toBe(true);
    expect(controller.failure).not.toHaveBeenCalled();
    radio('stay').click();
    confirm().click();
    await vi.waitFor(() => expect(controller.createBranch).toHaveBeenLastCalledWith('调价', 'stay', 2));
    await vi.waitFor(() => expect(dialog.isConnected).toBe(false));
  });
});

describe('分支菜单里的主动作（ADMIN-US-262）', () => {
  /** 带主动作的内核替身：快照里有分支与主动作，送审交回给定的去向。 */
  function withMainAction(mainAction: SyncMainAction | null) {
    const listeners = new Set<() => void>();
    const controller = {
      snapshot: { earlier: { tasks: false } },
      branchMenu: vi.fn(() => [{ id: 'b', name: '调价', state: 'pushed', unpushed: 0, fetched: true }]),
      failure: vi.fn(async () => undefined)
    };
    const workbench = {
      state: { branch: { ...local, state: 'pushed' as const, unpushed: 0 }, running: null, mainAction },
      subscribe: (listener: () => void) => {
        listeners.add(listener);
        return () => void listeners.delete(listener);
      },
      controller: () => controller,
      access: { feature: () => ({ state: 'available' }) as const },
      submit: vi.fn(async (): Promise<SubmitOutcome> => ({ kind: 'exists', prId: 'cr-9' }))
    };
    const navigate = vi.fn();
    const host = document.createElement('div');
    document.body.append(host);
    mountBranchChip(host, { workbench: workbench as never, navigate });
    host.querySelector<HTMLElement>('[data-testid="branch-chip"]')!.click();
    const item = () => host.querySelector<HTMLElement>('[data-testid="branch-main-action"]');
    return { host, workbench, navigate, item };
  }

  it('与「我的修改」页同一个判定：写明动作与说法，排在下拉末尾；点了收起下拉并执行，送审之后打开变更请求', async () => {
    const { host, workbench, navigate, item } = withMainAction({ action: 'submit', prId: null, disabledReason: null });
    expect(item()?.getAttribute('role')).toBe('menuitem');
    expect(item()?.dataset['action']).toBe('submit');
    expect(item()?.textContent).toBe('送审');
    const items = [...host.querySelectorAll('[role="menuitem"]')];
    expect(items.at(-1)).toBe(item());
    item()!.click();
    expect(host.querySelector('[data-testid="branch-menu"]')).toBeNull();
    await vi.waitFor(() => expect(navigate).toHaveBeenCalledWith('/changes/cr-9'));
    expect(workbench.submit).toHaveBeenCalledOnce();
  });

  it('停用时保留、可聚焦并写明原因与原因码，点了不执行；没有主动作时不出现', async () => {
    const offline = { code: 'offline' as const, reason: '当前离线', next: '联网后可用；不会排队，联网后需要再点一次' };
    const blocked = withMainAction({ action: 'push-and-submit', prId: null, disabledReason: offline });
    expect(blocked.item()?.getAttribute('aria-disabled')).toBe('true');
    expect(blocked.item()?.dataset['disabledReason']).toBe('offline');
    expect(blocked.item()?.getAttribute('aria-description')).toBe('当前离线。联网后可用；不会排队，联网后需要再点一次');
    blocked.item()!.click();
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(blocked.workbench.submit).not.toHaveBeenCalled();
    expect(withMainAction(null).item()).toBeNull();
  });
});
