import { Window } from 'happy-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ShellLocationSignal } from './shell-location.js';
import { mountBranchSlot, mountStatusSlot, mountSyncSlot, type SyncSlotModule } from './sync-slot.js';

const space = {
  kind: 'space' as const,
  teamId: 't',
  appId: 'a',
  name: '工作台',
  role: null,
  permissions: [],
  loading: false
};
const flush = () => new Promise(resolve => setTimeout(resolve, 0));
beforeEach(() => vi.stubGlobal('document', new Window().document));
afterEach(() => vi.unstubAllGlobals());

function setup(mount: typeof mountSyncSlot = mountSyncSlot) {
  const signal = new ShellLocationSignal();
  const unmountGroup = vi.fn();
  const unmountChip = vi.fn();
  const unmountStatus = vi.fn();
  const module: SyncSlotModule = {
    mountSyncGroup: vi.fn(() => unmountGroup),
    mountBranchChip: vi.fn(() => unmountChip),
    mountSyncStatus: vi.fn(() => unmountStatus),
    defaultSyncWorkbench: vi.fn(() => ({}) as never)
  };
  const load = vi.fn(async () => module);
  const host = document.createElement('div') as unknown as HTMLElement;
  const navigate = vi.fn();
  const dispose = mount(host, { signal, load, navigate });
  return { signal, module, load, navigate, unmountGroup, unmountChip, unmountStatus, host, dispose };
}

describe('同步部件的槽位（ADMIN-US-227；ADMIN-US-249 候选阶段 D：分支与状态进底部状态栏）', () => {
  it('本机数据时不导入主入口、不挂部件', async () => {
    const { load } = setup();
    await flush();
    expect(load).not.toHaveBeenCalled();
  });

  it('顶栏槽位只挂同步组：进入工作台后才导入并挂上，回到本机数据时卸载', async () => {
    const { signal, load, module, unmountGroup, host } = setup();
    signal.set(space);
    await flush();
    expect(load).toHaveBeenCalledOnce();
    expect(module.mountSyncGroup).toHaveBeenCalledOnce();
    expect(module.mountBranchChip).not.toHaveBeenCalled();
    const [groupHost] = vi.mocked(module.mountSyncGroup).mock.calls[0]!;
    expect([...host.children]).toEqual([groupHost]);
    signal.set({ ...space, role: 'editor' });
    await flush();
    expect(module.mountSyncGroup).toHaveBeenCalledOnce();
    signal.set({ kind: 'local' });
    expect(unmountGroup).toHaveBeenCalledOnce();
    expect(host.children).toHaveLength(0);
  });

  it('状态栏左侧槽位挂分支芯片，右侧槽位挂状态标识与上次检查时间；同样只在工作台里', async () => {
    const branch = setup(mountBranchSlot);
    const status = setup(mountStatusSlot);
    for (const slot of [branch, status]) slot.signal.set(space);
    await flush();
    expect(branch.module.mountBranchChip).toHaveBeenCalledOnce();
    // 分支菜单里的主动作（ADMIN-US-262）打开变更请求页要用应用的导航
    expect(vi.mocked(branch.module.mountBranchChip).mock.calls[0]![1].navigate).toBe(branch.navigate);
    expect(branch.module.mountSyncGroup).not.toHaveBeenCalled();
    expect(status.module.mountSyncStatus).toHaveBeenCalledOnce();
    expect(status.module.mountBranchChip).not.toHaveBeenCalled();
    for (const slot of [branch, status]) slot.signal.set({ kind: 'local' });
    expect(branch.unmountChip).toHaveBeenCalledOnce();
    expect(status.unmountStatus).toHaveBeenCalledOnce();
  });

  it('首次载入期间（载入中）不挂；导入回来时位置已变就不挂', async () => {
    const { signal, module } = setup();
    signal.set({ ...space, loading: true });
    await flush();
    expect(module.mountSyncGroup).not.toHaveBeenCalled();
    signal.set(space);
    signal.set({ kind: 'local' });
    await flush();
    expect(module.mountSyncGroup).not.toHaveBeenCalled();
  });

  it('卸载槽位时卸载部件，之后位置变化不再挂', async () => {
    const { signal, module, unmountGroup, dispose } = setup();
    signal.set(space);
    await flush();
    dispose();
    expect(unmountGroup).toHaveBeenCalledOnce();
    signal.set({ kind: 'local' });
    signal.set(space);
    await flush();
    expect(module.mountSyncGroup).toHaveBeenCalledOnce();
  });
});
