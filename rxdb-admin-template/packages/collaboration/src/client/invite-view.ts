/**
 * 「邀请成员」页（侧栏「设置」组，`/invite`，只有成员管理者可见）：为一个邮箱创建一次性邀请链接，创建好之后显示链接并提供复制。
 * ADMIN-US-245 把权限复选换成角色选择并加上结果框的「复制邀请文案」。
 */
import { permissions, type Permission } from '../model.js';
import type { CollaborationController } from './controller.js';
import { alert, button, checkbox, element, input, modal, modalActions, section, type Perform } from './elements.js';
import { createInvitationLink } from './invitation-link.js';
import { permissionLabels } from './members-view.js';
import { tx } from './translate.js';

/**
 * 邀请有效期。服务端要求到期时间晚于它的此刻、且不超过它的此刻加 7 天，到期时间却只能按本机时钟算：
 * 少算一小时，给本机时钟偏快留出余量，免得时钟稍快的管理员每次创建或重发邀请都被拒。
 */
const invitationLifetime = 7 * 86_400_000 - 3_600_000;

/**
 * 创建（或重发）邀请：服务端只保存令牌摘要，明文令牌只出现在发给对方的链接里。
 *
 * @param controller - 协作控制器
 * @param target - 受邀邮箱与授予的权限；重发时带上原邀请的标识与版本
 * @returns 发给对方的邀请链接
 */
export async function invite(
  controller: CollaborationController,
  target: { email: string; permissions: Permission[]; id?: string; expectedVersion?: number }
): Promise<string> {
  const data = controller.snapshot!;
  const id = target.id ?? crypto.randomUUID();
  const token = `${crypto.randomUUID()}${crypto.randomUUID()}`;
  await controller.run({
    type: 'invite',
    id,
    email: target.email,
    permissions: target.permissions,
    tokenHash: token,
    expiresAt: Date.now() + invitationLifetime,
    expectedVersion: target.expectedVersion ?? 0
  });
  // 受邀人还不是成员：链接是站点根加邀请片段，地址里没有工作台标识；登录后由守卫带到「还不是成员」页并带出这条邀请（ADMIN-US-237）
  return createInvitationLink(new URL('/', location.origin).href, {
    teamId: data.teamId,
    appId: data.appId,
    id,
    token
  });
}

/**
 * 邀请创建好之后：显示链接并提供复制。
 *
 * @param email - 受邀邮箱
 * @param link - 邀请链接
 */
export function showInvitation(email: string, link: string): void {
  const { dialog, box, close } = modal('邀请已创建', {
    icon: 'user-plus',
    description: tx('把链接发给 {v0}；对方用这个邮箱登录后即可接受邀请，链接 7 天内有效。', { v0: email })
  });
  const field = input('邀请链接（发送给目标邮箱用户）', link, 'text', { size: 'md' });
  field.control.readOnly = true;
  field.control.classList.add('font-mono');
  const feedback = element('div', '', 'empty:hidden');
  const copy = button(
    '复制链接',
    async () => {
      try {
        await navigator.clipboard.writeText(link);
        feedback.replaceChildren(alert('已复制到剪贴板', 'success'));
      } catch {
        field.control.select();
        feedback.replaceChildren(alert('浏览器不允许直接复制，已选中链接，请手动复制', 'warning'));
      }
    },
    false,
    { icon: 'copy' }
  );
  box.append(field.wrapper, feedback, modalActions(copy, button('完成', close, false, { tone: 'primary' })));
  dialog.showModal();
}

/**
 * 「邀请成员」页的内容。
 *
 * @param controller - 协作控制器
 * @param perform - 执行命令并处理失败
 * @returns 页面内容
 */
export function inviteView(controller: CollaborationController, perform: Perform): HTMLElement {
  const view = section('邀请成员', {
    icon: 'user-plus',
    description: '为一个邮箱创建一次性邀请链接（7 天内有效）；对方用受邀邮箱登录后接受'
  });
  const email = input('邀请邮箱', '', 'email', { placeholder: 'name@company.com' });
  const grants = element('fieldset', '', 'space-y-2');
  grants.append(element('legend', '授予权限', 'mb-1.5 text-sm font-medium'));
  const chips = element('div', '', 'flex flex-wrap gap-x-4 gap-y-2');
  const controls = permissions.map(permission => {
    const item = checkbox(permissionLabels[permission], ['read', 'edit', 'comment'].includes(permission));
    item.control.dataset['formKey'] = `invitation:${permission}`;
    chips.append(item.wrapper);
    return { permission, control: item.control };
  });
  grants.append(chips);
  const create = button(
    '创建邀请链接',
    () =>
      perform(async () => {
        const target = {
          email: email.control.value,
          permissions: controls.filter(item => item.control.checked).map(item => item.permission)
        };
        showInvitation(target.email, await invite(controller, target));
      }),
    false,
    { tone: 'primary', icon: 'link' }
  );
  const form = element('div', '', 'grid gap-4 md:grid-cols-[minmax(0,20rem)_1fr]');
  form.append(email.wrapper, grants);
  view.append(form, create);
  return view;
}
