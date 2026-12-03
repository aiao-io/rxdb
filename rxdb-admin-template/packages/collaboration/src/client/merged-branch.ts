/**
 * 已合并分支的需要处理条目（ADMIN-US-235 步骤三）：作者的分支被合并、此设备在上面还有未推送的修改时，从得知合并起就有一条 `merged`
 * 条目写明这些修改的去向——拉取时搬到一条以最新主干为起点的新分支；搬完写明搬到哪条分支，可查看、可关闭；与主干新版本不一致搬不动时
 * 写明哪几项，给出导出与放弃。条目由本机记录（{@link MergedMove}）与团队页现算，各标签页各自算出。
 *
 * @remarks
 * 同一事件只进一个入口（契约 C07）：条目在的期间，这条变更请求名下、不带讨论标识的未读通知从本设备的通知列表与未读数里扣除
 * （{@link mergedNotices}），条目关闭时标为已读。
 */
import type { Notice, PullRequest } from '../model.js';
import { attentionActions, type AttentionItem } from './attention.js';
import { problemParts } from './carry.js';
import type { MergedMove, TaskEntry } from './task-ledger.js';
import { tx } from './translate.js';

/** 一条已合并的本机分支：本机记录与使它成为已合并的那条变更请求。 */
export interface MergedBranch {
  readonly entry: TaskEntry;
  readonly pr: PullRequest;
}

/**
 * 已合并分支的条目：还没处理、有未推送修改的写明拉取时搬走（动作「搬到新分支」）；已搬走、还没关闭的写明搬到哪条分支（查看、关闭）；
 * 搬不动的写明不一致的那几项（导出、放弃）；已放弃、已关闭与没有未推送修改的没有条目。
 *
 * @param branches - 我在这个工作台里已合并的本机分支
 * @param current - 当前分支与它此刻的 ↑N（当前分支的未推送数由内核现算，其余取本机记录）
 * @returns 条目，每条分支至多一条
 */
export function mergedItems(
  branches: readonly MergedBranch[],
  current: { readonly id: string; readonly pushable: number } | null
): AttentionItem[] {
  return branches.flatMap(({ entry, pr }) => {
    const unpushed = entry.context.taskId === current?.id ? current.pushable : entry.unpushed;
    const shown = describe(entry.mergedMove, unpushed);
    if (!shown) return [];
    return [
      {
        id: `merged:${entry.context.taskId}`,
        kind: 'merged' as const,
        subkind: entry.mergedMove?.state ?? 'pending',
        branchId: entry.context.taskId,
        branchName: entry.name,
        createdAt: entry.createdAt,
        ...shown,
        details: [{ label: '变更请求', value: pr.id }],
        blocks: false,
        relatesTo: pr.id
      }
    ];
  });
}

/** 条目的原因、参数与动作；不需要条目时为 null。 */
function describe(
  move: MergedMove | undefined,
  unpushed: number
): Pick<AttentionItem, 'reason' | 'values' | 'actions'> | null {
  if (!move)
    return unpushed ?
        {
          reason: '这条分支已合并，{v0} 项修改将在拉取时搬到一条以最新主干为起点的新分支',
          values: { v0: unpushed },
          actions: [attentionActions.move]
        }
      : null;
  if (move.state === 'moved')
    return move.dismissed ? null : (
        {
          reason: '这条分支已合并，{v0} 项修改已搬到分支「{v1}」',
          values: { v0: move.count, v1: move.name },
          actions: [attentionActions['open-branch'], attentionActions.dismiss]
        }
      );
  if (move.state === 'blocked')
    return {
      reason:
        '这条分支已合并，修改与主干新版本不一致，没有搬：{v0}。可先导出清单，回到主干后重新录入需要保留的修改，再放弃这些修改',
      values: {
        v0: move.problems.map(problem => tx(problemParts(problem).template, problemParts(problem).values)).join('；')
      },
      actions: [attentionActions.export, attentionActions.discard]
    };
  return null;
}

/**
 * 条目承接的通知（同一事件只进一个入口）：条目对应的变更请求名下、不带讨论标识的未读通知。
 *
 * @param items - 需要处理里的 `merged` 条目
 * @param notices - 通知
 * @returns 通知标识
 */
export function mergedNotices(items: readonly AttentionItem[], notices: readonly Notice[]): string[] {
  const prs = new Set(items.filter(item => item.kind === 'merged').map(item => item.relatesTo));
  return notices
    .filter(notice => !notice.read && notice.threadId === null && notice.prId !== null && prs.has(notice.prId))
    .map(notice => notice.id);
}
