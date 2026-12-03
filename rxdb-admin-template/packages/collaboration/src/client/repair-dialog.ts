/**
 * 本机副本修复的引导（ADMIN-US-236）：轻修复「搬到新分支」的新分支名称与确认。
 *
 * @remarks
 * 确认是 `mirror-dirty` 遮罩上的第二步（同 ADMIN-US-250 `moved` 遮罩的放弃输入二次确认），不另开对话框：遮罩是 UI SDK 的常驻层，
 * 叠在它上面的新模态框里的点击可能被早先打开的实体表单当作外部按下吞掉。重修复的引导与核对清单随本故事的步骤三加入这里。
 */
import { button, element, modalActions, withUserContent } from './elements.js';
import { dateTime } from './format.js';
import { tx } from './translate.js';

/**
 * 「搬到新分支」的新分支名称（ADMIN-US-236 AC#2）：「找回」加按界面语言写的日期与时间，系统起名；与我已有的分支重名时内核在末尾加序号。
 *
 * @param now - 此刻（毫秒）
 * @returns 名称（已翻译）
 */
export function mirrorMoveName(now: number): string {
  return tx('找回 {v0}', { v0: dateTime(now) });
}

/** 「搬到新分支」确认的输入。 */
export interface MirrorMoveConfirm {
  /** 要搬的修改条数（遮罩上列出的记录数） */
  readonly count: number;
  /** 新分支的名称（{@link mirrorMoveName}） */
  readonly name: string;
  /** 本页有未保存的输入：搬动要先卸载编辑界面，这些输入将被放弃 */
  readonly unsaved: boolean;
  /** 返回上一步（不搬） */
  readonly cancel: () => Promise<void>;
  /** 确认搬走 */
  readonly accept: () => Promise<void>;
}

/**
 * 「搬到新分支」的确认（ADMIN-US-236 AC#2）：写明搬几条、搬到哪条新分支、搬完回到原来的位置、全程在此设备上完成；本页有未保存的输入时
 * 写明将被放弃。动作是返回与确认搬走。
 *
 * @param options - 条数、名称、未保存的输入与两个动作
 * @returns 说明与动作行
 */
export function mirrorMoveConfirm(options: MirrorMoveConfirm): HTMLElement[] {
  const text = withUserContent(
    '把这 {v0} 条修改搬到新分支「{v1}」？搬完回到原来的位置；全程在此设备上完成，不需要联网',
    { v0: options.count, v1: options.name },
    'v1',
    'block text-sm'
  );
  text.dataset['testid'] = 'mirror-move-confirm';
  const parts: HTMLElement[] = [text];
  if (options.unsaved) {
    const unsaved = element('p', '表单里未保存的输入将被放弃，不能恢复', 'text-sm text-warning');
    unsaved.dataset['testid'] = 'mirror-move-unsaved';
    parts.push(unsaved);
  }
  const cancel = button('返回', options.cancel, false, { tone: 'ghost', testid: 'mirror-move-cancel' });
  const accept = button('确认搬走', options.accept, false, { tone: 'primary', testid: 'mirror-move-accept' });
  return [...parts, modalActions(cancel, accept)];
}
