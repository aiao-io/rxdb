/**
 * 同步工作台内核（ADMIN-US-227）：应用级、与框架无关，按接口前缀单例。
 *
 * @remarks
 * 持有协作控制器及其生命周期（初始化、联网监听、退出拦截），对外是一份只读状态快照加推送与拉取两个命令的状态机。
 * 三端绑定（`useSyncWorkbench()` / `useSpaceAccess()`）与顶栏同步组只经这里取状态与命令；协作页改用这里持有的控制器，
 * 页面卸载只卸界面。快照不可变，变化时整体替换；键清单 {@link syncWorkbenchKeys} 是三端绑定与对称性测试的唯一来源。
 */
import { roleOf, type Role } from '../roles.js';
import { AttentionStore, type AttentionItem, type AttentionStorage } from './attention.js';
import { CollaborationController } from './controller.js';
import { foldPending, type PendingRow, type PendingUnit } from './pending-rows.js';
import { authSession, type AuthSession } from './session.js';
import { shellLocation, type ShellLocationSignal } from './shell-location.js';
import { syncDisabledReason, type SyncCommand, type SyncDisabledReason } from './sync-reasons.js';
import { openTeamDatabase, type TeamDatabase, type TeamDatabaseFactory, type TeamScope } from './team-database.js';
import { tx } from './translate.js';

/** 状态快照与命令的键，按约定的顺序；之后的故事追加键时同批进对称性测试。 */
export const syncWorkbenchKeys = [
  'space',
  'branch',
  'online',
  'session',
  'running',
  'round',
  'pushable',
  'pullable',
  'checkedAt',
  'lastResult',
  'attention',
  'centerOpen',
  'pushDisabledReason',
  'pullDisabledReason',
  'push',
  'pull',
  'toggleCenter'
] as const;

/** `useSpaceAccess()` 的键。 */
export const spaceAccessKeys = ['space', 'status', 'permissions', 'role', 'can'] as const;

/** 当前空间。 */
export interface SyncSpace {
  readonly teamId: string;
  readonly appId: string;
  readonly name: string;
}

/** 当前分支（ADMIN-US-249 填充）。 */
export interface SyncBranch {
  readonly id: string;
  readonly name: string;
}

/** 一轮推送或拉取的结果。 */
export interface SyncRoundResult {
  /** 本轮结束后的轮次（首轮为 1） */
  readonly round: number;
  readonly command: SyncCommand;
  readonly kind: 'success' | 'failure';
  /** 已翻译的结果文案：成功写明推送还是拉取与带单位的数量，失败写明原因与下一步 */
  readonly message: string;
}

/** 内核的状态快照与命令。 */
export interface SyncWorkbenchState {
  readonly space: SyncSpace | null;
  readonly branch: SyncBranch | null;
  readonly online: boolean;
  readonly session: 'active' | 'expired';
  readonly running: SyncCommand | null;
  /** 已结束的轮数（推送或拉取，成功或失败），每个标签页从 0 起 */
  readonly round: number;
  /** ↑N：当前分支尚未推送的修改涉及的记录数，同一条记录计 1 */
  readonly pushable: number;
  /** ↓N：`null` 为尚未检查（ADMIN-US-230 接入来源） */
  readonly pullable: number | null;
  /** ↓N 最近一次从服务端取得的时间 */
  readonly checkedAt: number | null;
  readonly lastResult: SyncRoundResult | null;
  readonly attention: readonly AttentionItem[];
  readonly centerOpen: boolean;
  readonly pushDisabledReason: SyncDisabledReason | null;
  readonly pullDisabledReason: SyncDisabledReason | null;
  readonly push: () => Promise<void>;
  readonly pull: () => Promise<void>;
  readonly toggleCenter: () => void;
}

/** `useSpaceAccess()` 读到的授权：只读当前空间库的授权快照，未知时所有权限为否。 */
export interface SpaceAccessState {
  readonly space: SyncSpace | null;
  readonly status: 'unknown' | 'known';
  readonly permissions: readonly string[];
  readonly role: Role | null;
  readonly can: (permission: string) => boolean;
}

/** 同步中心面板在内核上的登记：开合由内核持有，面板按它显示。 */
export interface SyncCenterPanel {
  /** 面板元素的 id（开关的 `aria-controls`） */
  readonly id: string;
  /** 开合变化时调用 */
  readonly setOpen: (open: boolean) => void;
}

/** 内核的依赖；生产里由 {@link syncWorkbench} 组装，单测换成替身。 */
export interface SyncWorkbenchDependencies {
  readonly session: AuthSession;
  /** 用团队库打开函数建控制器 */
  readonly createController: (open: (scope: TeamScope) => Promise<TeamDatabase>) => CollaborationController;
  /** 需要处理条目的存储（浏览器里是 `localStorage`） */
  readonly storage: AttentionStorage;
  /** `online` / `offline` / `storage` 事件的来源（浏览器里是 `window`） */
  readonly events: EventTarget;
  /** `visibilitychange` 的来源（浏览器里是 `document`） */
  readonly visibility?: EventTarget & { readonly visibilityState?: string };
  readonly now?: () => number;
  /** 同一帧内的多次重算合并为一次（浏览器里是 `requestAnimationFrame`） */
  readonly schedule?: (callback: () => void) => void;
  /** 外壳的位置信号；缺省是全应用共用的 `shellLocation` */
  readonly location?: ShellLocationSignal;
}

const permissionNames = ['read', 'edit', 'comment', 'review', 'merge', 'manage'] as const;

/** 一个接口前缀上的同步工作台。 */
export class SyncWorkbench {
  readonly #deps: SyncWorkbenchDependencies;
  readonly #listeners = new Set<() => void>();
  #factory: TeamDatabaseFactory | undefined;
  #controller: CollaborationController | undefined;
  #detach: (() => void) | undefined;
  #state: SyncWorkbenchState;
  #access: SpaceAccessState;
  #round = 0;
  #running: SyncCommand | null = null;
  #lastResult: SyncRoundResult | null = null;
  #pushable = 0;
  #centerOpen = false;
  #panel: SyncCenterPanel | undefined;
  #generation = 0;
  #recountQueued = false;
  #attention: { store: AttentionStore; key: string; unsubscribe: () => void } | undefined;
  #userId: string | null;

  /** 当前快照（不可变，变化时整体替换）。 */
  get state(): SyncWorkbenchState {
    return this.#state;
  }

  /** 当前空间的授权（`useSpaceAccess()` 的来源）。 */
  get access(): SpaceAccessState {
    return this.#access;
  }

  /** 同步中心面板是否已登记（没有登记时开关不出现）。 */
  get centerPanel(): SyncCenterPanel | undefined {
    return this.#panel;
  }

  constructor(deps: SyncWorkbenchDependencies) {
    this.#deps = deps;
    this.#userId = deps.session.user?.id ?? null;
    this.#state = this.#compose();
    this.#access = this.#composeAccess();
    deps.session.addEventListener('identity', this.#identityChanged);
  }

  /**
   * 登记团队库工厂：懒加载的页面在挂载前调用（外壳根组件不导入它，以免协作代码进首屏）。
   *
   * @param factory - 团队库工厂
   */
  registerTeamDatabaseFactory(factory: TeamDatabaseFactory): void {
    this.#factory = factory;
  }

  /**
   * 内核持有的控制器；第一次取时建立、初始化并接上联网监听与退出拦截。
   *
   * @returns 控制器
   * @throws Error 还没有登记团队库工厂
   */
  controller(): CollaborationController {
    if (this.#controller) return this.#controller;
    const factory = this.#factory;
    if (!factory) throw new Error('syncWorkbench: register the team database factory before mounting');
    const session = this.#deps.session;
    const controller = this.#deps.createController(scope =>
      openTeamDatabase(factory, scope, session.databaseIdentityFor(scope.userId), session)
    );
    this.#controller = controller;
    this.#detach = this.#attach(controller);
    void controller.initialize().catch(error => controller.failure(error));
    return controller;
  }

  /**
   * 订阅快照与授权的变化。
   *
   * @param listener - 变化时调用
   * @returns 取消订阅
   */
  subscribe(listener: () => void): () => void {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  /**
   * 登记同步中心面板（ADMIN-US-231）；登记之后开关才出现。
   *
   * @param panel - 面板
   * @returns 撤销登记
   */
  registerCenterPanel(panel: SyncCenterPanel): () => void {
    this.#panel = panel;
    panel.setOpen(this.#centerOpen);
    this.#publish();
    return () => {
      if (this.#panel !== panel) return;
      this.#panel = undefined;
      this.#centerOpen = false;
      this.#publish();
    };
  }

  /** 释放控制器与全部监听（测试与换接口前缀时用）。 */
  dispose(): void {
    this.#deps.session.removeEventListener('identity', this.#identityChanged);
    this.#reset();
    this.#listeners.clear();
  }

  /** 推送：执行今天的 `sync()`（把修改存成版本并上传当前分支）；ADMIN-US-229 在同一命令上替换执行体。 */
  readonly #push = (): Promise<void> =>
    this.#run('push', async controller => {
      const pushable = this.#pushable;
      await controller.sync();
      return tx('已推送 {v0} 条记录的修改', { v0: pushable });
    });

  /** 拉取：重读团队页，云端分支头与本机记录不同时再取远端版本；ADMIN-US-230 在同一命令上替换执行体。 */
  readonly #pull = (): Promise<void> =>
    this.#run('pull', async controller => {
      await controller.refresh(true);
      const task = controller.task;
      const remote = task && controller.snapshot?.tasks.find(item => item.id === task.context.taskId);
      if (task && remote && remote.head !== task.remoteHead) await controller.fetchRemote();
      return tx('已拉取');
    });

  readonly #toggleCenter = (): void => {
    if (!this.#panel) return;
    this.#centerOpen = !this.#centerOpen;
    this.#panel.setOpen(this.#centerOpen);
    this.#publish();
  };

  /** 命令状态机：被停用原因拦下不计一轮；进行中拒绝再次进入；轮次在 finally 里加一。 */
  async #run(command: SyncCommand, work: (controller: CollaborationController) => Promise<string>): Promise<void> {
    const controller = this.#controller;
    const reason = command === 'push' ? this.#state.pushDisabledReason : this.#state.pullDisabledReason;
    if (!controller || reason) return;
    const generation = this.#generation;
    this.#running = command;
    this.#publish();
    let result: Omit<SyncRoundResult, 'round'>;
    try {
      result = { command, kind: 'success', message: await work(controller) };
    } catch (error) {
      if (generation === this.#generation) await controller.failure(error);
      result = { command, kind: 'failure', message: failureMessage(command, error) };
    } finally {
      if (generation === this.#generation) {
        this.#running = null;
        this.#round++;
      }
    }
    if (generation !== this.#generation) return;
    this.#lastResult = { ...result, round: this.#round };
    this.#publish();
    this.#queueRecount();
  }

  /** 接上控制器：变化重绘、联网监听、回到前台与本机写入时重算、退出拦截。 */
  #attach(controller: CollaborationController): () => void {
    const { events, visibility, session } = this.#deps;
    const changed = () => {
      this.#followAttention(controller);
      this.#publish();
      this.#queueRecount();
    };
    const connectivity = () => {
      controller.online = navigator.onLine;
      controller.changed();
      void controller.reconnect().catch(error => controller.failure(error));
    };
    const foreground = () => {
      if (visibility?.visibilityState !== 'hidden') this.#queueRecount();
    };
    let unwatch: (() => void) | undefined;
    let watched: TeamDatabase | undefined;
    const watchWrites = () => {
      const database = controller.teamDatabase();
      if (database === watched) return;
      unwatch?.();
      watched = database;
      unwatch = database?.onWrite(() => this.#queueRecount());
    };
    const onChange = () => {
      watchWrites();
      changed();
    };
    controller.addEventListener('change', onChange);
    events.addEventListener('online', connectivity);
    events.addEventListener('offline', connectivity);
    visibility?.addEventListener('visibilitychange', foreground);
    const unguard = session.guardLogout(() => controller.ensureSaved());
    return () => {
      controller.removeEventListener('change', onChange);
      events.removeEventListener('online', connectivity);
      events.removeEventListener('offline', connectivity);
      visibility?.removeEventListener('visibilitychange', foreground);
      unwatch?.();
      unguard();
    };
  }

  /** 换账号或退出：关闭控制器与团队库、清空快照；迟到的结果按代次丢弃。需要处理条目只清内存，不删本机记录。 */
  readonly #identityChanged = (): void => {
    const userId = this.#deps.session.user?.id ?? null;
    if (userId === this.#userId) return;
    this.#userId = userId;
    this.#reset();
    this.#publish();
  };

  #reset(): void {
    this.#generation++;
    this.#detach?.();
    this.#detach = undefined;
    this.#controller?.dispose();
    this.#controller = undefined;
    this.#attention?.unsubscribe();
    this.#attention = undefined;
    this.#round = 0;
    this.#running = null;
    this.#lastResult = null;
    this.#pushable = 0;
    this.#centerOpen = false;
    this.#panel?.setOpen(false);
  }

  /** 当前空间的需要处理条目：换空间时换一份存储并订阅其他标签页的改动。 */
  #followAttention(controller: CollaborationController): void {
    const workspace = controller.workspace;
    const userId = controller.user?.id;
    const key = workspace && userId ? JSON.stringify([userId, workspace.teamId, workspace.appId]) : '';
    if (this.#attention?.key === key) return;
    this.#attention?.unsubscribe();
    this.#attention = undefined;
    if (!workspace || !userId) return;
    const store = new AttentionStore(
      this.#deps.storage,
      { userId, teamId: workspace.teamId, appId: workspace.appId },
      this.#deps.events
    );
    this.#attention = { store, key, unsubscribe: store.subscribe(() => this.#publish()) };
  }

  /** 同一帧内的多次触发合并为一次重算。 */
  #queueRecount(): void {
    if (this.#recountQueued) return;
    this.#recountQueued = true;
    const schedule = this.#deps.schedule ?? ((callback: () => void) => queueMicrotask(callback));
    schedule(() => {
      this.#recountQueued = false;
      void this.#recount();
    });
  }

  /** 重算 ↑N；读不出来（例如版本图损坏）时保留上一次的值。 */
  async #recount(): Promise<void> {
    const generation = this.#generation;
    const controller = this.#controller;
    const pushable = controller ? await countPushable(controller).catch(() => this.#pushable) : 0;
    if (generation !== this.#generation || pushable === this.#pushable) return;
    this.#pushable = pushable;
    this.#publish();
  }

  #publish(): void {
    this.#state = this.#compose();
    this.#access = this.#composeAccess();
    this.#writeLocation();
    for (const listener of [...this.#listeners]) listener();
  }

  /** 外壳的位置信号跟随当前空间与我的角色；首次载入的「载入中」由 ADMIN-US-237 写入。 */
  #writeLocation(): void {
    const space = this.#access.space;
    const signal = this.#deps.location ?? shellLocation;
    signal.set(space ? { kind: 'space', ...space, role: this.#access.role, loading: false } : { kind: 'local' });
  }

  #compose(): SyncWorkbenchState {
    const controller = this.#controller;
    const session = this.#deps.session;
    const now = (this.#deps.now ?? Date.now)();
    const online = controller ? controller.online : session.online;
    const sessionExpired = !online && session.expiresAt > 0 && session.expiresAt <= now;
    const database = controller?.teamDatabase();
    const access = this.#composeAccess();
    const reasonState = {
      online,
      sessionExpired,
      databaseOpen: !!database,
      grants: access.status,
      canEdit: access.can('edit'),
      role: access.role ?? 'custom',
      schema: 'ok' as const,
      running: this.#running,
      pendingRequest: !!controller?.pending(),
      branchClosed: null,
      pushable: this.#pushable
    };
    const workspace = controller?.workspace;
    return Object.freeze({
      space: workspace ? { teamId: workspace.teamId, appId: workspace.appId, name: workspace.name } : null,
      branch: null,
      online,
      session: sessionExpired ? 'expired' : 'active',
      running: this.#running,
      round: this.#round,
      pushable: this.#pushable,
      pullable: null,
      checkedAt: null,
      lastResult: this.#lastResult,
      attention: Object.freeze(this.#attention?.store.list() ?? []),
      centerOpen: this.#centerOpen,
      pushDisabledReason: syncDisabledReason('push', reasonState),
      pullDisabledReason: syncDisabledReason('pull', reasonState),
      push: this.#push,
      pull: this.#pull,
      toggleCenter: this.#toggleCenter
    });
  }

  #composeAccess(): SpaceAccessState {
    const controller = this.#controller;
    const workspace = controller?.workspace ?? null;
    const database = controller?.teamDatabase();
    const status = database?.grantsStatus() ?? 'unknown';
    const permissions = status === 'known' && database ? permissionNames.filter(name => database.permits(name)) : [];
    return Object.freeze({
      space: workspace ? { teamId: workspace.teamId, appId: workspace.appId, name: workspace.name } : null,
      status,
      permissions: Object.freeze(permissions),
      role: status === 'known' ? roleOf(permissions) : null,
      can: (permission: string) => permissions.includes(permission as (typeof permissionNames)[number])
    });
  }
}

/** 一轮失败的结果文案：原因（错误消息）与下一步。 */
function failureMessage(command: SyncCommand, error: unknown): string {
  const reason = error instanceof Error && error.message ? error.message : tx('服务暂时不可用');
  return command === 'push' ?
      tx('推送没有完成：{v0}。修改仍保留在此设备，可以再推送一次', { v0: reason })
    : tx('拉取没有完成：{v0}。可以再拉取一次', { v0: reason });
}

/**
 * 待推送清单（ADMIN-US-229）：云端分支头之后的本机版本里的变更在前、工作树条目在后，按记录折成一行（{@link foldPending}）。
 * ↑N 是它的行数。没有未上传的版本时只读工作树（平台保证同一条记录只有一个条目）。
 */
export async function readPending(controller: CollaborationController): Promise<PendingRow[]> {
  const task = controller.task;
  const database = controller.teamDatabase();
  if (!task || !database) return [];
  const units: PendingUnit[] = [];
  if (task.unpushed > 0) {
    const { commits } = await database.tree.exportCommits({ afterCommitId: task.remoteHead });
    for (const commit of commits) units.push(...commit.units);
  }
  const { entries } = await database.tree.diff();
  units.push(...entries);
  return foldPending(units);
}

/** ↑N：待推送清单的行数；没有未上传的版本时直接取工作树条目数，不读明细。 */
async function countPushable(controller: CollaborationController): Promise<number> {
  const task = controller.task;
  const database = controller.teamDatabase();
  if (!task || !database) return 0;
  if (task.unpushed === 0) return (await database.tree.status()).entryCount;
  return (await readPending(controller)).length;
}

const workbenches = new Map<string, SyncWorkbench>();

/** 命令键：三端绑定里都是普通函数，其余键是各端的响应式容器。 */
export const syncWorkbenchCommandKeys = ['push', 'pull', 'toggleCenter'] as const;

/** `useSpaceAccess()` 的命令键。 */
export const spaceAccessCommandKeys = ['can'] as const;

/**
 * 某个接口前缀上的同步工作台（单例），写法同 `authSession(base)`。
 *
 * @param base - 协作接口前缀
 * @param build - 第一次取时用来组装依赖；之后的调用忽略它
 * @returns 工作台
 */
export function syncWorkbench(base: string, build: () => SyncWorkbenchDependencies): SyncWorkbench {
  let workbench = workbenches.get(base);
  if (!workbench) {
    workbench = new SyncWorkbench(build());
    workbenches.set(base, workbench);
  }
  return workbench;
}

/** 三端绑定与同步组读的工作台成员；测试替身实现它即可。 */
export type SyncWorkbenchView = Pick<SyncWorkbench, 'state' | 'access' | 'centerPanel' | 'subscribe' | 'dispose'>;

/**
 * 在某个接口前缀上装一个替身（只给测试用：同步组契约用例与三端示例单测）。之后 `defaultSyncWorkbench(base)` 返回它。
 *
 * @param base - 协作接口前缀
 * @param workbench - 替身
 */
export function installSyncWorkbench(base: string, workbench: SyncWorkbenchView): void {
  workbenches.get(base)?.dispose();
  workbenches.set(base, workbench as SyncWorkbench);
}

/** 释放全部工作台（只给测试用）。 */
export function resetSyncWorkbenches(): void {
  for (const workbench of workbenches.values()) workbench.dispose();
  workbenches.clear();
}

/**
 * 浏览器里的同步工作台：用全局会话、协作控制器、`localStorage` 与 `window` / `document` 组装（三端绑定与协作页共用）。
 *
 * @param base - 协作接口前缀
 * @param session - 全局会话；缺省 `authSession(base)`（只在第一次建工作台时取）
 * @returns 该前缀上的工作台（单例）
 */
export function defaultSyncWorkbench(base = '/collaboration-api', session?: AuthSession): SyncWorkbench {
  return syncWorkbench(base, () => {
    // 会话只在第一次建工作台时取：已装好的工作台（含测试替身）不碰全局会话
    const owner = session ?? authSession(base);
    return {
      session: owner,
      createController: open => new CollaborationController(base, open, undefined, owner),
      storage: window.localStorage,
      events: window,
      visibility: document,
      schedule: callback => window.requestAnimationFrame(callback)
    };
  });
}
