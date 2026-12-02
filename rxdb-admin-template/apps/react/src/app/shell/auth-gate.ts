import { authSession } from '@rxdb-admin-template/collaboration/auth';
import { redirect } from 'react-router-dom';
import setupRxdb from '../rxdb/setup_rxdb';

/**
 * 登录页地址：`redirect` 只带登录之后要回到的路径与查询；地址里的片段（邀请链接的 `#join=…`）原样放在登录页自己地址的片段里
 * （`/login?redirect=%2F#join=…`），不编码进查询参数——令牌因此不会出现在登录页的请求行与代理日志里（ADMIN-US-245）。
 */
export function loginUrl(target: string): string {
  const [path, ...fragment] = target.split('#');
  return `/login?redirect=${encodeURIComponent(path)}${fragment.length ? `#${fragment.join('#')}` : ''}`;
}

/**
 * 登录成功之后整页载入的地址：目标路径接上登录页自己地址里的片段（邀请片段），回到「还不是成员」页上的落地卡片。
 * 目标本身带片段（旧形态的登录页地址）时保持原样。
 */
export function returnTo(target: string, fragment: string): string {
  return target.includes('#') ? target : `${target}${fragment}`;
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
 * 全站登录门禁（布局路由的 loader）：先等全局会话恢复身份，没有登录就带着原地址去登录页。
 * 会话建不起来（例如读不到公开配置）也按未登录处理，登录页会重试并显示原因。
 * 首次打开时片段（邀请链接的 `#join=…`）不在请求地址里，从浏览器地址补上。
 * 确认出的账号不是本页工作台库的身份时整页重新载入（{@link reloadForConfirmedAccount}）。
 */
export async function requireLogin({ request }: { request: Request }): Promise<null> {
  const session = authSession();
  await session.initialize().catch(() => undefined);
  if (session.user)
    return setupRxdb().config.identity?.subject === session.user.id ? null : reloadForConfirmedAccount();
  const url = new URL(request.url);
  const hash = url.pathname === window.location.pathname ? window.location.hash : '';
  throw redirect(loginUrl(`${url.pathname}${url.search}${hash}`));
}
