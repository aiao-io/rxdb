/**
 * 同步工作台内核（ADMIN-US-227）：应用级、与框架无关，按接口前缀单例。
 *
 * @remarks
 * 持有协作控制器及其生命周期（初始化、联网监听、退出拦截），对外是一份只读状态快照加推送与拉取两个命令的状态机。
 * 三端绑定（`useSyncWorkbench()` / `useSpaceAccess()`）与顶栏同步组只经这里取状态与命令；协作页改用这里持有的控制器，
 * 页面卸载只卸界面。快照不可变，变化时整体替换；键清单 {@link syncWorkbenchKeys} 是三端绑定与对称性测试的唯一来源。
 */
import { CollaborationError } from '../model.js';
import { roleOf, type Role } from '../roles.js';
import { AttentionStore, type AttentionItem, type AttentionStorage } from './attention.js';
import { CollaborationController } from './controller.js';
import { foldPending, type PendingRow, type PendingUnit } from './pending-rows.js';
import { confirmPush, type PushConfirmInput } from './push-confirm.js';
import { oversizeReason, pushLimits, type PushLimits } from './push-limits.js';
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
/** 芯片上的位置状态（ADMIN-US-249）：主干、仅在此设备、已推送、审核中、已合并。 */
export type SyncBranchState = 'trunk' | 'local' | 'pushed' | 'in-review' | 'merged';

/**
 * 当前位置（ADMIN-US-249 填充）：分支的云端标识、名称（主干位置为空）、状态、未推送条数（与 ↑N 同口径）与落后的主干版本数。
 */
export interface SyncBranch {
  readonly id: string;
  readonly name: string;
  readonly state: SyncBranchState;
  readonly unpushed: number;
  readonly behind: number;
}

/** 一轮推送或拉取的结果。 */
export interface SyncRoundResult {
  /** 本轮结束后的轮次（首轮为 1） */
  readonly round: number;
  readonly command: SyncCommand;
  readonly kind: 'success' | 'failure';
  /** 已翻译的结果文案：成功写明推送还是拉取与带单位的数量，失败写明原因与下一步 */
  readonly message: string;
  /** 推送成功时云端确认后的分支头（结果提示的 `data-branch-head`）；其余为 null */
  readonly branchHead: string | null;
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
  /** 打开推送确认条（ADMIN-US-229）；缺省是协作包的原生 DOM 确认条，单测换成替身 */
  readonly confirmPush?: (input: PushConfirmInput) => Promise<{ readonly message: string } | null>;
  /** 单个版本的上限；缺省 10000 项、4 MiB，用例调小 */
  readonly limits?: PushLimits;
}

/** 一轮的执行体返回值：成功的文案与分支头；`restart` 表示这一轮不算（捕获位过期，要重新确认）。 */
type RoundOutcome = { readonly message: string; readonly branchHead: string | null } | 'restart';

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
  /** ↓N 与算它时的依据（空间、云端主干头、本机主干头）；依据不变不重算。 */
  #pullable: number | null = null;
  #pullableKey = '';
  #centerOpen = false;
  #panel: SyncCenterPanel | undefined;
  #generation = 0;
  #recountQueued = false;
  #confirming = false;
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

  /**
   * 当前空间的本机库（ADMIN-US-238）：空间子树把它交给实体页（React 的 `RxDBProvider`、Angular 的注入、Vue 的 `provideRxDB`）。
   * 还没进空间、首次载入没完成或载入失败时为 undefined；不建立控制器。
   */
  get spaceDatabase(): TeamDatabase['rxdb'] | undefined {
    return this.#controller?.teamDatabase()?.rxdb;
  }

  /**
   * 当前空间里有没有打开着的分支（ADMIN-US-238）：没有时实体页停在主干镜像上，写入口整体停用，提示先新建或打开分支
   * （ADMIN-US-249 交付后进入空间即停在工作分支上，这一条自然成立）。
   */
  get branchOpen(): boolean {
    return !!this.#controller?.task;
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

  /**
   * 推送（ADMIN-US-229）：先拦未保存的输入（不打开确认条、不计一轮）；打开确认条，取消不计一轮；
   * 确认后按打开时记下的捕获位存成一个版本，再把本机未确认的版本逐批上传。捕获位对不上（期间别处保存过）时这一轮不算，
   * 重读清单、让用户重新确认，不会把没看过的修改存进版本。超限时在存版本之前拦下。
   */
  readonly #push = async (): Promise<void> => {
    const controller = this.#controller;
    if (!controller || this.#state.pushDisabledReason || this.#confirming) return;
    try {
      controller.ensureSaved();
    } catch (error) {
      await controller.failure(error);
      return;
    }
    let again = true;
    while (again) again = await this.#pushOnce(controller);
  };

  /** 一次确认与推送；返回 true 时捕获位已过期，要重新确认。 */
  async #pushOnce(controller: CollaborationController): Promise<boolean> {
    const database = controller.teamDatabase();
    const task = controller.task;
    if (!database || !task) return false;
    const captured = await database.tree.status();
    const { entries } = await database.tree.diff();
    const tooLarge = oversizeReason(entries, this.#deps.limits ?? pushLimits);
    if (tooLarge) {
      await this.#run('push', () => Promise.reject(new CollaborationError('limit', tooLarge)));
      return false;
    }
    const rows = await readPending(controller);
    if (!rows.length) return false;
    const expired = controller.uploadExpired();
    this.#confirming = true;
    const answer = await (this.#deps.confirmPush ?? confirmPush)({
      rows,
      branchName: task.name,
      schema: controller.schema(),
      messageLocked: captured.entryCount === 0,
      expired
    }).finally(() => (this.#confirming = false));
    if (!answer) return false;
    let restart = false;
    await this.#run('push', async () => {
      if ((await controller.commitConfirmed(answer.message, captured)) === 'stale') {
        restart = true;
        return 'restart';
      }
      await controller.uploadVersions(expired);
      database.resetSessionState();
      return pushedOutcome(controller, rows.length);
    });
    return restart;
  }

  /**
   * 拉取：重读团队页，主干落地到本机（ADMIN-US-230）；当前分支已登记、云端分支头与本机记录不同时再取远端版本。
   */
  readonly #pull = (): Promise<void> =>
    this.#run('pull', async controller => {
      await controller.refresh(true);
      const landed = await controller.pullMain();
      const task = controller.task;
      const remote = task && controller.snapshot?.tasks.find(item => item.id === task.context.taskId);
      if (task && remote && remote.head !== task.remoteHead) await controller.fetchRemote();
      const message = landed ? tx('已拉取 {v0} 个主干版本', { v0: landed }) : tx('已是最新');
      return { message, branchHead: null };
    });

  readonly #toggleCenter = (): void => {
    if (!this.#panel) return;
    this.#centerOpen = !this.#centerOpen;
    this.#panel.setOpen(this.#centerOpen);
    this.#publish();
  };

  /** 命令状态机：被停用原因拦下不计一轮；进行中拒绝再次进入；执行体返回 `restart` 不计一轮；其余轮次在结束时加一。 */
  async #run(
    command: SyncCommand,
    work: (controller: CollaborationController) => Promise<RoundOutcome>
  ): Promise<void> {
    const controller = this.#controller;
    const reason = command === 'push' ? this.#state.pushDisabledReason : this.#state.pullDisabledReason;
    if (!controller || reason) return;
    const generation = this.#generation;
    this.#running = command;
    this.#publish();
    let result: Omit<SyncRoundResult, 'round'> | null;
    try {
      const outcome = await work(controller);
      result = outcome === 'restart' ? null : { command, kind: 'success', ...outcome };
    } catch (error) {
      if (generation === this.#generation) await controller.failure(error);
      result = { command, kind: 'failure', message: failureMessage(command, error), branchHead: null };
    } finally {
      if (generation === this.#generation) this.#running = null;
    }
    if (generation !== this.#generation) return;
    if (result) this.#lastResult = { ...result, round: ++this.#round };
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
      void this.#recountPullable(controller);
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

  /**
   * 换账号或退出：关闭控制器与团队库并锁定原账号的本机任务、清空快照；迟到的结果按代次丢弃。
   * 需要处理条目只清内存，不删本机记录。
   */
  readonly #identityChanged = (): void => {
    const userId = this.#deps.session.user?.id ?? null;
    if (userId === this.#userId) return;
    this.#userId = userId;
    this.#reset(true);
    this.#publish();
  };

  #reset(lockTasks = false): void {
    this.#generation++;
    this.#detach?.();
    this.#detach = undefined;
    this.#controller?.dispose({ lockTasks });
    this.#controller = undefined;
    this.#attention?.unsubscribe();
    this.#attention = undefined;
    this.#round = 0;
    this.#running = null;
    this.#lastResult = null;
    this.#pushable = 0;
    this.#pullable = null;
    this.#pullableKey = '';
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

  /**
   * 重算 ↓N（ADMIN-US-230）：空间、云端主干头或本机主干头变了才读一次；读不出来时保留上一次的值，离线时保留并由同步组标明上次检查。
   */
  async #recountPullable(controller: CollaborationController): Promise<void> {
    const workspace = controller.workspace;
    const head = controller.snapshot?.head;
    const key = JSON.stringify([
      workspace?.teamId,
      workspace?.appId,
      head,
      controller.localMainHead(),
      controller.online
    ]);
    if (key === this.#pullableKey) return;
    this.#pullableKey = key;
    const generation = this.#generation;
    const pullable = await controller.pendingMain().catch(() => this.#pullable);
    if (generation !== this.#generation || key !== this.#pullableKey || pullable === this.#pullable) return;
    this.#pullable = pullable;
    this.#publish();
  }

  /** 重算 ↑N；读不出来（例如版本图损坏）时保留上一次的值。 */
  async #recount(): Promise<void> {
    const generation = this.#generation;
    const controller = this.#controller;
    const pushable = controller ? await countPushable(controller).catch(() => this.#pushable) : 0;
    if (generation !== this.#generation || pushable === this.#pushable) return;
    this.#pushable = pushable;
    this.#publish();
    // 实体页的撤销与重做不经写入事件：修改撤到 0 时由这里发现，系统起名的分支回到「主干」（ADMIN-US-249 AC#7）
    if (!pushable) await controller?.settleName().catch(error => controller.failure(error));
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
    signal.set(
      space ?
        {
          kind: 'space',
          ...space,
          role: this.#access.role,
          permissions: this.#access.permissions,
          // 首次载入期间位置带「载入中」：同步组宿主见到它不挂同步组（ADMIN-US-237）
          loading: !!this.#controller?.spaceLoading
        }
      : { kind: 'local' }
    );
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
      branch: branchOf(controller, this.#pushable),
      online,
      session: sessionExpired ? 'expired' : 'active',
      running: this.#running,
      round: this.#round,
      pushable: this.#pushable,
      pullable: this.#pullable,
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

/**
 * 一轮失败的结果文案：原因与下一步（ADMIN-US-229 AC#6）。结果不确定与服务暂不可用写明「结果未确认」，再推送沿用同一个版本；
 * 分叉指向「另存为新分支…」；超限只写原因。
 */
function failureMessage(command: SyncCommand, error: unknown): string {
  const code = error instanceof CollaborationError ? error.code : null;
  const reason = error instanceof Error && error.message ? error.message : tx('服务暂时不可用');
  if (command === 'pull') return tx('拉取没有完成：{v0}。可以再拉取一次', { v0: reason });
  if (code === 'limit') return reason;
  if (code === 'uncertain' || code === 'unavailable')
    return tx('推送结果未确认：{v0}。修改都在此设备，可以再推送一次', { v0: reason });
  if (code === 'diverged')
    return tx('推送没有完成：这条分支在另一台设备上已有新版本。修改都在此设备，可以在分支信息里「另存为新分支…」');
  return tx('推送没有完成：{v0}。修改仍保留在此设备，可以再推送一次', { v0: reason });
}

/**
 * 当前位置（ADMIN-US-249 的「状态与计数的来源」）：未命名的工作分支是「主干」；已命名、云端未登记是「仅在此设备」；
 * 已登记的按它最近的变更请求：待审核是「审核中」，已合并是「已合并」，其余（没有、草稿、已关闭）是「已推送」。
 * 未推送条数与 ↑N 同口径，落后数取本机记录（ADMIN-US-230 拉取落地时累加）。
 */
function branchOf(controller: CollaborationController | undefined, pushable: number): SyncBranch | null {
  const task = controller?.task;
  if (!controller || !task) return null;
  const id = task.context.taskId;
  if (task.nameSource === 'unnamed') return { id, name: '', state: 'trunk', unpushed: 0, behind: 0 };
  const prs = controller.snapshot?.prs.filter(pr => pr.taskId === id) ?? [];
  const latest = prs.find(pr => pr.status === 'review') ?? prs.find(pr => pr.status === 'merged');
  const state: SyncBranchState =
    !task.registered ? 'local'
    : latest?.status === 'review' ? 'in-review'
    : latest?.status === 'merged' ? 'merged'
    : 'pushed';
  return { id, name: task.name, state, unpushed: pushable, behind: task.behind };
}

/** 推送成功的结果：推了几项到哪条分支、主干不变，以及下一步（这条分支有没有进行中的变更请求）。 */
function pushedOutcome(controller: CollaborationController, count: number): RoundOutcome {
  const task = controller.task;
  const taskId = task?.context.taskId;
  const open = controller.snapshot?.prs.some(pr => pr.taskId === taskId && ['draft', 'review'].includes(pr.status));
  const next = open ? tx('变更请求已指向新版本，合并预览需要重新生成') : tx('下一步：创建变更请求');
  return {
    message: tx('已推送 {v0} 项到分支「{v1}」，主干未变。{v2}', { v0: count, v1: task?.name ?? '', v2: next }),
    branchHead: task?.remoteHead ?? null
  };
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
