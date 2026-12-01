import type { CommitChangeUnitContent } from '@aiao/rxdb-plugin-working-tree';
import { describe, expect, it, vi } from 'vitest';
import type { CollaborationController } from './controller.js';
import type { AuthSession } from './session.js';
import { ShellLocationSignal } from './shell-location.js';
import { SyncWorkbench, syncWorkbenchKeys, type SyncWorkbenchDependencies } from './sync-workbench.js';
import { MemoryTeamDatabase } from './team.testing.js';

const unit = (entityId: string): CommitChangeUnitContent => ({
  unitId: crypto.randomUUID(),
  transactionId: null,
  namespace: 'public',
  entity: 'Asset',
  entityId,
  operation: 'update',
  origin: 'local',
  patch: { name: entityId },
  inversePatch: { name: 'old' }
});

class FakeSession extends EventTarget {
  user: { id: string } | null = { id: 'u1' };
  online = true;
  expiresAt = Date.now() + 3_600_000;
  readonly guards = new Set<() => void>();
  guardLogout(check: () => void) {
    this.guards.add(check);
    return () => this.guards.delete(check);
  }
  databaseIdentityFor(subject: string) {
    return { subject };
  }
  switchTo(id: string | null) {
    this.user = id ? { id } : null;
    this.dispatchEvent(new Event('identity'));
  }
}

class FakeController extends EventTarget {
  online = true;
  user: { id: string } | null = { id: 'u1' };
  workspace: { teamId: string; appId: string; name: string } | null = null;
  task: { context: { taskId: string }; remoteHead: string; unpushed: number } | null = null;
  snapshot: { tasks: { id: string; head: string }[] } | null = null;
  database: MemoryTeamDatabase | undefined;
  pendingRequest: object | null = null;
  readonly sync = vi.fn(async () => undefined);
  readonly refresh = vi.fn(async () => undefined);
  readonly fetchRemote = vi.fn(async () => undefined);
  readonly failure = vi.fn(async () => undefined);
  readonly initialize = vi.fn(async () => undefined);
  readonly reconnect = vi.fn(async () => undefined);
  readonly dispose = vi.fn();
  readonly ensureSaved = vi.fn();
  changed() {
    this.dispatchEvent(new Event('change'));
  }
  pending() {
    return this.pendingRequest;
  }
  teamDatabase() {
    return this.database;
  }
}

function setup() {
  const session = new FakeSession();
  const controllers: FakeController[] = [];
  const storage = new Map<string, string>();
  const deps: SyncWorkbenchDependencies = {
    session: session as unknown as AuthSession,
    createController: () => {
      const controller = new FakeController();
      controllers.push(controller);
      return controller as unknown as CollaborationController;
    },
    storage: {
      get length() {
        return storage.size;
      },
      key: index => [...storage.keys()][index] ?? null,
      getItem: key => storage.get(key) ?? null,
      setItem: (key, value) => void storage.set(key, value),
      removeItem: key => void storage.delete(key)
    },
    events: new EventTarget(),
    schedule: callback => callback(),
    location: new ShellLocationSignal()
  };
  const workbench = new SyncWorkbench(deps);
  workbench.registerTeamDatabaseFactory((() => undefined) as never);
  return { session, controllers, workbench, location: deps.location! };
}

/** 进入一个空间并打开一个有 `entries` 条已保存修改的分支。 */
async function enterWithEdits(controller: FakeController, entries: string[], unpushed = 0) {
  controller.workspace = { teamId: 't1', appId: 'assets', name: '资产团队' };
  controller.database = new MemoryTeamDatabase({ userId: 'u1', teamId: 't1', appId: 'assets' });
  controller.database.branches.get('main')!.entries.push(...entries.map(unit));
  controller.task = { context: { taskId: 'task-1' }, remoteHead: 'remote-head', unpushed };
  controller.changed();
  await new Promise(resolve => setTimeout(resolve, 0));
}

describe('同步工作台内核（ADMIN-US-227）', () => {
  it('快照的键就是键清单，快照不可变', () => {
    const { workbench } = setup();
    expect(Object.keys(workbench.state)).toEqual([...syncWorkbenchKeys]);
    expect(Object.isFrozen(workbench.state)).toBe(true);
  });

  it('控制器只建一次、初始化一次，并接上退出拦截', () => {
    const { workbench, controllers, session } = setup();
    expect(workbench.controller()).toBe(workbench.controller());
    expect(controllers).toHaveLength(1);
    expect(controllers[0].initialize).toHaveBeenCalledOnce();
    expect(session.guards.size).toBe(1);
  });

  it('没有登记团队库工厂时取控制器报错', () => {
    const session = new FakeSession();
    const workbench = new SyncWorkbench({
      session: session as unknown as AuthSession,
      createController: vi.fn(),
      storage: localStorage,
      events: new EventTarget()
    });
    expect(() => workbench.controller()).toThrow(/factory/);
  });

  it('没有可推送的修改时推送被停用原因拦下：不发请求，轮次不变', async () => {
    const { workbench, controllers } = setup();
    workbench.controller();
    expect(workbench.state.pushDisabledReason?.code).toBe('nothing-to-push');
    await workbench.state.push();
    expect(controllers[0].sync).not.toHaveBeenCalled();
    expect(workbench.state.round).toBe(0);
  });

  it('↑N 取工作树条目数；有未上传版本时与这些版本改的记录合并去重', async () => {
    const { workbench, controllers } = setup();
    workbench.controller();
    await enterWithEdits(controllers[0], ['a', 'b', 'c']);
    expect(workbench.state.pushable).toBe(3);
    const database = controllers[0].database!;
    vi.spyOn(database.tree, 'exportCommits').mockResolvedValue({
      headCommitId: 'x',
      commits: [{ units: [unit('c'), unit('d')] } as never]
    });
    controllers[0].task = { ...controllers[0].task!, unpushed: 1 };
    controllers[0].changed();
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(workbench.state.pushable).toBe(4);
  });

  it('推送一轮：进行中两个命令都不可用；成功后轮次加一并写明数量', async () => {
    const { workbench, controllers } = setup();
    workbench.controller();
    await enterWithEdits(controllers[0], ['a', 'b']);
    let release!: () => void;
    controllers[0].sync.mockImplementation(
      () => new Promise<undefined>(resolve => (release = () => resolve(undefined)))
    );
    const pushing = workbench.state.push();
    expect(workbench.state.running).toBe('push');
    expect(workbench.state.pullDisabledReason?.code).toBe('running');
    expect(workbench.state.pushDisabledReason?.code).toBe('running');
    release();
    await pushing;
    expect(workbench.state.round).toBe(1);
    expect(workbench.state.running).toBeNull();
    expect(workbench.state.lastResult).toMatchObject({ round: 1, command: 'push', kind: 'success' });
    expect(workbench.state.lastResult?.message).toContain('2');
  });

  it('失败的一轮：先交给控制器的 failure()，轮次照样加一，结果写明原因与下一步', async () => {
    const { workbench, controllers } = setup();
    workbench.controller();
    await enterWithEdits(controllers[0], ['a']);
    controllers[0].refresh.mockRejectedValue(new Error('服务端出错'));
    await workbench.state.pull();
    expect(controllers[0].failure).toHaveBeenCalledOnce();
    expect(workbench.state.round).toBe(1);
    expect(workbench.state.lastResult).toMatchObject({ round: 1, command: 'pull', kind: 'failure' });
    expect(workbench.state.lastResult?.message).toContain('服务端出错');
    expect(workbench.state.pushable).toBe(1);
  });

  it('拉取：重读团队页，云端分支头与本机记录不同时再取远端版本', async () => {
    const { workbench, controllers } = setup();
    workbench.controller();
    await enterWithEdits(controllers[0], []);
    controllers[0].snapshot = { tasks: [{ id: 'task-1', head: 'remote-head' }] };
    await workbench.state.pull();
    expect(controllers[0].refresh).toHaveBeenCalledWith(true);
    expect(controllers[0].fetchRemote).not.toHaveBeenCalled();
    controllers[0].snapshot = { tasks: [{ id: 'task-1', head: 'newer-head' }] };
    await workbench.state.pull();
    expect(controllers[0].fetchRemote).toHaveBeenCalledOnce();
    expect(workbench.state.round).toBe(2);
  });

  it('离线时推送与拉取按「离线」停用；结果不确定的请求只停推送', async () => {
    const { workbench, controllers } = setup();
    workbench.controller();
    await enterWithEdits(controllers[0], ['a']);
    controllers[0].pendingRequest = {};
    controllers[0].changed();
    expect(workbench.state.pushDisabledReason?.code).toBe('pending-request');
    expect(workbench.state.pullDisabledReason).toBeNull();
    controllers[0].online = false;
    controllers[0].changed();
    expect(workbench.state.pushDisabledReason?.code).toBe('offline');
    expect(workbench.state.pullDisabledReason?.code).toBe('offline');
  });

  it('授权：未知时所有权限为否；已知时按快照给出权限与角色', async () => {
    const { workbench, controllers } = setup();
    workbench.controller();
    await enterWithEdits(controllers[0], ['a']);
    controllers[0].database!.grants = null;
    controllers[0].changed();
    expect(workbench.access).toMatchObject({ status: 'unknown', permissions: [], role: null });
    expect(workbench.state.pushDisabledReason?.code).toBe('grants-unknown');
    controllers[0].database!.grants = ['read', 'comment', 'review'];
    controllers[0].changed();
    expect(workbench.access).toMatchObject({ status: 'known', role: 'reviewer' });
    expect(workbench.access.can('review')).toBe(true);
    expect(workbench.state.pushDisabledReason?.code).toBe('no-edit');
  });

  it('同步中心开关：没有面板登记时什么也不做；登记后开合并通知面板；撤销登记后复位', () => {
    const { workbench } = setup();
    workbench.state.toggleCenter();
    expect(workbench.state.centerOpen).toBe(false);
    const setOpen = vi.fn();
    const unregister = workbench.registerCenterPanel({ id: 'panel', setOpen });
    workbench.state.toggleCenter();
    expect(workbench.state.centerOpen).toBe(true);
    expect(setOpen).toHaveBeenLastCalledWith(true);
    unregister();
    expect(workbench.state.centerOpen).toBe(false);
    expect(workbench.centerPanel).toBeUndefined();
  });

  it('外壳的位置信号跟随当前空间与角色，离开空间与换账号后回到本机数据', async () => {
    const { workbench, controllers, location, session } = setup();
    workbench.controller();
    expect(location.value).toEqual({ kind: 'local' });
    await enterWithEdits(controllers[0], []);
    expect(location.value).toEqual({
      kind: 'space',
      teamId: 't1',
      appId: 'assets',
      name: '资产团队',
      role: 'custom',
      loading: false
    });
    controllers[0].database!.grants = ['read', 'edit', 'comment'];
    controllers[0].changed();
    expect(location.value).toMatchObject({ kind: 'space', role: 'editor' });
    session.switchTo('u2');
    expect(location.value).toEqual({ kind: 'local' });
  });

  it('需要处理条目跟随当前空间，按 用户 × 空间 读出', async () => {
    const { workbench, controllers } = setup();
    workbench.controller();
    await enterWithEdits(controllers[0], []);
    expect(workbench.state.attention).toEqual([]);
  });

  it('换账号：关闭控制器、清空快照（轮次与结果归零），迟到的结果不改新账号的状态', async () => {
    const { workbench, controllers, session } = setup();
    workbench.controller();
    await enterWithEdits(controllers[0], ['a']);
    let release!: () => void;
    controllers[0].sync.mockImplementation(
      () => new Promise<undefined>(resolve => (release = () => resolve(undefined)))
    );
    const pushing = workbench.state.push();
    session.switchTo('u2');
    expect(controllers[0].dispose).toHaveBeenCalledOnce();
    expect(workbench.state).toMatchObject({ space: null, round: 0, running: null, lastResult: null, pushable: 0 });
    release();
    await pushing;
    expect(workbench.state).toMatchObject({ round: 0, lastResult: null });
    expect(session.guards.size).toBe(0);
    workbench.controller();
    expect(controllers).toHaveLength(2);
  });
});
