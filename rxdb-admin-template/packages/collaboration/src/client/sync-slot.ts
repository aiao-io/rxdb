/**
 * 顶栏同步组的宿主槽位（ADMIN-US-227），在轻量入口里：只订阅外壳的位置信号，在某个空间且首次载入已完成时才动态导入
 * 协作包主入口、挂上同步组；位置变回本机数据或变为载入中时卸载。三端的薄宿主都调它，内核与同步组的代码因此不进首屏。
 */
import { shellLocation, showsSyncGroup, type ShellLocationSignal } from './shell-location.js';
import type { MobileSignal } from './sync-group.js';
import type { Translate } from './translate.js';

/** 动态导入后用到的主入口成员。 */
export interface SyncSlotModule {
  mountSyncGroup: typeof import('./sync-group.js').mountSyncGroup;
  defaultSyncWorkbench: typeof import('./sync-workbench.js').defaultSyncWorkbench;
}

/** 挂载槽位的选项。 */
export interface SyncSlotOptions {
  readonly translate?: Translate;
  readonly subscribeLanguage?: (listener: () => void) => () => void;
  /** 外壳的移动端判定（`workbenchShell.isMobile`） */
  readonly mobile?: MobileSignal;
  /** 位置信号；缺省全应用共用的那一个 */
  readonly signal?: ShellLocationSignal;
  /** 导入主入口；缺省 `import('../index.js')`（单测替身） */
  readonly load?: () => Promise<SyncSlotModule>;
}

/**
 * 挂载同步组槽位。
 *
 * @param host - 容器元素（外壳顶栏 `headerEnd`，账号菜单之前）
 * @param options - 翻译、语言订阅、移动端判定
 * @returns 卸载函数
 */
export function mountSyncSlot(host: HTMLElement, options: SyncSlotOptions = {}): () => void {
  const signal = options.signal ?? shellLocation;
  const load = options.load ?? (() => import('../index.js'));
  let unmount: (() => void) | undefined;
  let attempt = 0;
  let disposed = false;
  const update = () => {
    const show = showsSyncGroup(signal.value);
    if (!show) {
      attempt++;
      unmount?.();
      unmount = undefined;
      return;
    }
    if (unmount) return;
    const current = ++attempt;
    void load().then(module => {
      if (disposed || current !== attempt || unmount || !showsSyncGroup(signal.value)) return;
      unmount = module.mountSyncGroup(host, {
        workbench: module.defaultSyncWorkbench(),
        translate: options.translate,
        subscribeLanguage: options.subscribeLanguage,
        mobile: options.mobile
      });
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
