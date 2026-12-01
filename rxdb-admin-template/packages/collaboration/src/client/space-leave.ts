/**
 * 离开空间的拦截（ADMIN-US-237 AC#8）：在轻量入口里，三端的导航守卫（React 的 `useBlocker`、Angular 的
 * `canActivateChild`、Vue 的 `beforeEach`）只问这里，不导入协作界面；协作界面挂在空间子树里时登记判定函数。
 * 编辑界面还有未保存的输入时，换空间、去本机数据与后退离开空间都被拦下。
 */

/** 判定函数：去这个站内地址是否放行。 */
export type SpaceLeaveGuard = (pathname: string) => boolean;

let current: SpaceLeaveGuard | null = null;

/**
 * 登记判定函数（同一时刻只有一个空间页）。
 *
 * @param guard - 判定函数
 * @returns 撤销登记
 */
export function registerSpaceLeaveGuard(guard: SpaceLeaveGuard): () => void {
  current = guard;
  return () => {
    if (current === guard) current = null;
  };
}

/**
 * 导航到 `to` 是否放行：没有登记判定函数（不在空间子树里）时放行。
 *
 * @param to - 目标的站内地址（可带查询与片段）
 * @returns 是否放行
 */
export function canLeaveSpace(to: string): boolean {
  return current ? current(new URL(to, 'https://app.invalid').pathname) : true;
}
