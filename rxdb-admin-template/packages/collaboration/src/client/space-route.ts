/**
 * 地址与协作界面之间的桥（ADMIN-US-237）：三端的空间页把路由的当前地址写进来，协作界面读它、订阅它，并经它导航。
 * 与框架无关，三端同一份；同一个位置不重复通知。
 */
import type { CollaborationRoute, SpaceRouteState } from './mount.js';
import { sameSpace, spaceRouteOf } from './space-directory.js';

/** 一个空间页的路由桥。 */
export class SpaceRouteBridge implements CollaborationRoute {
  #state: SpaceRouteState;
  readonly #listeners = new Set<() => void>();

  /**
   * @param pathname - 挂载时的站内地址
   * @param go - 应用的路由导航（`replace` 为替换当前地址）
   */
  constructor(
    pathname: string,
    private readonly go: (path: string, replace: boolean) => void
  ) {
    this.#state = spaceRouteOf(pathname).location;
  }

  readonly current = (): SpaceRouteState => this.#state;

  readonly subscribe = (listener: () => void): (() => void) => {
    this.#listeners.add(listener);
    return () => void this.#listeners.delete(listener);
  };

  readonly navigate = (path: string): void => this.go(path, false);

  /**
   * 路由的地址变了：段不在路由清单里时替换成第一段，否则更新位置并通知协作界面。
   *
   * @param pathname - 新的站内地址（不带查询与片段）
   */
  follow(pathname: string): void {
    const { location, redirect } = spaceRouteOf(pathname);
    if (redirect) {
      this.go(redirect, true);
      return;
    }
    const now = this.#state;
    const same =
      now.section === location.section &&
      now.changeId === location.changeId &&
      (now.space === location.space || (!!now.space && !!location.space && sameSpace(now.space, location.space)));
    if (same) return;
    this.#state = location;
    for (const listener of [...this.#listeners]) listener();
  }
}
