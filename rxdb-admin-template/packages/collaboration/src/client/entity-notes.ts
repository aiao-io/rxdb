import type { CollaborationController } from './controller.js';
import { alert, element } from './elements.js';
import { icon } from './icons.js';

/** 实体页上方的说明用到的控制器部分。 */
export type EntityNotesController = Pick<CollaborationController, 'task' | 'unsavedInput'>;

/**
 * 工作台实体页上方只在出现时才有的说明（D-28：旧「工作台」面板撤下之后，ADMIN-US-238）。同步走顶栏，分支的状态、落后与另存在分支菜单里，
 * 待处理事项在「我的修改」页；这里只剩两件跟着实体页走的事：编辑界面里有还没保存的输入（ADMIN-US-205 AC#5，这时推送与切换都会被拦下），
 * 以及当前分支的修改来自历史版本的恢复（ADMIN-US-258）。都没有时为空，挂载方据此让整块不占位。
 *
 * @param controller - 当前分支与未保存输入
 * @returns 要显示的说明，没有时为空数组
 */
export function entityPageNotes(controller: EntityNotesController): HTMLElement[] {
  const notes: HTMLElement[] = [];
  if (controller.unsavedInput) notes.push(unsavedLine());
  if (controller.task?.restoring) notes.push(alert('修改来自历史版本的恢复，推送后形成新的版本', 'info'));
  return notes;
}

/** 「有未保存的输入」那一行：`status`，读屏在它出现、消失时读出；`data-unsaved-input` 供用例定位。 */
function unsavedLine(): HTMLElement {
  const box = element(
    'div',
    '',
    'flex items-start gap-3 rounded-box border border-warning/60 bg-warning/10 px-4 py-3 text-sm'
  );
  const line = element('p', '有未保存的输入：先在编辑界面里保存或取消，才能推送或切换分支', 'font-medium');
  line.setAttribute('role', 'status');
  line.dataset['unsavedInput'] = 'true';
  box.append(icon('triangle-alert', 'mt-0.5 size-4 text-warning'), line);
  return box;
}
