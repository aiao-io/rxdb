import type { CommitChangeUnitContent } from '@aiao/rxdb-plugin-working-tree';
import { describe, expect, it, vi } from 'vitest';
import { CollaborationError, type PullRequest } from '../model.js';
import type { CollaborationController } from './controller.js';
import type { PendingRequest } from './pending-requests.js';
import type { PulledVersion, PullSummary } from './pull-summary.js';
import type { PushConfirmInput } from './push-confirm.js';
import type { AuthSession } from './session.js';
import { ShellLocationSignal } from './shell-location.js';
import { SyncWorkbench, syncActionOf, syncWorkbenchKeys, type SyncWorkbenchDependencies } from './sync-workbench.js';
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
  readonly signOut = vi.fn();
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

/**
 * 拉取摘要的替身：n 个合并版本（新的在前），作者是当前账号；`kind` 默认是升级前的双父合并版本，
 * `normal` 是压缩合并写下的单父版本（ADMIN-US-275）。
 */
function pulled(count: number, kind: PulledVersion['kind'] = 'merge'): PullSummary {
  const versions = Array.from({ length: count }, (_, index) => ({
    id: `v${index}`,
    parentId: index ? `v${index - 1}` : null,
    kind,
    message: `Merge 标题 v${index}`,
    authorId: 'u1',
    createdAt: Date.UTC(2026, 11, 1, 10, index)
  })).reverse();
  return { versions, added: count ? 2 : 0, modified: count ? 1 : 0, removed: 0, updated: new Map() };
}

class FakeController extends EventTarget {
  online = true;
  user: { id: string; email: string } | null = { id: 'u1', email: 'u1@example.com' };
  workspace: { teamId: string; appId: string; name: string } | null = null;
  task: {
    context: { taskId: string };
    name: string;
    remoteHead: string;
    unpushed: number;
    nameSource?: 'unnamed' | 'system' | 'user';
    registered?: boolean;
    behind?: number;
    commits?: { id: string }[];
    uploads?: { operationId: string }[];
  } | null = null;
  snapshot: {
    tasks: { id: string; head: string }[];
    prs: Pick<PullRequest, 'taskId' | 'status'>[];
    members?: { id: string; email: string }[];
  } | null = null;
  database: MemoryTeamDatabase | undefined;
  /** 本机的待确认请求（ADMIN-US-232） */
  requests: PendingRequest[] = [];
  expired = false;
  /** 云端分支上的新版本（分叉条目写明它的作者与时间） */
  readonly reader = {
    history: vi.fn(async () => ({
      commits: [
        {
          id: 'newer-head',
          parentIds: ['remote-head'],
          kind: 'normal',
          authorId: 'u2',
          message: '另一台设备的版本',
          createdAt: '2026-12-01T10:00:00.000Z'
        }
      ],
      nextBefore: null
    }))
  };
  readonly fork = vi.fn<(name: string) => Promise<void>>(async () => undefined);
  readonly discardAndFollow = vi.fn(async () => undefined);
  readonly confirmRequest = vi.fn<(operationId: string) => Promise<'accepted' | 'missing'>>(async () => 'accepted');
  readonly retryRequest = vi.fn<(operationId: string) => Promise<void>>(async () => undefined);
  readonly resendRequest = vi.fn<(operationId: string) => Promise<void>>(async () => undefined);
  readonly abandonRequest = vi.fn<(operationId: string) => void>();
  readonly commitConfirmed = vi.fn<(message: string, captured: unknown) => Promise<string>>(async () => 'committed');
  readonly uploadVersions = vi.fn<(confirmExpired?: boolean) => Promise<void>>(async () => {
    if (this.task) this.task = { ...this.task, remoteHead: 'pushed-head', unpushed: 0 };
  });
  readonly refresh = vi.fn(async () => undefined);
  readonly fetchRemote = vi.fn(async (): Promise<void> => undefined);
  readonly remoteAhead = vi.fn(async () => 1);
  readonly pullMain = vi.fn(async (): Promise<PullSummary> => pulled(0));
  readonly pendingMain = vi.fn(async (): Promise<number | null> => null);
  readonly localMainHead = vi.fn(() => 'local-main');
  readonly failure = vi.fn(async () => undefined);
  readonly initialize = vi.fn(async () => undefined);
  readonly reconnect = vi.fn(async () => undefined);
  readonly dispose = vi.fn();
  readonly ensureSaved = vi.fn();
  readonly settleName = vi.fn(async () => undefined);
  changed() {
    this.dispatchEvent(new Event('change'));
  }
  pendingRequests() {
    return this.requests;
  }
  uploadExpired() {
    return this.expired;
  }
  schema() {
    return undefined;
  }
  teamDatabase() {
    return this.database;
  }
}

function setup(overrides: Partial<SyncWorkbenchDependencies> = {}) {
  const session = new FakeSession();
  const confirmPush = vi.fn<(input: PushConfirmInput) => Promise<{ message: string } | null>>(async () => ({
    message: '调整报价'
  }));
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
    location: new ShellLocationSignal(),
    confirmPush,
    ...overrides
  };
  const workbench = new SyncWorkbench(deps);
  workbench.registerTeamDatabaseFactory((() => undefined) as never);
  return { session, controllers, workbench, location: deps.location!, confirmPush };
}

/** 进入一个空间并打开一个有 `entries` 条已保存修改的分支。 */
async function enterWithEdits(controller: FakeController, entries: string[], unpushed = 0) {
  controller.workspace = { teamId: 't1', appId: 'assets', name: '资产团队' };
  controller.database = new MemoryTeamDatabase({ userId: 'u1', teamId: 't1', appId: 'assets' });
  controller.database.branches.get('main')!.entries.push(...entries.map(unit));
  controller.task = {
    context: { taskId: 'task-1' },
    name: '调价',
    remoteHead: 'remote-head',
    unpushed,
    commits: [],
    uploads: []
  };
  controller.changed();
  await new Promise(resolve => setTimeout(resolve, 0));
}

/** 一条待确认请求（ADMIN-US-232）。 */
function request(operationId: string, type: string, branchId: string | null, createdAt = Date.now()): PendingRequest {
  return {
    operationId,
    type,
    branchId,
    branchName: branchId ? '调价' : null,
    createdAt,
    command: type === 'upload' ? null : { type },
    range: type === 'upload' ? { expectedHead: 'remote-head', head: 'local-1' } : null,
    code: 'unavailable',
    missing: false
  };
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
    expect(controllers[0].commitConfirmed).not.toHaveBeenCalled();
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

  it('↓N：空间里云端主干头或本机主干头变了才重算一次；读不出来时保留上一次的值（ADMIN-US-230 AC#1）', async () => {
    const { workbench, controllers } = setup();
    workbench.controller();
    const controller = controllers[0];
    controller.pendingMain.mockResolvedValue(2);
    controller.workspace = { teamId: 't1', appId: 'assets', name: '资产团队' };
    controller.snapshot = { tasks: [], prs: [], head: 'cloud-1' } as never;
    controller.changed();
    await vi.waitFor(() => expect(workbench.state.pullable).toBe(2));
    controller.changed();
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(controller.pendingMain).toHaveBeenCalledOnce();
    controller.pendingMain.mockRejectedValueOnce(new Error('offline'));
    controller.snapshot = { tasks: [], prs: [], head: 'cloud-2' } as never;
    controller.changed();
    await vi.waitFor(() => expect(controller.pendingMain).toHaveBeenCalledTimes(2));
    expect(workbench.state.pullable).toBe(2);
  });

  it('↓N 的上次检查时间：取得时记下；离线时不去服务端、保留上次的数值与时间；换空间时清掉；拉取本身也算一次检查（ADMIN-US-230 AC#6、AC#12）', async () => {
    let now = 1000;
    const { workbench, controllers } = setup({ now: () => now });
    workbench.controller();
    const controller = controllers[0];
    controller.pendingMain.mockResolvedValue(2);
    controller.workspace = { teamId: 't1', appId: 'assets', name: '资产团队' };
    controller.snapshot = { tasks: [], prs: [], head: 'cloud-1' } as never;
    controller.changed();
    await vi.waitFor(() => expect(workbench.state).toMatchObject({ pullable: 2, checkedAt: 1000 }));
    now = 2000;
    controller.online = false;
    controller.snapshot = { tasks: [], prs: [], head: 'cloud-2' } as never;
    controller.changed();
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(controller.pendingMain).toHaveBeenCalledOnce();
    expect(workbench.state).toMatchObject({ pullable: 2, checkedAt: 1000 });
    // 换到另一个空间：上一个空间的数值不留，等新空间算出来
    controller.online = true;
    controller.pendingMain.mockResolvedValue(0);
    controller.workspace = { teamId: 't2', appId: 'assets', name: '另一个空间' };
    controller.changed();
    await vi.waitFor(() => expect(workbench.state).toMatchObject({ pullable: 0, checkedAt: 2000 }));
    now = 3000;
    await enterWithEdits(controller, []);
    await workbench.state.pull();
    expect(workbench.state.checkedAt).toBe(3000);
  });

  it('快照的 branch：未命名是主干；已命名未登记是仅在此设备；已登记的按变更请求是已推送、审核中或已合并；未推送与 ↑N 同口径（ADMIN-US-249）', async () => {
    const { workbench, controllers } = setup();
    workbench.controller();
    const controller = controllers[0];
    await enterWithEdits(controller, ['a', 'b']);
    const base = { context: { taskId: 'task-1' }, name: '调价', remoteHead: 'r', unpushed: 0, behind: 1, uploads: [] };
    const branch = async (task: NonNullable<FakeController['task']>, prs: { status: PullRequest['status'] }[] = []) => {
      controller.task = task;
      controller.snapshot = { tasks: [], prs: prs.map(pr => ({ taskId: 'task-1', status: pr.status })) };
      controller.changed();
      await new Promise(resolve => setTimeout(resolve, 0));
      return workbench.state.branch;
    };
    expect(await branch({ ...base, name: '', nameSource: 'unnamed', registered: false })).toEqual({
      id: 'task-1',
      name: '',
      state: 'trunk',
      unpushed: 0,
      behind: 0
    });
    expect(await branch({ ...base, nameSource: 'system', registered: false })).toEqual({
      id: 'task-1',
      name: '调价',
      state: 'local',
      unpushed: 2,
      behind: 1
    });
    expect((await branch({ ...base, nameSource: 'user', registered: true }))?.state).toBe('pushed');
    expect((await branch({ ...base, nameSource: 'user', registered: true }, [{ status: 'draft' }]))?.state).toBe(
      'pushed'
    );
    expect((await branch({ ...base, nameSource: 'user', registered: true }, [{ status: 'review' }]))?.state).toBe(
      'in-review'
    );
    expect((await branch({ ...base, nameSource: 'user', registered: true }, [{ status: 'merged' }]))?.state).toBe(
      'merged'
    );
    // 分支已合并：推送按「分支已合并」停用并写明出路（ADMIN-US-249 AC#17），拉取不受影响
    expect(workbench.state.pushDisabledReason?.code).toBe('branch-closed');
    expect(workbench.state.pullDisabledReason).toBeNull();
    expect((await branch({ ...base, nameSource: 'user', registered: true }, [{ status: 'review' }]))?.state).toBe(
      'in-review'
    );
    expect(workbench.state.pushDisabledReason).toBeNull();
  });

  it('推送一轮：确认后按打开时的捕获位存版本再上传；进行中两个命令都不可用；成功后清撤销栈、轮次加一并写明下一步', async () => {
    const { workbench, controllers, confirmPush } = setup();
    workbench.controller();
    await enterWithEdits(controllers[0], ['a', 'b']);
    let release!: () => void;
    controllers[0].uploadVersions.mockImplementation(
      () =>
        new Promise<undefined>(resolve => {
          release = () => {
            controllers[0].task = { ...controllers[0].task!, remoteHead: 'pushed-head', unpushed: 0 };
            resolve(undefined);
          };
        })
    );
    const pushing = workbench.state.push();
    await vi.waitFor(() => expect(workbench.state.running).toBe('push'));
    expect(confirmPush.mock.calls[0][0]).toMatchObject({ branchName: '调价', messageLocked: false, expired: false });
    expect(confirmPush.mock.calls[0][0].rows.map(row => row.recordId)).toEqual(['a', 'b']);
    expect(controllers[0].commitConfirmed).toHaveBeenCalledWith('调整报价', expect.objectContaining({ entryCount: 2 }));
    expect(workbench.state.pullDisabledReason?.code).toBe('running');
    expect(workbench.state.pushDisabledReason?.code).toBe('running');
    release();
    await pushing;
    expect(workbench.state.round).toBe(1);
    expect(workbench.state.running).toBeNull();
    expect(workbench.state.lastResult).toMatchObject({
      round: 1,
      command: 'push',
      kind: 'success',
      branchHead: 'pushed-head'
    });
    expect(workbench.state.lastResult?.message).toBe('已推送 2 项到分支「调价」，主干未变。下一步：创建变更请求');
    expect(controllers[0].database!.sessionResets).toBe(1);
  });

  it('分支已有进行中的变更请求：结果写明变更请求已指向新版本、合并预览要重新生成', async () => {
    const { workbench, controllers } = setup();
    workbench.controller();
    await enterWithEdits(controllers[0], ['a']);
    controllers[0].snapshot = { tasks: [], prs: [{ taskId: 'task-1', status: 'review' }] };
    await workbench.state.push();
    expect(workbench.state.lastResult?.message).toContain('变更请求已指向新版本，合并预览需要重新生成');
  });

  it('取消确认条：不存版本、不上传，轮次与 ↑N 不变', async () => {
    const { workbench, controllers, confirmPush } = setup();
    workbench.controller();
    await enterWithEdits(controllers[0], ['a', 'b', 'c']);
    confirmPush.mockResolvedValueOnce(null);
    await workbench.state.push();
    expect(confirmPush).toHaveBeenCalledOnce();
    expect(controllers[0].commitConfirmed).not.toHaveBeenCalled();
    expect(controllers[0].uploadVersions).not.toHaveBeenCalled();
    expect(workbench.state).toMatchObject({ round: 0, lastResult: null, pushable: 3 });
  });

  it('确认时捕获位已过期（别处保存过）：这一轮不算，重读清单让用户重新确认', async () => {
    const { workbench, controllers, confirmPush } = setup();
    workbench.controller();
    await enterWithEdits(controllers[0], ['a']);
    controllers[0].commitConfirmed.mockImplementationOnce(async () => {
      controllers[0].database!.branches.get('main')!.entries.push(unit('b'));
      return 'stale';
    });
    await workbench.state.push();
    expect(confirmPush).toHaveBeenCalledTimes(2);
    expect(confirmPush.mock.calls[1][0].rows.map(row => row.recordId)).toEqual(['a', 'b']);
    expect(controllers[0].uploadVersions).toHaveBeenCalledOnce();
    expect(workbench.state.round).toBe(1);
    expect(workbench.state.lastResult?.message).toContain('已推送 2 项');
  });

  it('有未保存的输入：确认条不打开，交给控制器的 failure() 提示，不计一轮', async () => {
    const { workbench, controllers, confirmPush } = setup();
    workbench.controller();
    await enterWithEdits(controllers[0], ['a']);
    controllers[0].ensureSaved.mockImplementation(() => {
      throw new CollaborationError('unsaved', '先在编辑界面里保存或取消未保存的输入');
    });
    await workbench.state.push();
    expect(confirmPush).not.toHaveBeenCalled();
    expect(controllers[0].failure).toHaveBeenCalledOnce();
    expect(workbench.state.round).toBe(0);
  });

  it('超过单个版本的上限：存版本之前拦下，不打开确认条，结果写明上限', async () => {
    const { workbench, controllers, confirmPush } = setup({ limits: { changes: 2, bytes: 4 * 1024 * 1024 } });
    workbench.controller();
    await enterWithEdits(controllers[0], ['a', 'b', 'c']);
    await workbench.state.push();
    expect(confirmPush).not.toHaveBeenCalled();
    expect(controllers[0].commitConfirmed).not.toHaveBeenCalled();
    expect(workbench.state.lastResult).toMatchObject({ round: 1, kind: 'failure' });
    expect(workbench.state.lastResult?.message).toContain('修改超过单次推送的上限（3 项，最多 2 项）');
  });

  it('只剩上次没传完的版本：说明只读；过期的上传在确认条里确认后按原请求发送', async () => {
    const { workbench, controllers, confirmPush } = setup();
    workbench.controller();
    await enterWithEdits(controllers[0], []);
    controllers[0].task = { ...controllers[0].task!, unpushed: 1 };
    controllers[0].expired = true;
    vi.spyOn(controllers[0].database!.tree, 'exportCommits').mockResolvedValue({
      commits: [{ units: [unit('a')] }]
    } as never);
    controllers[0].changed();
    await vi.waitFor(() => expect(workbench.state.pushable).toBe(1));
    controllers[0].commitConfirmed.mockResolvedValueOnce('empty');
    await workbench.state.push();
    expect(confirmPush.mock.calls[0][0]).toMatchObject({ messageLocked: true, expired: true });
    expect(controllers[0].uploadVersions).toHaveBeenCalledWith(true);
    expect(workbench.state.lastResult?.kind).toBe('success');
  });

  it('失败的提示按原因写明下一步：结果未确认指向需要处理里的确认与重试；分叉指向需要处理里的两条出路（ADMIN-US-232 改写）', async () => {
    const { workbench, controllers } = setup();
    workbench.controller();
    await enterWithEdits(controllers[0], ['a']);
    controllers[0].uploadVersions.mockRejectedValueOnce(new CollaborationError('unavailable', '服务暂时不可用'));
    await workbench.state.push();
    expect(workbench.state.lastResult?.message).toBe(
      '推送结果未确认：服务暂时不可用。修改都在此设备；在「我的修改」页的需要处理里确认结果或重试'
    );
    controllers[0].uploadVersions.mockRejectedValueOnce(new CollaborationError('diverged', '此分支已分叉'));
    await workbench.state.push();
    expect(workbench.state.lastResult).toMatchObject({ round: 2, kind: 'failure', branchHead: null });
    expect(workbench.state.lastResult?.message).toContain('另存为新分支，或放弃本机修改并跟上');
    expect(controllers[0].database!.sessionResets).toBe(0);
  });

  it('失败的一轮：先交给控制器的 failure()，轮次照样加一，结果写明原因与下一步', async () => {
    const { workbench, controllers } = setup();
    workbench.controller();
    await enterWithEdits(controllers[0], ['a']);
    controllers[0].refresh.mockRejectedValue(new CollaborationError('internal', '服务端出错'));
    await workbench.state.pull();
    expect(controllers[0].failure).toHaveBeenCalledOnce();
    expect(workbench.state.round).toBe(1);
    expect(workbench.state.lastResult).toMatchObject({ round: 1, command: 'pull', kind: 'failure' });
    expect(workbench.state.lastResult?.message).toContain('服务端出错');
    expect(workbench.state.pushable).toBe(1);
  });

  it('拉取先拦未保存的输入：不计一轮、不落地任何版本，交给控制器提示（ADMIN-US-230 AC#7）', async () => {
    const { workbench, controllers } = setup();
    workbench.controller();
    const controller = controllers[0];
    await enterWithEdits(controller, []);
    controller.ensureSaved.mockImplementationOnce(() => {
      throw new CollaborationError('unsaved', '先在编辑界面里保存或取消未保存的输入');
    });
    await workbench.state.pull();
    expect(controller.failure).toHaveBeenCalledWith(expect.objectContaining({ code: 'unsaved' }));
    expect(controller.pullMain).not.toHaveBeenCalled();
    expect(workbench.state.round).toBe(0);
    expect(workbench.state.lastResult).toBeNull();
  });

  it('拉取时当前分支快进不了（本机有修改或未上传的版本）：不覆盖，登记一条分叉条目，再拉一次不重复；跟上之后撤下（ADMIN-US-230 AC#5、AC#10）', async () => {
    const { workbench, controllers } = setup();
    workbench.controller();
    const controller = controllers[0];
    await enterWithEdits(controller, ['a', 'b']);
    controller.snapshot = { tasks: [{ id: 'task-1', head: 'newer-head' }], prs: [] };
    controller.fetchRemote.mockRejectedValue(new CollaborationError('dirty', '本机有修改，请先保留或另存为新分支'));
    await workbench.state.pull();
    expect(workbench.state.lastResult).toMatchObject({ kind: 'success' });
    expect(workbench.state.attention).toEqual([
      expect.objectContaining({
        id: 'diverged:task-1',
        kind: 'diverged',
        branchId: 'task-1',
        branchName: '调价',
        values: { v0: 1, v1: 2 },
        actions: [expect.objectContaining({ id: 'fork' }), expect.objectContaining({ id: 'discard-follow' })],
        blocks: true
      })
    ]);
    const first = workbench.state.attention[0].createdAt;
    await workbench.state.pull();
    expect(workbench.state.attention).toHaveLength(1);
    expect(workbench.state.attention[0].createdAt).toBe(first);
    // 别的失败照常是失败
    controller.fetchRemote.mockRejectedValueOnce(new CollaborationError('internal', '服务端出错'));
    await workbench.state.pull();
    expect(workbench.state.lastResult).toMatchObject({ kind: 'failure' });
    // 另存之后再拉取：原分支跟上云端，条目撤下
    controller.fetchRemote.mockResolvedValue(undefined);
    await workbench.state.pull();
    expect(workbench.state.attention).toEqual([]);
  });

  it('拉取：重读团队页，主干落地到本机；云端分支头与本机记录不同时再取远端版本', async () => {
    const { workbench, controllers } = setup();
    workbench.controller();
    await enterWithEdits(controllers[0], []);
    controllers[0].snapshot = { tasks: [{ id: 'task-1', head: 'remote-head' }], prs: [] };
    await workbench.state.pull();
    expect(controllers[0].refresh).toHaveBeenCalledWith(true);
    expect(controllers[0].fetchRemote).not.toHaveBeenCalled();
    controllers[0].snapshot = { tasks: [{ id: 'task-1', head: 'newer-head' }], prs: [] };
    await workbench.state.pull();
    expect(controllers[0].fetchRemote).toHaveBeenCalledOnce();
    expect(workbench.state.round).toBe(2);
    // 主干落地到本机（ADMIN-US-230）：结果写明拉取了几个主干版本，没有新版本时写「已是最新」
    expect(controllers[0].pullMain).toHaveBeenCalledTimes(2);
    expect(workbench.state.lastResult?.message).toBe('已是最新');
    expect(workbench.state.lastResult).toMatchObject({ mainHead: 'local-main' });
    expect(workbench.state.lastResult?.pull).toBeUndefined();
    controllers[0].pullMain.mockResolvedValueOnce(pulled(2));
    await workbench.state.pull();
    expect(workbench.state.lastResult?.message).toBe('已拉取 2 个主干版本');
    const pull = workbench.state.lastResult?.pull;
    expect(pull?.versions.map(version => version.label.text)).toEqual(['合并：标题 v1', '合并：标题 v0']);
    expect(pull?.versions[0]).toMatchObject({ id: 'v1', parentId: 'v0', authorId: 'u1' });
    expect(pull?.versions[0].label).toMatchObject({ role: '合并人', person: 'u1@example.com' });
    expect(pull).toMatchObject({ more: 0, added: 2, modified: 1, removed: 0 });
  });

  it('拉取到压缩合并写下的单父 normal 版本：交换记录不带合并预览标识，按主干位置同样写「合并：〈标题〉」与合并人（ADMIN-US-275）', async () => {
    const { workbench, controllers } = setup();
    workbench.controller();
    await enterWithEdits(controllers[0], []);
    controllers[0].pullMain.mockResolvedValueOnce(pulled(2, 'normal'));
    await workbench.state.pull();
    const pull = workbench.state.lastResult?.pull;
    expect(pull?.versions.map(version => version.label.text)).toEqual(['合并：标题 v1', '合并：标题 v0']);
    expect(pull?.versions[0].label).toMatchObject({ merged: true, role: '合并人', person: 'u1@example.com' });
  });

  it('一次拉取超过 20 个版本时逐条列最近 20 个并写明其余数量；记录条数按全部版本统计（ADMIN-US-230 AC#11）', async () => {
    const { workbench, controllers } = setup();
    workbench.controller();
    await enterWithEdits(controllers[0], []);
    controllers[0].pullMain.mockResolvedValueOnce(pulled(25));
    await workbench.state.pull();
    const pull = workbench.state.lastResult?.pull;
    expect(pull?.versions).toHaveLength(20);
    expect(pull?.versions[0].id).toBe('v24');
    expect(pull).toMatchObject({ more: 5, added: 2 });
  });

  it('离线时推送与拉取按「离线」停用；结果不确定的请求只停推送', async () => {
    const { workbench, controllers } = setup();
    workbench.controller();
    await enterWithEdits(controllers[0], ['a']);
    controllers[0].requests = [request('op-1', 'upload', 'task-1')];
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

  it('按功能判定的键（ADMIN-US-242）：读同一份授权快照，经功能权限表给出可用、停用或隐藏及原因码；推送的停用原因跟「推送」行', async () => {
    const { workbench, controllers } = setup();
    workbench.controller();
    await enterWithEdits(controllers[0], ['a']);
    controllers[0].database!.grants = null;
    controllers[0].changed();
    expect(workbench.access.feature('push')).toEqual({ state: 'disabled', reason: 'grants-unknown' });
    expect(workbench.access.feature('members')).toEqual({ state: 'hidden', reason: 'grants-unknown' });
    // 浏览不受授权未知影响
    expect(workbench.access.feature('browse-changes')).toEqual({ state: 'available' });
    controllers[0].database!.grants = ['read', 'comment', 'review'];
    controllers[0].changed();
    expect(workbench.access.feature('push')).toEqual({ state: 'disabled', reason: 'no-edit' });
    expect(workbench.access.feature('review')).toEqual({ state: 'available' });
    expect(workbench.access.feature('merge')).toEqual({ state: 'hidden', reason: 'missing-permission' });
    controllers[0].database!.grants = ['read', 'edit'];
    controllers[0].changed();
    expect(workbench.access.feature('push')).toEqual({ state: 'available' });
    expect(workbench.state.pushDisabledReason).toBeNull();
  });

  it('同步按钮的动作先拉取：有 ↓N 时为拉取，否则有 ↑N 时为推送，都没有（含 ↓N 尚未检查）时为检查更新（ADMIN-US-227 AC#11）', () => {
    expect(syncActionOf(2, 0)).toBe('pull');
    expect(syncActionOf(2, 3)).toBe('pull');
    expect(syncActionOf(0, 3)).toBe('push');
    expect(syncActionOf(null, 3)).toBe('push');
    expect(syncActionOf(0, 0)).toBe('check');
    expect(syncActionOf(null, 0)).toBe('check');
    const { workbench } = setup();
    expect(workbench.state.action).toBe('check');
  });

  it('检查更新：只重读元数据与 ↓N，不导入版本、不推送；计一轮，结果写明待拉取的版本数并更新上次检查时间（ADMIN-US-227 AC#12）', async () => {
    let now = 1000;
    const { workbench, controllers } = setup({ now: () => now });
    workbench.controller();
    const controller = controllers[0];
    await enterWithEdits(controller, ['a', 'b', 'c']);
    controller.pendingMain.mockResolvedValue(1);
    now = 5000;
    await workbench.state.check();
    expect(controller.refresh).toHaveBeenCalledWith(true);
    expect(controller.pullMain).not.toHaveBeenCalled();
    expect(controller.fetchRemote).not.toHaveBeenCalled();
    expect(workbench.state).toMatchObject({ round: 1, pullable: 1, checkedAt: 5000, action: 'pull', pushable: 3 });
    expect(workbench.state.lastResult).toMatchObject({ command: 'check', kind: 'success', message: '有 1 个待拉取的版本' });
    controller.pendingMain.mockResolvedValue(0);
    await workbench.state.check();
    expect(workbench.state.lastResult?.message).toBe('已是最新');
    expect(workbench.state.action).toBe('push');
    controller.pendingMain.mockRejectedValueOnce(new CollaborationError('internal', '服务端出错'));
    await workbench.state.check();
    expect(workbench.state.lastResult).toMatchObject({
      round: 3,
      kind: 'failure',
      message: '检查更新没有完成：服务端出错。可以再检查一次'
    });
  });

  it('检查更新与拉取同一组停用原因：离线时被拦下，不发请求、不计一轮', async () => {
    const { workbench, controllers } = setup();
    workbench.controller();
    const controller = controllers[0];
    await enterWithEdits(controller, []);
    controller.online = false;
    controller.changed();
    await workbench.state.check();
    expect(controller.refresh).not.toHaveBeenCalled();
    expect(workbench.state.round).toBe(0);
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
      permissions: ['read', 'edit'],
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
    controllers[0].uploadVersions.mockImplementation(
      () => new Promise<undefined>(resolve => (release = () => resolve(undefined)))
    );
    const pushing = workbench.state.push();
    await vi.waitFor(() => expect(workbench.state.running).toBe('push'));
    session.switchTo('u2');
    // 换账号：释放控制器并锁定原账号的本机任务（控制器自己的身份监听在内核之后，来不及锁）
    expect(controllers[0].dispose).toHaveBeenCalledExactlyOnceWith({ lockTasks: true });
    expect(workbench.state).toMatchObject({ space: null, round: 0, running: null, lastResult: null, pushable: 0 });
    release();
    await pushing;
    expect(workbench.state).toMatchObject({ round: 0, lastResult: null });
    expect(session.guards.size).toBe(0);
    workbench.controller();
    expect(controllers).toHaveLength(2);
  });

  it('当前空间的本机库与有没有打开着的分支（ADMIN-US-238）：不建立控制器；进空间并打开分支后交出库', async () => {
    const { workbench, controllers } = setup();
    expect(workbench.spaceDatabase).toBeUndefined();
    expect(workbench.branchOpen).toBe(false);
    expect(controllers).toHaveLength(0);
    workbench.controller();
    await enterWithEdits(controllers[0], []);
    expect(workbench.spaceDatabase).toBe(controllers[0].database!.rxdb);
    expect(workbench.branchOpen).toBe(true);
  });
});

describe('「我的修改」页用到的内核成员（ADMIN-US-231）', () => {
  /** 另一个实体上的一处修改。 */
  const categoryUnit = (entityId: string): CommitChangeUnitContent => ({ ...unit(entityId), entity: 'AssetCategory' });
  const flush = () => new Promise(resolve => setTimeout(resolve, 0));

  it('按实体的未推送数与 ↑N 同一次读取：键是「命名空间/实体名」，各项之和等于 ↑N；未上传的版本里的记录一并去重（AC#3）', async () => {
    const { workbench, controllers } = setup();
    workbench.controller();
    await enterWithEdits(controllers[0], ['a', 'b']);
    expect(workbench.state.pushableByEntity).toEqual({ 'public/Asset': 2 });
    vi.spyOn(controllers[0].database!.tree, 'exportCommits').mockResolvedValue({
      headCommitId: 'x',
      commits: [{ units: [unit('b'), categoryUnit('c1')] } as never]
    });
    controllers[0].task = { ...controllers[0].task!, unpushed: 1 };
    controllers[0].changed();
    await flush();
    expect(workbench.state.pushable).toBe(3);
    expect(workbench.state.pushableByEntity).toEqual({ 'public/Asset': 2, 'public/AssetCategory': 1 });
    expect(Object.isFrozen(workbench.state.pushableByEntity)).toBe(true);
    controllers[0].database!.branches.get('main')!.entries.length = 0;
    controllers[0].task = { ...controllers[0].task!, unpushed: 0 };
    controllers[0].changed();
    await flush();
    expect(workbench.state).toMatchObject({ pushable: 0, pushableByEntity: {} });
  });

  it('页底推送不打开确认条：用页底的说明与渲染清单时的捕获位存成一个版本再上传，计一轮，结果与顶栏推送相同（AC#17）', async () => {
    const { workbench, controllers, confirmPush } = setup();
    workbench.controller();
    await enterWithEdits(controllers[0], ['a', 'b', 'c']);
    const captured = await controllers[0].database!.tree.status();
    await expect(workbench.pushWith({ message: '调整报价', captured })).resolves.toBe('done');
    expect(confirmPush).not.toHaveBeenCalled();
    expect(controllers[0].commitConfirmed).toHaveBeenCalledWith('调整报价', captured);
    expect(controllers[0].uploadVersions).toHaveBeenCalledWith(false);
    expect(workbench.state.round).toBe(1);
    expect(workbench.state.lastResult?.message).toBe('已推送 3 项到分支「调价」，主干未变。下一步：创建变更请求');
    expect(controllers[0].database!.sessionResets).toBe(1);
  });

  it('页底的说明清空时落回自动摘要', async () => {
    const { workbench, controllers } = setup();
    workbench.controller();
    await enterWithEdits(controllers[0], ['a', 'b']);
    const captured = await controllers[0].database!.tree.status();
    await workbench.pushWith({ message: '  ', captured });
    expect(controllers[0].commitConfirmed).toHaveBeenCalledWith('Asset：修改 2', captured);
  });

  it('捕获位过期（期间别处保存过）：这一轮不算、不上传，交回 stale 由页面重读清单（AC#17）', async () => {
    const { workbench, controllers } = setup();
    workbench.controller();
    await enterWithEdits(controllers[0], ['a']);
    controllers[0].commitConfirmed.mockResolvedValueOnce('stale');
    const captured = await controllers[0].database!.tree.status();
    await expect(workbench.pushWith({ message: '调整报价', captured })).resolves.toBe('stale');
    expect(controllers[0].uploadVersions).not.toHaveBeenCalled();
    expect(workbench.state).toMatchObject({ round: 0, lastResult: null });
    expect(workbench.activity()).toEqual([]);
  });

  it('页底推送被停用原因或未保存的输入拦下：交回 blocked，不发请求、不计一轮（AC#2、AC#14）', async () => {
    const { workbench, controllers } = setup();
    workbench.controller();
    const captured = await new MemoryTeamDatabase({ userId: 'u1', teamId: 't1', appId: 'assets' }).tree.status();
    await expect(workbench.pushWith({ message: '', captured })).resolves.toBe('blocked');
    await enterWithEdits(controllers[0], ['a']);
    controllers[0].ensureSaved.mockImplementationOnce(() => {
      throw new CollaborationError('unsaved', '先在编辑界面里保存或取消未保存的输入');
    });
    await expect(workbench.pushWith({ message: '', captured })).resolves.toBe('blocked');
    expect(controllers[0].failure).toHaveBeenCalledOnce();
    expect(controllers[0].commitConfirmed).not.toHaveBeenCalled();
    expect(workbench.state.round).toBe(0);
  });

  it('重试上次未完成上传的版本：只重发已存成的版本、不存新版本；计一轮推送，数量是这些版本里的记录数（AC#4）', async () => {
    const { workbench, controllers } = setup();
    workbench.controller();
    await enterWithEdits(controllers[0], ['x']);
    vi.spyOn(controllers[0].database!.tree, 'exportCommits').mockResolvedValue({
      headCommitId: 'v1',
      commits: [{ units: [unit('a'), unit('b')] } as never]
    });
    controllers[0].task = { ...controllers[0].task!, unpushed: 1 };
    controllers[0].changed();
    await flush();
    await workbench.retryUpload();
    expect(controllers[0].commitConfirmed).not.toHaveBeenCalled();
    expect(controllers[0].uploadVersions).toHaveBeenCalledOnce();
    expect(workbench.state.lastResult?.message).toBe('已推送 2 项到分支「调价」，主干未变。下一步：创建变更请求');
    expect(workbench.activity()[0]).toMatchObject({ command: 'push', kind: 'success', count: 2, branch: '调价' });
  });

  it('最近活动：每轮结束、轮次加一的同一时刻追加一条，新的在前；推送按记录条数、拉取按版本个数、失败写明原因；刷新后仍在（AC#5、AC#7）', async () => {
    const values = new Map<string, string>();
    const storage = {
      get length() {
        return values.size;
      },
      key: (index: number) => [...values.keys()][index] ?? null,
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => void values.set(key, value),
      removeItem: (key: string) => void values.delete(key)
    };
    const { workbench, controllers } = setup({ storage, now: () => Date.UTC(2026, 11, 2, 9, 0) });
    workbench.controller();
    await enterWithEdits(controllers[0], ['a', 'b']);
    const captured = await controllers[0].database!.tree.status();
    await workbench.pushWith({ message: '调整报价', captured });
    controllers[0].pullMain.mockResolvedValueOnce(pulled(2));
    await workbench.state.pull();
    controllers[0].refresh.mockRejectedValueOnce(new CollaborationError('internal', '服务端出错'));
    await workbench.state.pull();
    const rounds = workbench.activity();
    expect(rounds.map(item => [item.command, item.kind, item.count])).toEqual([
      ['pull', 'failure', null],
      ['pull', 'success', 2],
      ['push', 'success', 2]
    ]);
    expect(rounds[0].message).toContain('服务端出错');
    expect(rounds.every(item => item.branch === '调价' && item.at === Date.UTC(2026, 11, 2, 9, 0))).toBe(true);
    expect(workbench.state.round).toBe(3);
    // 刷新：新的内核读同一份存储
    const reopened = setup({ storage });
    reopened.workbench.controller();
    await enterWithEdits(reopened.controllers[0], []);
    expect(reopened.workbench.activity()).toHaveLength(3);
  });
});

describe('需要处理：分叉、结果不确定与会话（ADMIN-US-232）', () => {
  it('推送被服务端以 diverged 拒绝：登记一条分叉条目（分支名、云端新版本的作者与时间、两条出路），之后推送按 diverged 停用；切到别的分支推送照常（AC#1）', async () => {
    const { workbench, controllers } = setup();
    workbench.controller();
    const controller = controllers[0];
    await enterWithEdits(controller, ['a', 'b']);
    controller.snapshot = { tasks: [{ id: 'task-1', head: 'remote-head' }], prs: [], members: [{ id: 'u2', email: 'u2@example.com' }] };
    controller.uploadVersions.mockRejectedValueOnce(
      new CollaborationError('diverged', '此分支已分叉，请另存为新分支', { remoteHead: 'newer-head' })
    );
    await workbench.state.push();
    expect(workbench.state.lastResult).toMatchObject({ kind: 'failure' });
    expect(workbench.state.lastResult?.message).toContain('在「我的修改」页的需要处理里另存为新分支');
    const [item] = workbench.state.attention;
    expect(item).toMatchObject({
      id: 'diverged:task-1',
      kind: 'diverged',
      branchId: 'task-1',
      branchName: '调价',
      remote: { author: 'u2@example.com', at: Date.parse('2026-12-01T10:00:00.000Z') },
      blocks: true
    });
    expect(item.actions.map(action => action.id)).toEqual(['fork', 'discard-follow']);
    expect(item.details).toContainEqual({ label: '云端版本', value: 'newer-head' });
    expect(controller.reader.history).toHaveBeenCalledWith(
      controller.workspace,
      { head: 'newer-head', until: 'remote-head' },
      { limit: 100 }
    );
    // 之后同步按钮停在推送态并按 diverged 停用；再推送不发请求
    expect(workbench.state.action).toBe('push');
    expect(workbench.state.pushDisabledReason?.code).toBe('diverged');
    const sent = controller.uploadVersions.mock.calls.length;
    await workbench.state.push();
    expect(controller.uploadVersions.mock.calls.length).toBe(sent);
    // 切到另一条分支：那条分支没有分叉，推送照常
    controller.task = { ...controller.task!, context: { taskId: 'task-2' }, name: '另一条' };
    controller.changed();
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(workbench.state.pushDisabledReason).toBeNull();
    expect(workbench.state.attention).toHaveLength(1);
  });

  it('推送前比对内核已知的云端分支头：已不同且不是本机的版本时不存版本、不发请求，直接登记分叉条目（AC#10）', async () => {
    const { workbench, controllers } = setup();
    workbench.controller();
    const controller = controllers[0];
    await enterWithEdits(controller, ['a']);
    controller.snapshot = { tasks: [{ id: 'task-1', head: 'newer-head' }], prs: [] };
    await workbench.state.push();
    expect(controller.commitConfirmed).not.toHaveBeenCalled();
    expect(controller.uploadVersions).not.toHaveBeenCalled();
    expect(workbench.state.attention.map(item => item.id)).toEqual(['diverged:task-1']);
    expect(workbench.state.lastResult).toMatchObject({ kind: 'failure' });
    // 云端头是本机自己的版本（上次推送已被接受、回执还没确认）：不是分叉
    const second = setup();
    second.workbench.controller();
    const own = second.controllers[0];
    await enterWithEdits(own, ['a']);
    own.task = { ...own.task!, commits: [{ id: 'own-version' }] };
    own.snapshot = { tasks: [{ id: 'task-1', head: 'own-version' }], prs: [] };
    await second.workbench.state.push();
    expect(own.commitConfirmed).toHaveBeenCalled();
    expect(second.workbench.state.attention).toEqual([]);
  });

  it('同步按钮的判定：当前分支分叉时停在推送态（拉取不越过它），没有分叉时照旧先拉取', () => {
    expect(syncActionOf(2, 3, true)).toBe('push');
    expect(syncActionOf(null, 0, true)).toBe('push');
    expect(syncActionOf(2, 3, false)).toBe('pull');
  });

  it('条目上的两条出路：另存为新分支带上名称另存、撤下分叉条目；放弃本机修改并跟上撤下条目；名称为空时拒绝，不另存（AC#2、AC#3）', async () => {
    const { workbench, controllers } = setup();
    workbench.controller();
    const controller = controllers[0];
    await enterWithEdits(controller, ['a']);
    controller.snapshot = { tasks: [{ id: 'task-1', head: 'newer-head' }], prs: [] };
    await workbench.state.push();
    const item = workbench.state.attention[0];
    expect(await workbench.attend(item, 'fork', { name: '  ' })).toMatchObject({ kind: 'failure' });
    expect(controller.fork).not.toHaveBeenCalled();
    const forked = await workbench.attend(item, 'fork', { name: '保留本机' });
    expect(controller.fork).toHaveBeenCalledWith('保留本机');
    expect(forked).toMatchObject({ kind: 'success' });
    expect(forked.message).toContain('已另存为新分支「保留本机」');
    expect(forked.message).toContain('原变更请求仍对应原分支');
    expect(workbench.state.attention).toEqual([]);
    // 再分叉一次，这回放弃并跟上
    controller.snapshot = { tasks: [{ id: 'task-1', head: 'newest-head' }], prs: [] };
    await workbench.state.push();
    const again = workbench.state.attention[0];
    expect(await workbench.attend(again, 'discard-follow')).toMatchObject({ kind: 'success' });
    expect(controller.discardAndFollow).toHaveBeenCalledOnce();
    expect(workbench.state.attention).toEqual([]);
    // 控制器拒绝（例如离线、未保存的输入）：条目留着，结果写明可读原因
    controller.snapshot = { tasks: [{ id: 'task-1', head: 'third-head' }], prs: [] };
    await workbench.state.push();
    controller.discardAndFollow.mockRejectedValueOnce(new CollaborationError('offline', '当前离线：联网后再试，离线时不会发出请求'));
    const failed = await workbench.attend(workbench.state.attention[0], 'discard-follow');
    expect(failed).toMatchObject({ kind: 'failure', message: '没有完成：当前离线：联网后再试，离线时不会发出请求' });
    expect(workbench.state.attention).toHaveLength(1);
  });

  it('结果不确定的条目由待确认请求现算：只有同一条分支上的推送、另存与合并拦推送；评论那条与别的分支的不拦，但都计入需要处理（AC#4）', async () => {
    const { workbench, controllers } = setup();
    workbench.controller();
    const controller = controllers[0];
    await enterWithEdits(controller, ['a']);
    const now = Date.now();
    controller.requests = [request('comment-op', 'thread', null, now + 1), request('other-op', 'upload', 'task-9', now + 2)];
    controller.changed();
    expect(workbench.state.attention.map(item => item.id)).toEqual(['uncertain:comment-op', 'uncertain:other-op']);
    expect(workbench.state.attention.map(item => item.kind)).toEqual(['uncertain', 'uncertain']);
    expect(workbench.state.pushDisabledReason).toBeNull();
    controller.requests = [...controller.requests, request('mine-op', 'upload', 'task-1', now + 3)];
    controller.changed();
    expect(workbench.state.pushDisabledReason?.code).toBe('pending-request');
    expect(workbench.state.pushDisabledReason?.next).toContain('需要处理');
    const mine = workbench.state.attention.find(item => item.id === 'uncertain:mine-op')!;
    expect(mine.actions.map(action => action.id)).toEqual(['confirm', 'retry']);
    expect(mine.blocks).toBe(true);
    expect(workbench.state.attention.find(item => item.id === 'uncertain:comment-op')!.blocks).toBe(false);
  });

  it('条目上的确认结果、重试、重新发送与放弃交给控制器；确认查不到时写明服务端没有收到；另存被确认后撤下原分支的分叉条目（AC#5、AC#12、AC#13）', async () => {
    const { workbench, controllers } = setup();
    workbench.controller();
    const controller = controllers[0];
    await enterWithEdits(controller, ['a']);
    controller.requests = [request('up-op', 'upload', 'task-1')];
    controller.changed();
    const item = workbench.state.attention[0];
    controller.confirmRequest.mockResolvedValueOnce('missing');
    expect(await workbench.attend(item, 'confirm')).toEqual({ kind: 'success', message: '服务端没有收到这次推送：可以按原请求重试' });
    expect(controller.confirmRequest).toHaveBeenCalledWith('up-op');
    await workbench.attend(item, 'retry');
    expect(controller.retryRequest).toHaveBeenCalledWith('up-op');
    await workbench.attend(item, 'resend');
    expect(controller.resendRequest).toHaveBeenCalledWith('up-op');
    expect(await workbench.attend(item, 'abandon')).toMatchObject({ kind: 'success' });
    expect(controller.abandonRequest).toHaveBeenCalledWith('up-op');
    // 另存的那条确认为已接受：原分支的分叉条目一并撤下
    controller.requests = [];
    controller.snapshot = { tasks: [{ id: 'task-1', head: 'newer-head' }], prs: [] };
    controller.changed();
    await workbench.state.push();
    expect(workbench.state.attention.some(value => value.id === 'diverged:task-1')).toBe(true);
    controller.requests = [request('fork-op', 'fork', 'task-1')];
    controller.changed();
    const fork = workbench.state.attention.find(value => value.id === 'uncertain:fork-op')!;
    expect(await workbench.attend(fork, 'confirm')).toMatchObject({ kind: 'success' });
    controller.requests = [];
    controller.changed();
    expect(workbench.state.attention).toEqual([]);
  });

  it('派生来源：登记后它现算的条目与落盘条目并列进快照，变化时重算；取消登记后消失', async () => {
    const { workbench, controllers } = setup();
    workbench.controller();
    await enterWithEdits(controllers[0], []);
    const listeners = new Set<() => void>();
    let items = [
      {
        id: 'permission:u1',
        kind: 'uncertain' as const,
        branchId: null,
        branchName: null,
        createdAt: 5,
        reason: '原因',
        actions: [{ id: 'confirm', label: '确认结果', online: true }],
        details: [],
        blocks: false,
        relatesTo: 'notice-1'
      }
    ];
    const unregister = workbench.registerAttentionSource({
      list: () => items,
      subscribe: listener => {
        listeners.add(listener);
        return () => listeners.delete(listener);
      }
    });
    expect(workbench.state.attention.map(item => item.id)).toEqual(['permission:u1']);
    items = [];
    for (const listener of listeners) listener();
    expect(workbench.state.attention).toEqual([]);
    unregister();
    expect(listeners.size).toBe(0);
  });

  it('离线期间会话到期的那一刻快照换成会话已过期，推送与拉取按 session-expired 停用；「重新登录」清除本机会话', async () => {
    const { workbench, controllers, session } = setup({ now: () => Date.now() });
    workbench.controller();
    await enterWithEdits(controllers[0], ['a']);
    vi.useFakeTimers();
    try {
      session.expiresAt = Date.now() + 60_000;
      controllers[0].online = false;
      controllers[0].changed();
      expect(workbench.state.session).toBe('active');
      vi.advanceTimersByTime(60_001);
      expect(workbench.state.session).toBe('expired');
      expect(workbench.state.pushDisabledReason?.code).toBe('session-expired');
      expect(workbench.state.pullDisabledReason?.code).toBe('session-expired');
      workbench.relogin();
      expect(session.signOut).toHaveBeenCalledOnce();
    } finally {
      vi.useRealTimers();
    }
  });

  it('失败的原因一律是可读的说法：浏览器的网络异常写「网络中断」，不出现原始消息（AC#8）', async () => {
    const { workbench, controllers } = setup();
    workbench.controller();
    await enterWithEdits(controllers[0], ['a']);
    controllers[0].refresh.mockRejectedValueOnce(new TypeError('Failed to fetch'));
    await workbench.state.pull();
    expect(workbench.state.lastResult?.message).toBe('拉取没有完成：网络中断：请求没有送到，联网后可以重试。可以再拉取一次');
    expect(workbench.state.lastResult?.message).not.toContain('Failed to fetch');
    controllers[0].uploadVersions.mockRejectedValueOnce(new CollaborationError('unavailable', '服务暂时不可用，请稍后按原请求重试'));
    await workbench.state.push();
    expect(workbench.state.lastResult?.message).toBe(
      '推送结果未确认：服务暂时不可用，请稍后按原请求重试。修改都在此设备；在「我的修改」页的需要处理里确认结果或重试'
    );
  });

  it('重新登录（或刷新）回到原页面、当前分支有上次没完成的上传：出一条结果提示，写明上次推送没有完成、可以在「我的修改」页重试；结果不确定的那种不提示（AC#6）', async () => {
    const { workbench, controllers } = setup();
    workbench.controller();
    const controller = controllers[0];
    await enterWithEdits(controller, ['a']);
    expect(workbench.state.lastResult).toBeNull();
    const fresh = setup();
    fresh.workbench.controller();
    const reopened = fresh.controllers[0];
    reopened.workspace = { teamId: 't1', appId: 'assets', name: '资产团队' };
    reopened.database = new MemoryTeamDatabase({ userId: 'u1', teamId: 't1', appId: 'assets' });
    reopened.task = {
      context: { taskId: 'task-1' },
      name: '调价',
      remoteHead: 'remote-head',
      unpushed: 1,
      commits: [],
      uploads: [{ operationId: 'up-op' }]
    };
    reopened.changed();
    expect(fresh.workbench.state.lastResult).toMatchObject({ round: 1, command: 'push', kind: 'failure' });
    expect(fresh.workbench.state.lastResult?.message).toContain('上次推送没有完成');
    reopened.changed();
    expect(fresh.workbench.state.round).toBe(1);
    // 结果不确定的上传在需要处理里，不另出提示
    const uncertain = setup();
    uncertain.workbench.controller();
    const third = uncertain.controllers[0];
    third.workspace = reopened.workspace;
    third.database = reopened.database;
    third.requests = [request('up-op', 'upload', 'task-1')];
    third.task = { ...reopened.task };
    third.changed();
    expect(uncertain.workbench.state.lastResult).toBeNull();
  });
});
