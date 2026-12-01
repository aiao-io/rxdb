import { describe, expect, it, vi } from 'vitest';
import { ShellLocationSignal } from './shell-location.js';
import { mountSyncSlot, type SyncSlotModule } from './sync-slot.js';

const space = {
  kind: 'space' as const,
  teamId: 't',
  appId: 'a',
  name: '资产团队',
  role: null,
  permissions: [],
  loading: false
};
const flush = () => new Promise(resolve => setTimeout(resolve, 0));

function setup() {
  const signal = new ShellLocationSignal();
  const unmountGroup = vi.fn();
  const module: SyncSlotModule = {
    mountSyncGroup: vi.fn(() => unmountGroup),
    defaultSyncWorkbench: vi.fn(() => ({}) as never)
  };
  const load = vi.fn(async () => module);
  const host = {} as HTMLElement;
  const dispose = mountSyncSlot(host, { signal, load });
  return { signal, module, load, unmountGroup, dispose };
}

describe('同步组槽位（ADMIN-US-227）', () => {
  it('本机数据时不导入主入口、不挂同步组', async () => {
    const { load } = setup();
    await flush();
    expect(load).not.toHaveBeenCalled();
  });

  it('进入空间后才导入并挂上；回到本机数据时卸载', async () => {
    const { signal, load, module, unmountGroup } = setup();
    signal.set(space);
    await flush();
    expect(load).toHaveBeenCalledOnce();
    expect(module.mountSyncGroup).toHaveBeenCalledOnce();
    signal.set({ ...space, role: 'editor' });
    await flush();
    expect(module.mountSyncGroup).toHaveBeenCalledOnce();
    signal.set({ kind: 'local' });
    expect(unmountGroup).toHaveBeenCalledOnce();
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

  it('卸载槽位时卸载同步组，之后位置变化不再挂', async () => {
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
