export * from './auth.js';
export * from './client/import-anonymous.js';
export type { CollaborationLabels } from './client/labels.js';
export * from './client/mount.js';
// 工作台路由（ADMIN-US-237）：三端工作台布局把地址交给协作界面
export { SpaceRouteBridge } from './client/space-route.js';
export {
  TEAM_GRANTS_ADAPTER,
  teamDatabaseName,
  teamDatabaseOptions,
  type TeamDatabaseFactory,
  type TeamScope
} from './client/team-database.js';
export * from './model.js';
// 同步工作台内核（ADMIN-US-227）：三端绑定与顶栏同步组从这里取状态与命令
export type { AttentionItem } from './client/attention.js';
// 顶栏分支芯片（ADMIN-US-249）：经同步组槽位挂载
export { describe as describeBranch, mountBranchChip, type BranchChipOptions } from './client/branch-chip.js';
export {
  mountSyncGroup,
  syncActionName,
  syncActionReason,
  type MobileSignal,
  type SyncGroupOptions,
  type SyncGroupSource
} from './client/sync-group.js';
export {
  syncDisabledReason,
  syncReasonCodes,
  type SyncCommand,
  type SyncDisabledReason
} from './client/sync-reasons.js';
export {
  SyncWorkbench,
  defaultSyncWorkbench,
  spaceAccessCommandKeys,
  spaceAccessKeys,
  syncActionOf,
  syncWorkbench,
  syncWorkbenchCommandKeys,
  syncWorkbenchKeys,
  type SpaceAccessState,
  type SyncAction,
  type SyncBranch,
  type SyncRoundResult,
  type SyncSpace,
  type SyncWorkbenchDependencies,
  type SyncWorkbenchState
} from './client/sync-workbench.js';
export { roleIds, roleLabel, roleOf, rolePresets, type Role, type RoleId } from './roles.js';
