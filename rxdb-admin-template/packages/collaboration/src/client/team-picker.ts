/**
 * 「还不是成员」页上的接受邀请表单与离线可继续的分支（ADMIN-US-237，D-25 改写）。空间列表页与空间卡片随 D-25 下线；
 * ADMIN-US-245 把接受表单换成粘贴邀请链接的输入框与落地卡片。
 */
import { alert, button, element, input, section, type Perform } from './elements.js';
import { carriesInvitation } from './invitation-link.js';
import type { TaskEntry } from './task-ledger.js';
import { tx } from './translate.js';

/** 邀请链接输入框的标识。 */
export const invitationInputTestId = 'invitation-link-input';

/** 接受邀请与离线分支用到的动作，由挂载方提供。 */
export interface TeamPickerActions {
  perform: Perform;
  /** 离线时打开一个已解锁的本机任务（已经包在 `perform` 里）。 */
  openOffline: (entry: TaskEntry) => Promise<void>;
  /** 按邀请链接加入工作台；调用方负责包进 `perform`。 */
  acceptInvitation: (link: string) => Promise<void>;
}

/**
 * 离线冷启动时可以继续编辑的本机任务（原用户上次在线验证过、未锁定的）：离线进入的工作台列出它的。
 * @param entries 可继续的任务
 * @param actions 打开离线任务的动作
 */
export function offlineTasks(entries: readonly TaskEntry[], actions: TeamPickerActions): HTMLElement {
  const view = section('离线可继续的分支', {
    icon: 'cloud-off',
    description: '离线时只能打开上次在线验证过、仍然解锁的本机分支；联网后才能推送与审核'
  });
  const list = element('div', '', 'flex flex-wrap gap-2');
  for (const entry of entries)
    list.append(
      button(tx('离线分支：{v0}', { v0: entry.name }), () => actions.openOffline(entry), false, {
        icon: 'git-branch',
        literal: true
      })
    );
  view.append(list);
  return view;
}

/** 接受邀请的表单：邀请链接 + 「接受邀请」；页面地址就是邀请链接时预先填好并提示。 */
function invitationForm(actions: TeamPickerActions): HTMLElement {
  const form = element('div', '', 'space-y-3');
  const carried = carriesInvitation(location.href);
  if (carried) form.append(alert('已从当前地址读取邀请链接，确认后点「接受邀请」', 'info'));
  const link = input('邀请链接', carried ? location.href : '', 'text', {
    placeholder: '粘贴工作台管理员发来的邀请链接'
  });
  link.control.dataset['testid'] = invitationInputTestId;
  const accept = button('接受邀请', () => actions.perform(() => actions.acceptInvitation(link.control.value)), false, {
    tone: 'primary',
    icon: 'check'
  });
  const row = element('div', '', 'flex flex-col gap-2 sm:flex-row sm:items-end');
  link.wrapper.classList.add('flex-1');
  row.append(link.wrapper, accept);
  form.append(row);
  return form;
}

/**
 * 「还不是成员」页上的「接受工作台邀请」卡片（ADMIN-US-237 的 `not-member`）。
 * @param actions 接受邀请的动作
 */
export function invitationCard(actions: TeamPickerActions): HTMLElement {
  const card = section('接受工作台邀请', {
    icon: 'user-plus',
    description: '邀请链接由工作台管理员创建，只对受邀邮箱有效；接受后即进入工作台'
  });
  card.append(invitationForm(actions));
  return card;
}
