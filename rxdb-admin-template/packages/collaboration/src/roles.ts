/**
 * 角色预设（ADMIN-US-227、契约 C08）：五个角色到六项权限的固定组合、显示名与反查。
 *
 * @remarks
 * 界面（`useSpaceAccess()` 的 `role`、成员管理的角色下拉）、服务端按预设校验、开发种子与 E2E 角色夹具共用这一份；
 * 放在 `src/` 而不是 `client/`，服务端构建也引用它。权限组合不等于任何预设时是「自定义」。
 */
import { permissions, type Permission } from './model.js';

/** 五个角色预设的标识，按权限从多到少排列。 */
export const roleIds = ['admin', 'merger', 'editor', 'reviewer', 'viewer'] as const;

/** 角色预设的标识。 */
export type RoleId = (typeof roleIds)[number];

/** 角色：五个预设之一，或权限组合不等于任何预设时的「自定义」。 */
export type Role = RoleId | 'custom';

/** 每个角色预设的权限组合（六项权限的子集，按 {@link permissions} 的顺序）。 */
export const rolePresets: Readonly<Record<RoleId, readonly Permission[]>> = {
  admin: [...permissions],
  merger: ['read', 'edit', 'comment', 'review', 'merge'],
  editor: ['read', 'edit', 'comment'],
  reviewer: ['read', 'comment', 'review'],
  viewer: ['read']
};

/** 角色的显示名（中文原文，经协作词条目录翻译）。 */
const roleLabels: Readonly<Record<Role, string>> = {
  admin: '管理员',
  merger: '合并者',
  editor: '编辑者',
  reviewer: '审核者',
  viewer: '只读成员',
  custom: '自定义'
};

/**
 * 角色的显示名。
 *
 * @param role - 角色
 * @returns 中文原文；界面显示前经 `tx()` 翻译
 */
export const roleLabel = (role: Role): string => roleLabels[role];

/**
 * 按权限组合反查角色：与某个预设的集合完全相同才是那个角色，否则是「自定义」。
 *
 * @param granted - 成员持有的权限（顺序与重复不影响结果）
 * @returns 角色
 */
export function roleOf(granted: Iterable<Permission>): Role {
  const held = new Set(granted);
  const match = roleIds.find(id => {
    const preset = rolePresets[id];
    return preset.length === held.size && preset.every(permission => held.has(permission));
  });
  return match ?? 'custom';
}
