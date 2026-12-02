import type { Presence } from '../model.js';
import type { CollaborationController } from './controller.js';
import { avatar, button, dropdown, element, iconTile, type Perform } from './elements.js';
import { personName } from './format.js';
import { tx } from './translate.js';

/** 进入工作台之后的分区，对应工作台路由清单里的段（ADMIN-US-237）。 */
export type CollaborationView =
  | 'workspace'
  | 'prs'
  | 'history'
  | 'notifications'
  | 'members'
  | 'invite'
  | 'invitations'
  | 'protection';

/** 「设置」组的四页（ADMIN-US-237）：只对持有 manage 的成员显示，没有时回到第一个页面。 */
export const settingsViews: readonly CollaborationView[] = ['members', 'invite', 'invitations', 'protection'];

/** 页头用到的动作，由挂载方提供。 */
export interface HeaderActions {
  perform: Perform;
}

/**
 * 团队空间的页头：标题与当前空间名在左；在线成员与刷新在右。换空间在外壳顶栏的空间切换器里、换分区在侧栏里（ADMIN-US-237），
 * 连接状态在外壳顶栏的同步组里（ADMIN-US-227），账号与退出在全局账号菜单里。在线成员是 `details` 下拉，展开状态经
 * `data-disclosure-key` 在整块重绘之间保留。
 */
export function pageHeader(controller: CollaborationController, actions: HeaderActions): HTMLElement {
  const header = element('header', '', 'flex flex-wrap items-center gap-x-4 gap-y-3');
  const brand = element('div', '', 'flex min-w-0 items-center gap-2');
  brand.append(iconTile('users'), element('h1', '工作台', 'text-lg font-semibold'));
  if (controller.user && controller.snapshot && controller.workspace)
    brand.append(
      element('span', '/', 'text-base-content/70', true),
      element('span', controller.workspace.name, 'max-w-64 truncate font-medium', true)
    );
  const tools = element('div', '', 'ms-auto flex flex-wrap items-center gap-2');
  // 有操作在进行时（宿主的 aria-busy）显示一个小转圈；连接状态只在顶栏同步组显示一处（ADMIN-US-227）
  tools.append(element('span', '', 'loading loading-spinner loading-xs hidden group-aria-busy:inline-block'));
  if (controller.snapshot) tools.append(presence(controller));
  if (controller.workspace && controller.online && controller.snapshot)
    tools.append(
      button('拉取最新状态', () => actions.perform(() => controller.refresh()), false, {
        tone: 'ghost',
        icon: 'refresh-cw',
        iconOnly: true
      })
    );
  header.append(brand, tools);
  return header;
}

/** 当前用户在当前团队是否有成员管理权限。 */
export function canManage(controller: Pick<CollaborationController, 'snapshot' | 'user'>): boolean {
  return !!controller.snapshot?.members.find(m => m.id === controller.user?.id)?.permissions.includes('manage');
}

/** 每个成员一项：同一成员开了多个页面时取正在查看某个 PR 或记录的那个会话。 */
function onlineMembers(sessions: readonly Presence[]): Presence[] {
  const people = new Map<string, Presence>();
  for (const session of sessions) {
    const known = people.get(session.userId);
    if (!known || (!known.prId && !known.recordId)) people.set(session.userId, session);
  }
  return [...people.values()];
}

/** 在线成员：头像叠放 + 人数；展开后列出每个人与其正在查看的 PR 或记录（Realtime Presence，只作协作提示）。 */
function presence(controller: CollaborationController): HTMLElement {
  const data = controller.snapshot!;
  const people = onlineMembers(data.presence);
  const nameOf = (id: string) => personName(data.members, id, controller.user);
  const { details, summary, panel } = dropdown(
    'btn btn-ghost btn-sm gap-2 text-sm font-medium',
    'div',
    'z-30 w-80 space-y-2 rounded-box border border-base-300 bg-base-100 p-3 shadow-lg',
    'end'
  );
  details.dataset['disclosureKey'] = 'presence';
  const stack = element('span', '', 'flex -space-x-1.5');
  people.slice(0, 3).forEach(person => stack.append(avatar(nameOf(person.userId), 'xs')));
  summary.append(stack, element('span', tx('{v0} 人在线', { v0: people.length }), '', true));
  panel.setAttribute('data-testid', 'presence');
  panel.append(element('p', '在线成员', 'px-1 text-xs font-semibold text-base-content/70'));
  const list = element('ul', '', 'space-y-1');
  for (const person of people) {
    const item = element('li', '', 'flex items-center gap-2 rounded-field px-1 py-1');
    item.dataset['userId'] = person.userId;
    const text = element('div', '', 'min-w-0 text-sm');
    const name = element('p', nameOf(person.userId), 'truncate font-medium', true);
    if (person.userId === controller.user?.id) name.append(document.createTextNode(tx('（你）')));
    text.append(name, element('p', location(controller, person), 'truncate text-xs text-base-content/70', true));
    item.append(avatar(nameOf(person.userId), 'sm'), text);
    list.append(item);
  }
  if (!people.length) list.append(element('li', '暂无成员在线', 'px-1 text-sm text-base-content/70'));
  panel.append(list);
  return details;
}

/** 在线成员正在查看的位置：PR（显示标题）、记录，或只是在线。 */
function location(controller: CollaborationController, person: Presence): string {
  const pr = person.prId ? controller.snapshot?.prs.find(item => item.id === person.prId) : undefined;
  if (person.prId) return tx('正在查看变更请求：{v0}', { v0: pr?.title ?? person.prId });
  if (person.recordId) return tx('正在查看记录：{v0}', { v0: person.recordId });
  return tx('在线');
}
