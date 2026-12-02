/**
 * 全局认证的轻量入口（`@rxdb-admin-template/collaboration/auth`）：全局登录会话、登录页、顶栏账号菜单与回跳地址校验。
 * 三端应用的外壳（路由守卫、顶栏）在首屏就要用到它们，从这里导入不会把团队协作的其余代码带进首屏。
 */
export { mountAccount, type AccountMenuOptions } from './client/account-menu.js';
export { carriesInvitation } from './client/invitation-link.js';
export { mountLocalDataBanner, type LocalDataBannerOptions } from './client/local-data-banner.js';
export { mountLogin, type LoginPageOptions } from './client/login-page.js';
export {
  recordFilterParam,
  recordFilterParamLimit,
  recordIdsFilter,
  recordListOf,
  recordListParam,
  recordListSearch,
  showAllSearch,
  type QueryParams,
  type RecordIdsFilter,
  type RecordListState
} from './client/record-filter.js';
export { AuthSession, authSession, type AuthConfig, type MessageTone } from './client/session.js';
export { ShellLocationSignal, shellLocation, showsSyncGroup, type ShellLocation } from './client/shell-location.js';
export {
  closeSpaceTabs,
  decodeSpaceId,
  deliveredSpaceRoutes,
  encodeSpaceId,
  isLocalDataPath,
  isWorkbenchPath,
  legacyWorkbenchPath,
  localDataPath,
  localDataRoot,
  pickWorkbench,
  sameSpace,
  spaceMenuGroupLabels,
  spaceRouteOf,
  spaceRoutes,
  workbenchPath,
  type SpaceKey,
  type SpaceMenuGroup,
  type SpaceRoute,
  type SpaceRouteLocation,
  type SpaceSection,
  type SpaceTabs
} from './client/space-directory.js';
export {
  canLeaveSpace,
  registerSpaceLeaveGuard,
  registerSpaceUnsavedSink,
  reportSpaceUnsaved,
  type SpaceLeaveGuard,
  type SpaceUnsavedSink
} from './client/space-leave.js';
export { mountSyncSlot, type SyncSlotModule, type SyncSlotOptions } from './client/sync-slot.js';
export { mountWorkbenchUnreachable, type WorkbenchUnreachableOptions } from './client/workbench-unreachable.js';
export { roleLabel, type Role } from './roles.js';

/** 判断回跳地址是否还在本站用的假想源：按浏览器同一套 URL 规则解析后，源不变才算本站路径。 */
const sameSite = 'https://same-site.invalid';

/**
 * 登录之后回到哪里：只接受本站的绝对路径（以 `/` 开头），其余一律回首页，防止 `redirect` 参数被用来跳到别的站点。
 * 按浏览器的 URL 规则解析后再判断：协议相对地址（`//`）、反斜杠变体（`/\`），以及解析时会删掉的制表符与换行拼出来的
 * 协议相对地址（`/<Tab>/evil`）都会离开本站。
 * @param value 登录页地址里的 `redirect` 参数。
 */
export function redirectTarget(value: string | null | undefined): string {
  if (!value?.startsWith('/') || !URL.canParse(value, sameSite)) return '/';
  return new URL(value, sameSite).origin === sameSite ? value : '/';
}
