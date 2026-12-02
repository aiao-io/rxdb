import { inject } from '@angular/core';
import { Router, type CanActivateChildFn } from '@angular/router';
import { authSession, canLeaveSpace } from '@rxdb-admin-template/collaboration/auth';
import setupRxdb from '../rxdb/setup_rxdb';

/** 登录页地址：带上登录之后要回到的地址（路径 + 查询 + 片段）。 */
export function loginUrl(target: string): string {
  return `/login?redirect=${encodeURIComponent(target)}`;
}

/**
 * 整页重新载入，不放行这次导航（ADMIN-US-222）。
 *
 * @remarks
 * 工作台库在首屏之前按全局会话本机记下的身份建好；门禁联网确认出的账号可能不是它——本机没记下身份
 * （例如上一次载入正在确认身份时被打断），或记的是另一个账号。重新载入之后按确认出的账号建库，打开它自己的库。
 * 本页之后的换号由根组件跟随，这里只管首屏。
 */
function reloadForConfirmedAccount(): Promise<never> {
  window.location.reload();
  return new Promise<never>(() => undefined);
}

/**
 * 全站登录门禁（外壳路由的 `canActivateChild`）：先等全局会话恢复身份，没有登录就带着原地址去登录页。
 * 会话建不起来（例如读不到公开配置）也按未登录处理，登录页会重试并显示原因。
 * 确认出的账号不是本页工作台库的身份时整页重新载入（{@link reloadForConfirmedAccount}）。
 */
export const requireLogin: CanActivateChildFn = async (_route, state) => {
  const session = authSession();
  const router = inject(Router);
  await session.initialize().catch(() => undefined);
  if (!session.user) return router.parseUrl(loginUrl(state.url));
  return setupRxdb().config.identity?.subject === session.user.id ? true : reloadForConfirmedAccount();
};

/**
 * 离开工作台的拦截（外壳路由的 `canActivateChild`，排在登录门禁之后，ADMIN-US-237 AC#8）：工作台里的编辑界面还有未保存的输入时，
 * 去本机数据、后退离开工作台与工作台里换页都不放行，留在原地。
 */
export const requireSpaceLeave: CanActivateChildFn = (_route, state) => canLeaveSpace(state.url);
