/**
 * 「邀请记录」页（侧栏「设置」组，`/invitations`，只有成员管理者可见）：每条邀请的邮箱、权限、状态与有效期，可重发与撤销。
 * ADMIN-US-245 按角色显示并加上「已拒绝」。
 */
import type { InvitationSummary } from '../model.js';
import type { CollaborationController } from './controller.js';
import { alert, badge, button, element, section, type BadgeTone, type Perform } from './elements.js';
import { dateTime } from './format.js';
import { invite, showInvitation } from './invite-view.js';
import { permissionLabels } from './members-view.js';

/** 邀请的状态：待接受（未过期）、已过期、已接受与已撤销。 */
function invitationState(invitation: InvitationSummary): { label: string; tone: BadgeTone } {
  if (invitation.state === 'accepted') return { label: '已接受', tone: 'success' };
  if (invitation.state === 'revoked') return { label: '已撤销', tone: 'neutral' };
  if (invitation.expiresAt < Date.now()) return { label: '已过期', tone: 'warning' };
  return { label: '待接受', tone: 'info' };
}

/**
 * 「邀请记录」页的内容；还没有邀请时写明没有记录。
 *
 * @param controller - 协作控制器（邀请取自它的快照）
 * @param perform - 执行命令并处理失败
 * @returns 页面内容
 */
export function invitationsView(controller: CollaborationController, perform: Perform): HTMLElement {
  const data = controller.snapshot!;
  const view = section('邀请记录', { icon: 'link' });
  if (!data.invitations.length) {
    view.append(alert('还没有邀请记录', 'info'));
    return view;
  }
  const frame = element('div', '', 'overflow-x-auto rounded-box border border-base-300');
  const table = element('table', '', 'table table-sm');
  const head = element('thead');
  const header = element('tr');
  ['邮箱', '权限', '状态', '有效期至', '操作'].forEach(label => header.append(element('th', label)));
  head.append(header);
  const body = element('tbody');
  for (const invitation of data.invitations) {
    const row = element('tr');
    row.dataset['invitationId'] = invitation.id;
    const grants = element('td');
    const list = element('div', '', 'flex flex-wrap gap-1');
    invitation.permissions.forEach(permission => list.append(badge(permissionLabels[permission], 'ghost')));
    grants.append(list);
    const state = invitationState(invitation);
    const status = element('td');
    status.append(badge(state.label, state.tone));
    const actions = element('td');
    const bar = element('div', '', 'flex flex-wrap gap-1');
    if (invitation.state !== 'accepted')
      bar.append(
        button(
          '重发邀请',
          () =>
            perform(async () =>
              showInvitation(
                invitation.email,
                await invite(controller, {
                  id: invitation.id,
                  expectedVersion: invitation.version,
                  email: invitation.email,
                  permissions: invitation.permissions
                })
              )
            ),
          false,
          { size: 'xs', icon: 'send' }
        )
      );
    if (invitation.state === 'pending')
      bar.append(
        button(
          '撤销邀请',
          () =>
            perform(() =>
              controller.run({ type: 'revoke_invite', id: invitation.id, expectedVersion: invitation.version })
            ),
          false,
          { tone: 'ghost', size: 'xs', icon: 'x' }
        )
      );
    actions.append(bar);
    row.append(
      element('td', invitation.email, 'break-all font-medium'),
      grants,
      status,
      element('td', dateTime(invitation.expiresAt), 'whitespace-nowrap text-xs'),
      actions
    );
    body.append(row);
  }
  table.append(head, body);
  frame.append(table);
  view.append(frame);
  return view;
}
