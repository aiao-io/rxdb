/**
 * 地址与协作界面之间的桥（ADMIN-US-237）：三端工作台布局把路由的当前地址写进来，协作界面读它、订阅它，并经它导航。
 * 与框架无关，三端同一份；同一个位置不重复通知。工作台不进地址（D-25），位置只有分区与选中的变更请求。
 */
import type { CollaborationRoute, SpaceRouteState } from './mount.js';
import { spaceRouteOf, type WorkbenchPageEntry } from './space-directory.js';

/** 一个工作台布局的路由桥。 */
export class SpaceRouteBridge implements CollaborationRoute {
  #state: SpaceRouteState;
  readonly #listeners = new Set<() => void>();

  /**
   * @param pathname - 挂载时的站内地址
   * @param go - 应用的路由导航（`replace` 为替换当前地址）
   * @param pages - 登记进工作台的自定义页面（ADMIN-US-242 AC#6）：它们的段不被替换成第一段
   */
  constructor(
    pathname: string,
    private readonly go: (path: string, replace: boolean) => void,
    private readonly pages: readonly WorkbenchPageEntry[] = []
  ) {
    this.#state = spaceRouteOf(pathname, pages).location;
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
    const { location, redirect } = spaceRouteOf(pathname, this.pages);
    if (redirect) {
      this.go(redirect, true);
      return;
    }
    const now = this.#state;
    if (now.section === location.section && now.changeId === location.changeId) return;
    this.#state = location;
    for (const listener of [...this.#listeners]) listener();
  }
}
