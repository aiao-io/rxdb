/**
 * 同步部件的宿主槽位（ADMIN-US-227、ADMIN-US-249 候选阶段 D），在轻量入口里：只订阅外壳的位置信号，在工作台且首次载入已完成时才
 * 动态导入协作包主入口、挂上部件；位置变回本机数据或变为载入中时卸载。三端的薄宿主都调它，内核、芯片与同步组的代码因此不进首屏。
 *
 * @remarks
 * 外壳槽位（D-26）：
 * - {@link mountSyncSlot}：顶栏 `headerEnd`，挂同步组及其右侧的在线人数；
 * - {@link mountBranchSlot}：底部状态栏左侧扩展位，挂数据库连接点与分支芯片（ADMIN-US-249）；
 * - {@link mountStatusSlot}：底部状态栏右侧扩展位，挂状态标识与上次检查时间；
 * - {@link mountNotificationsSlot}：顶栏 `headerEnd`、同步组之后与账号菜单之前，挂通知铃铛（ADMIN-US-265）。
 */
import { shellLocation, showsSyncGroup, type ShellLocationSignal } from './shell-location.js';
import type { MobileSignal } from './sync-group.js';
import type { Translate } from './translate.js';

/** 动态导入后用到的主入口成员。 */
export interface SyncSlotModule {
  mountSyncGroup: typeof import('./sync-group.js').mountSyncGroup;
  mountPresence: typeof import('./presence-menu.js').mountPresence;
  mountBranchChip: typeof import('./branch-chip.js').mountBranchChip;
  mountSyncStatus: typeof import('./sync-status.js').mountSyncStatus;
  mountNotifications: typeof import('./notification-bell.js').mountNotifications;
  defaultSyncWorkbench: typeof import('./sync-workbench.js').defaultSyncWorkbench;
}

/** 挂载槽位的选项。 */
export interface SyncSlotOptions {
  readonly translate?: Translate;
  readonly subscribeLanguage?: (listener: () => void) => () => void;
  /** 外壳的移动端判定（`workbenchShell.isMobile`）；移动端同步组只显示图标与徽标，在线入口只写人数 */
  readonly mobile?: MobileSignal;
  /** 应用的路由导航（拉取结果的「查看本次更新」、分支菜单里的主动作）；不给时不显示这些入口 */
  readonly navigate?: (path: string) => void;
  /** 位置信号；缺省全应用共用的那一个 */
  readonly signal?: ShellLocationSignal;
  /** 导入主入口；缺省 `import('../index.js')`（单测替身） */
  readonly load?: () => Promise<SyncSlotModule>;
  /** 外壳偏好「显示在线成员」的取值；不给时始终显示（在线人数挂件随它挂卸） */
  readonly showPresence?: () => boolean;
  /** 外壳偏好「显示同步按钮」的取值；不给时始终显示（同步组随它挂卸，2026-12-08 用户拍板：顶栏按钮都能在偏好里配置） */
  readonly showSync?: () => boolean;
  /** 外壳偏好「显示通知铃铛」的取值；不给时始终显示（铃铛随它挂卸，同 2026-12-08 拍板） */
  readonly showBell?: () => boolean;
  /** 订阅偏好变化（在线人数、同步组与铃铛随偏好挂卸） */
  readonly subscribePreferences?: (listener: () => void) => () => void;
}

/** 在导入回来的主入口上挂一个部件，返回它的卸载函数。 */
type MountPart = (module: SyncSlotModule, host: HTMLElement, options: SyncSlotOptions) => () => void;

/**
 * 挂载顶栏的同步组与右侧在线成员。同步组默认显示、在线成员默认显示；外壳给了「显示同步按钮」（`showSync`）、「显示在线成员」
 * （`showPresence`）的偏好取值与订阅（`subscribePreferences`）时各自随它挂卸，互不影响。
 *
 * @param host - 容器元素（外壳顶栏 `headerEnd`，账号菜单之前）
 * @param options - 翻译、语言订阅、移动端判定与导航
 * @returns 卸载函数
 */
export function mountSyncSlot(host: HTMLElement, options: SyncSlotOptions = {}): () => void {
  return lazySlot(
    host,
    options,
    (
      module,
      target,
      { translate, subscribeLanguage, mobile, navigate, showPresence, showSync, subscribePreferences }
    ) => {
      const workbench = module.defaultSyncWorkbench();
      const sync = document.createElement('div');
      const presence = document.createElement('div');
      sync.className = presence.className = 'contents';
      target.append(sync, presence);
      let disposeSync: (() => void) | undefined;
      let disposePresence: (() => void) | undefined;
      // 同步组随偏好「显示同步按钮」、在线人数随偏好「显示在线成员」各自挂卸：偏好变化经订阅即时跟上
      const render = (): void => {
        const syncShown = showSync?.() ?? true;
        if (syncShown !== (disposeSync !== undefined)) {
          if (syncShown) {
            disposeSync = module.mountSyncGroup(sync, { workbench, translate, subscribeLanguage, mobile, navigate });
          } else {
            disposeSync?.();
            disposeSync = undefined;
          }
        }
        const shown = showPresence?.() ?? true;
        if (shown !== (disposePresence !== undefined)) {
          if (shown) {
            disposePresence = module.mountPresence(presence, {
              controller: workbench.controller(),
              translate,
              subscribeLanguage,
              mobile
            });
          } else {
            disposePresence?.();
            disposePresence = undefined;
          }
        }
      };
      const unsubscribePreferences = subscribePreferences?.(render);
      render();
      return () => {
        unsubscribePreferences?.();
        disposePresence?.();
        disposeSync?.();
      };
    }
  );
}

/**
 * 挂载底部状态栏左侧的分支芯片槽位（ADMIN-US-249 候选阶段 D）。
 *
 * @param host - 容器元素（外壳状态栏左侧扩展位）
 * @param options - 翻译、语言订阅与导航（分支菜单里的主动作打开变更请求页，ADMIN-US-262）
 * @returns 卸载函数
 */
export function mountBranchSlot(host: HTMLElement, options: SyncSlotOptions = {}): () => void {
  const signal = options.signal ?? shellLocation;
  const branch = document.createElement('span');
  branch.className = 'contents';
  const dot = document.createElement('span');
  dot.dataset['testid'] = 'database-connection-status';
  dot.setAttribute('role', 'img');
  const render = () => {
    const location = signal.value;
    if (location.kind === 'local') {
      host.replaceChildren();
      return;
    }
    const { databaseConnected } = location;
    dot.className = databaseConnected ? 'status status-sm status-success' : 'status status-sm status-error';
    const label = databaseConnected ? '数据库已连接' : '数据库未连接';
    dot.title = options.translate?.(`collaboration.${label}`, {}) ?? label;
    dot.setAttribute('aria-label', dot.title);
    if (!host.contains(dot)) host.replaceChildren(dot, branch);
  };
  const unsubscribe = signal.subscribe(render);
  const unsubscribeLanguage = options.subscribeLanguage?.(render);
  const disposeBranch = lazySlot(branch, options, (module, target, { translate, subscribeLanguage, navigate }) =>
    module.mountBranchChip(target, { workbench: module.defaultSyncWorkbench(), translate, subscribeLanguage, navigate })
  );
  render();
  return () => {
    unsubscribe();
    unsubscribeLanguage?.();
    disposeBranch();
    host.replaceChildren();
  };
}

/**
 * 挂载底部状态栏右侧的状态槽位：状态标识与上次检查时间（ADMIN-US-227，随分支芯片同批改挂）。
 *
 * @param host - 容器元素（外壳状态栏右侧扩展位）
 * @param options - 翻译与语言订阅
 * @returns 卸载函数
 */
export function mountStatusSlot(host: HTMLElement, options: SyncSlotOptions = {}): () => void {
  return lazySlot(host, options, (module, target, { translate, subscribeLanguage }) =>
    module.mountSyncStatus(target, { workbench: module.defaultSyncWorkbench(), translate, subscribeLanguage })
  );
}

/**
 * 挂载顶栏的通知铃铛槽位（ADMIN-US-265）：只在工作台的页面上、首次载入完成之后挂上，本机数据的页面上没有铃铛。外壳给了「显示通知
 * 铃铛」的偏好取值（`showBell`）与订阅时，关闭时不挂、偏好变化经订阅即时跟上。
 *
 * @param host - 容器元素（外壳顶栏 `headerEnd`，同步组之后、账号菜单之前）
 * @param options - 翻译、语言订阅与导航（点开通知到达去向）
 * @returns 卸载函数
 */
export function mountNotificationsSlot(host: HTMLElement, options: SyncSlotOptions = {}): () => void {
  return lazySlot(
    host,
    options,
    (module, target, { translate, subscribeLanguage, navigate, showBell, subscribePreferences }) => {
      const workbench = module.defaultSyncWorkbench();
      let disposeBell: (() => void) | undefined;
      const render = (): void => {
        const shown = showBell?.() ?? true;
        if (shown === (disposeBell !== undefined)) return;
        if (shown) {
          disposeBell = module.mountNotifications(target, {
            workbench: {
              controller: () => workbench.controller(),
              subscribe: listener => workbench.subscribe(listener)
            },
            translate,
            subscribeLanguage,
            navigate
          });
        } else {
          disposeBell?.();
          disposeBell = undefined;
        }
      };
      const unsubscribePreferences = subscribePreferences?.(render);
      render();
      return () => {
        unsubscribePreferences?.();
        disposeBell?.();
      };
    }
  );
}

/**
 * 按位置信号懒挂一个部件：在工作台且首次载入已完成时导入主入口并挂上，变回本机数据或载入中时卸载；导入回来时位置已变就不挂。
 */
function lazySlot(host: HTMLElement, options: SyncSlotOptions, mountPart: MountPart): () => void {
  const signal = options.signal ?? shellLocation;
  const load = options.load ?? (() => import('../index.js'));
  let unmount: (() => void) | undefined;
  let attempt = 0;
  let disposed = false;
  const update = () => {
    if (!showsSyncGroup(signal.value)) {
      attempt++;
      unmount?.();
      unmount = undefined;
      return;
    }
    if (unmount) return;
    const current = ++attempt;
    void load().then(module => {
      if (disposed || current !== attempt || unmount || !showsSyncGroup(signal.value)) return;
      // 部件放在一个不参与布局的容器里，卸载时连同容器一起清掉
      const part = document.createElement('div');
      part.className = 'contents';
      host.replaceChildren(part);
      const unmountPart = mountPart(module, part, options);
      unmount = () => {
        unmountPart();
        host.replaceChildren();
      };
    });
  };
  const unsubscribe = signal.subscribe(update);
  update();
  return () => {
    disposed = true;
    unsubscribe();
    unmount?.();
    unmount = undefined;
  };
}
