import type { CollaborationController } from './controller.js';
import { element, iconTile, userElement } from './elements.js';
import { presenceMenu } from './presence-menu.js';

/** 进入工作台之后的分区，对应工作台路由清单里的段（ADMIN-US-237）。 */
export type CollaborationView =
  | 'workspace'
  | 'dashboard'
  | 'search'
  | 'my-changes'
  | 'branches'
  | 'prs'
  | 'history'
  | 'audit'
  | 'members'
  | 'invite'
  | 'invitations'
  | 'protection'
  | 'usage'
  | 'backup';

/**
 * 工作台的页头：标题与工作台名在左；在线成员在右（{@link presenceMenu}，ADMIN-US-265）。换分区在侧栏里（ADMIN-US-237），重读元数据在同步按钮旁的「检查更新」里，
 * 连接状态在外壳顶栏的同步组里（ADMIN-US-227），账号与退出在全局账号菜单里。在线成员是 `details` 下拉，展开状态经
 * `data-disclosure-key` 在整块重绘之间保留；外壳移动端判定下只写人数（ADMIN-US-265 AC#5）。
 *
 * @param controller - 控制器
 * @param compact - 外壳的移动端判定（`workbenchShell.isMobile`），缺省为否
 * @returns 页头元素
 */
export function pageHeader(controller: CollaborationController, compact = false): HTMLElement {
  const header = element('header', '', 'flex flex-wrap items-center gap-x-4 gap-y-3');
  const brand = element('div', '', 'flex min-w-0 items-center gap-2');
  brand.append(iconTile('users'), element('h1', '工作台', 'text-lg font-semibold'));
  if (controller.user && controller.snapshot && controller.workspace)
    brand.append(
      element('span', '/', 'text-base-content/70', true),
      userElement('span', controller.workspace.name, 'max-w-64 truncate font-medium')
    );
  const tools = element('div', '', 'ms-auto flex flex-wrap items-center gap-2');
  // 有操作在进行时（宿主的 aria-busy）显示一个小转圈；连接状态只在顶栏同步组显示一处（ADMIN-US-227）
  tools.append(element('span', '', 'loading loading-spinner loading-xs hidden group-aria-busy:inline-block'));
  if (controller.snapshot) tools.append(presenceMenu(controller, { compact }));
  // 原来的「刷新团队状态」按钮下线（ADMIN-US-230 AC#9）：重读元数据走同步按钮旁的「检查更新」，拉取走同步按钮
  header.append(brand, tools);
  return header;
}
