/**
 * 「还不是成员」页上的邀请入口与离线可继续的分支（ADMIN-US-237，D-25 改写）。空间列表页与空间卡片随 D-25 下线；
 * ADMIN-US-245 把预填的「接受邀请」表单换成粘贴邀请链接的输入框，加入与拒绝都在落地卡片上（`invitation-card.ts`）。
 */
import { button, element, section, type Perform } from './elements.js';
import { invitationPasteBox } from './invitation-card.js';
import type { TaskEntry } from './task-ledger.js';
import { tx } from './translate.js';

/** 离线分支用到的动作，由挂载方提供。 */
export interface TeamPickerActions {
  perform: Perform;
  /** 离线时打开一个已解锁的本机任务（已经包在 `perform` 里）。 */
  openOffline: (entry: TaskEntry) => Promise<void>;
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

/**
 * 「还不是成员」页上的邀请入口（说明之下）：粘贴工作台管理员发来的邀请链接，解析成功就打开页面上的落地卡片。
 * 离线时同样可用，卡片写明查看邀请需要联网，联网后不用刷新即显示内容。
 *
 * @param open 打开落地卡片（解析成功的邀请链接）。
 */
export function invitationEntry(open: (link: string) => void): HTMLElement {
  const entry = section('接受工作台邀请', {
    icon: 'user-plus',
    description: '粘贴邀请链接后会显示这份邀请的内容，由你决定加入或拒绝；邀请只对受邀邮箱有效'
  });
  entry.append(invitationPasteBox({ open }));
  return entry;
}
