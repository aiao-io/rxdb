/**
 * 去「我的修改」页推送框的请求（ADMIN-US-229，2026-12-10 起）：顶栏同步按钮的推送态与联网提示里的「推送」不再弹确认条——清单、说明与
 * 推送按钮都在「我的修改」页，入口把用户带到那一页，焦点落在推送说明框。
 *
 * @remarks
 * 入口先发出请求、再导航：页面已挂载时马上收到通知；还没挂载（从别的分区跳过来）时请求留着，页面挂上之后看到它。页面只在真的能把焦点
 * 放进说明框时（挂进了文档、在修改页签上、列表一栏露着）才认领，请求只认领一次，且有时效——导航被拦下（例如表单有未保存的输入）、页面一直
 * 没有挂上时，过期的请求不再认领，免得之后任何一次打开这一页都被抢走焦点。
 * 信号全应用共用一个（同 `shellLocation`：同步组与页面引用同一个模块实例）。内置同步组与三端的替换示例都经 {@link openPushBox} 进入推送框。
 */
import { workbenchPath } from './space-directory.js';

/** 请求的时效（毫秒）：导航与页面挂载通常在一两帧内完成，留足慢机器与首次载入页面的时间。 */
export const pushBoxRequestLifetimeMs = 10_000;

let requestedAt: number | null = null;
const listeners = new Set<() => void>();

/** 发出一次请求，并通知已挂载的页面。 */
export function requestPushBox(): void {
  requestedAt = Date.now();
  for (const listener of [...listeners]) listener();
}

/**
 * 有没有一次还没认领、也没过时效的请求（只看，不认领：页面还没法落焦点时留着等下一次重绘）。
 *
 * @returns 是否有有效的请求
 */
export function hasPushBoxRequest(): boolean {
  return requestedAt !== null && Date.now() - requestedAt <= pushBoxRequestLifetimeMs;
}

/**
 * 认领请求：有效的请求只给第一个来认领的，之后为 false；过期的请求同样作废。
 *
 * @returns 是否有一次有效的请求
 */
export function takePushBoxRequest(): boolean {
  const live = hasPushBoxRequest();
  requestedAt = null;
  return live;
}

/**
 * 订阅请求（页面挂载期间订阅，收到通知后认领）。
 *
 * @param listener - 发出请求时调用
 * @returns 取消订阅
 */
export function onPushBoxRequest(listener: () => void): () => void {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

/**
 * 去「我的修改」页的推送框：先发请求、再导航到那一页。已经在那一页的修改页签上（地址就是 `/my-changes`、没有查询）时只发请求、不导航——
 * 页面收到请求就落焦点，有的路由器会为同一个地址多记一条历史。推送态的同步按钮与联网提示里的「推送」都经它，不弹确认条。
 *
 * @param navigate - 应用的路由导航
 */
export function openPushBox(navigate: (path: string) => void): void {
  requestPushBox();
  const path = workbenchPath('my-changes');
  const { pathname, search } = window.location;
  if (pathname !== path || search) navigate(path);
}
