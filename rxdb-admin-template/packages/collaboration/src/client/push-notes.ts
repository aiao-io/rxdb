/**
 * 「我的修改」页推送框上的提示（ADMIN-US-229、ADMIN-US-248、ADMIN-US-262）：推送确认条取消之后（2026-12-10），原来写在确认条里、推送之前
 * 要让用户看到的几句，改写在页底推送按钮之前——修改超过单个版本的上限时将分几批推送、分支有审核中的变更请求时推送会更新它、工作台已达配额
 * 80% 的项。每句一个元素、一个标识，没有对应情形时不渲染。
 */
import { element } from './elements.js';
import { tx } from './translate.js';
import type { UsageItem } from './usage-view.js';

/** 推送框上提示的依据（都由页面读出，页面自己不算数）。 */
export interface PushNotesInput {
  /** 修改超过单个版本的上限时要拆成几批（ADMIN-US-229 AC#7）；不给或 1 时不写 */
  readonly batches: number | undefined;
  /** 分支有审核中的变更请求：推送会更新它，合并预览随之重新生成，已有的批准不再计入（ADMIN-US-262 AC#5） */
  readonly reviewing: boolean;
  /** 工作台已达配额 80% 的项（ADMIN-US-248 AC#4，内核的 `quotaNearLimit`） */
  readonly quota: readonly UsageItem[];
}

/**
 * 推送框上的提示：分批、审核中的变更请求、接近配额，按这个顺序。
 *
 * @param input - 依据
 * @returns 各句提示；都不适用时为空
 */
export function pushNotes(input: PushNotesInput): HTMLElement[] {
  const notes: HTMLElement[] = [];
  if (input.batches && input.batches > 1) {
    const split = element(
      'p',
      tx('修改超过单个版本的上限，将分 {v0} 批推送：先在此设备上拆成 {v0} 个版本，再逐批上传', { v0: input.batches }),
      'text-xs text-info',
      true
    );
    split.dataset['testid'] = 'my-changes-batches';
    split.dataset['batches'] = String(input.batches);
    notes.push(split);
  }
  if (input.reviewing) {
    const review = element(
      'p',
      '推送会更新审核中的变更请求：合并预览随之重新生成，已有的批准要重新给出',
      'text-xs text-info'
    );
    review.dataset['testid'] = 'my-changes-review';
    notes.push(review);
  }
  for (const item of input.quota) {
    const hint = element(
      'p',
      tx('工作台的{v0}已用到配额的 {v1}%，超过配额后推送会被拒绝', {
        v0: tx(item.item === 'versions' ? '主干版本数' : '存储'),
        v1: item.percent
      }),
      'text-xs text-warning',
      true
    );
    hint.dataset['testid'] = 'my-changes-quota-hint';
    hint.dataset['item'] = item.item;
    notes.push(hint);
  }
  return notes;
}
