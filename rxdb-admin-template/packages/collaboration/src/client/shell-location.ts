/**
 * 外壳的位置信号（ADMIN-US-227）：此刻在本机数据，还是在某个空间（空间标识、空间名、我的角色）。
 *
 * @remarks
 * 在轻量入口 `@rxdb-admin-template/collaboration/auth` 里，外壳的位置标识与同步组宿主只订阅它，不导入同步工作台内核：
 * 信号是某个空间且不带「载入中」时宿主才动态导入协作包主入口挂同步组，变回本机数据或变为载入中时卸载。
 * 内核进入或离开空间、授权快照变化时写它；首次载入的「载入中」状态由 ADMIN-US-237 写入，本故事交付状态位与宿主的判断。
 */
import type { Role } from '../roles.js';
import { element } from './elements.js';
import { tx, useTranslation, type Translate } from './translate.js';

/** 位置：本机数据，或某个空间。 */
export type ShellLocation =
  | { readonly kind: 'local' }
  | {
      readonly kind: 'space';
      readonly teamId: string;
      readonly appId: string;
      readonly name: string;
      /** 我的角色；授权未知时为空 */
      readonly role: Role | null;
      /** 我在这个空间持有的权限（授权快照）；授权未知时为空。侧栏按它决定成员页等菜单项（ADMIN-US-237） */
      readonly permissions: readonly string[];
      /** 此设备对这个空间的首次载入还没完成（ADMIN-US-237） */
      readonly loading: boolean;
    };

const local: ShellLocation = Object.freeze({ kind: 'local' });

/** 可订阅的位置信号。 */
export class ShellLocationSignal {
  #value: ShellLocation = local;
  readonly #listeners = new Set<() => void>();

  /** 当前位置。 */
  get value(): ShellLocation {
    return this.#value;
  }

  /**
   * 写入位置；与当前相同时不通知。
   *
   * @param next - 新位置
   */
  set(next: ShellLocation): void {
    if (sameLocation(this.#value, next)) return;
    this.#value = Object.freeze({ ...next });
    for (const listener of [...this.#listeners]) listener();
  }

  /**
   * 订阅变化。
   *
   * @param listener - 变化时调用
   * @returns 取消订阅
   */
  subscribe(listener: () => void): () => void {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }
}

/** 全应用共用的位置信号（轻量入口与主入口引用同一个模块实例）。 */
export const shellLocation = new ShellLocationSignal();

/**
 * 位置的显示文字：本机数据为「本机数据（未同步）」，空间为空间名。
 *
 * @param location - 位置
 * @returns 已翻译的文字（空间名原样）
 */
export function shellLocationLabel(location: ShellLocation): string {
  return location.kind === 'local' ? tx('本机数据（未同步）') : location.name;
}

/**
 * 宿主该不该挂同步组：在某个空间且首次载入已完成。
 *
 * @param location - 位置
 * @returns 是否挂同步组
 */
export function showsSyncGroup(location: ShellLocation): boolean {
  return location.kind === 'space' && !location.loading;
}

/** 挂载位置标识的选项，约定同 `mountAccount`。 */
export interface ShellLocationOptions {
  readonly signal?: ShellLocationSignal;
  readonly translate?: Translate;
  readonly subscribeLanguage?: (listener: () => void) => () => void;
}

/**
 * 挂载位置标识（外壳顶栏的 `headerStart`，`data-testid="shell-location"`）；ADMIN-US-237 把它做成空间切换器的开关。
 *
 * @param host - 容器元素；卸载时清空
 * @param options - 位置信号、翻译与语言订阅
 * @returns 卸载函数
 */
export function mountShellLocation(host: HTMLElement, options: ShellLocationOptions = {}): () => void {
  useTranslation(options.translate);
  const signal = options.signal ?? shellLocation;
  const render = () => {
    const node = element('span', shellLocationLabel(signal.value), 'truncate text-sm font-medium', true);
    node.dataset['testid'] = 'shell-location';
    host.replaceChildren(node);
  };
  const unsubscribe = signal.subscribe(render);
  const unsubscribeLanguage = options.subscribeLanguage?.(render);
  render();
  return () => {
    unsubscribe();
    unsubscribeLanguage?.();
    host.replaceChildren();
  };
}

function sameLocation(a: ShellLocation, b: ShellLocation): boolean {
  if (a.kind === 'local' || b.kind === 'local') return a.kind === b.kind;
  return (
    a.teamId === b.teamId &&
    a.appId === b.appId &&
    a.name === b.name &&
    a.role === b.role &&
    a.loading === b.loading &&
    a.permissions.join() === b.permissions.join()
  );
}
