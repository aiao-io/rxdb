/**
 * 「我的修改」页的逐行清单（ADMIN-US-231）：修改页签的待推送清单、上次未完成上传的版本与放弃会丢掉的记录，历史页签的待拉取版本。
 *
 * @remarks
 * 只读，不算数：页面上的合计（↑N、↓N、各实体的未推送数）一律取同步工作台内核的快照，这里只给逐行清单。待推送清单与顶栏 ↑N、
 * 推送并送审的对话框用同一个折叠函数（`foldPending()`，一条记录一行）；待拉取的版本经 `versionLabel()` 呈现（ADMIN-US-230）。
 * 离线时不发请求：待拉取交回内核持有的控制器上缓存的上一次结果。
 */
import type { CommitSummary } from '../model.js';
import type { CollaborationController } from './controller.js';
import { versionLabel, type VersionLabel } from './format.js';
import { foldPending, type PendingRow } from './pending-rows.js';
import { commitLimit, currentPushLimits, oversizeReason } from './push-limits.js';
import type { TreeStatus } from './team-database.js';
import { testLimit } from './test-points.js';

/** 读清单用到的控制器成员（单测换替身）。 */
export type MyChangesSource = Pick<
  CollaborationController,
  'task' | 'teamDatabase' | 'snapshot' | 'workspace' | 'user' | 'online' | 'reader' | 'localMainHead'
>;

/** 上次未完成上传的一个版本：已存成、云端尚未确认。 */
export interface UnfinishedVersion {
  readonly id: string;
  /** 说明（用户录入，原样显示） */
  readonly message: string;
  /** 存成时间（毫秒） */
  readonly createdAt: number;
  /** 所含记录数，同一条记录计 1 */
  readonly records: number;
}

/** 修改页签的一份读取结果。 */
export interface PendingChanges {
  /** 待推送清单：一条记录一行，版本里的变更在前、工作树条目在后折叠 */
  readonly rows: readonly PendingRow[];
  /** 读取前工作树的捕获位：页底推送时交给内核，对不上即清单已变（ADMIN-US-229「核对过的清单就是推出去的」） */
  readonly captured: TreeStatus;
  /**
   * 工作树修改超过单个版本的上限时平台规划的批数（ADMIN-US-229 AC#7：页底推送框写明将分几批推送）；没有修改、单条修改本身就超限而拆不开
   * （推送时在存版本之前被拦下并写明原因）时为 undefined，一批时为 1
   */
  readonly batches: number | undefined;
  /** 「放弃修改」会丢掉的记录：只折叠工作树条目（平台的放弃作用于整棵工作树、不动已存成的版本） */
  readonly worktree: readonly PendingRow[];
  /** 上次未完成上传的版本，早的在前 */
  readonly unfinished: readonly UnfinishedVersion[];
  /** 在未完成上传的版本里改过的记录（`PendingRow.key`）：放弃之后它们仍按版本里的那份计入待推送 */
  readonly inUnfinished: ReadonlySet<string>;
}

/**
 * 读修改页签的清单：先记下工作树的捕获位，再读云端分支头之后的本机版本与工作树条目。
 *
 * @param source - 控制器
 * @returns 清单；没有打开着的分支时为 null
 */
export async function readPendingChanges(source: MyChangesSource): Promise<PendingChanges | null> {
  const task = source.task;
  const database = source.teamDatabase();
  if (!task || !database) return null;
  const captured = await database.tree.status();
  const commits =
    task.unpushed > 0 ? (await database.tree.exportCommits({ afterCommitId: task.remoteHead })).commits : [];
  const { entries } = await database.tree.diff();
  const limits = currentPushLimits();
  const planned =
    entries.length && !oversizeReason(entries, limits) ?
      await database.tree.diff({ commitLimit: commitLimit(limits) })
    : undefined;
  const versionUnits = commits.flatMap(commit => commit.units);
  return {
    rows: foldPending([...versionUnits, ...entries]),
    captured,
    batches: planned?.commitBatchCount,
    worktree: foldPending(entries),
    unfinished: commits.map(commit => ({
      id: commit.commitId,
      message: commit.message,
      createdAt: new Date(commit.createdAt).getTime(),
      records: foldPending(commit.units).length
    })),
    inUnfinished: new Set(foldPending(versionUnits).map(row => row.key))
  };
}

/**
 * 当前分支有没有审核中的变更请求（ADMIN-US-262 AC#5）：有时推送会更新它——服务端在上传的同一事务里重新生成合并预览，已有的批准不再计入。
 *
 * @param source - 控制器
 * @returns 是否有审核中的变更请求
 */
export function branchReviewing(source: Pick<MyChangesSource, 'task' | 'snapshot'>): boolean {
  const taskId = source.task?.context.taskId;
  return !!source.snapshot?.prs.some(pr => pr.taskId === taskId && pr.status === 'review');
}

/** 待拉取的一个版本。 */
export interface IncomingVersion {
  readonly id: string;
  /** 说明与人物（主干的合并版本是「合并：〈变更请求标题〉」与合并人，分支上的版本是说明原文与作者） */
  readonly label: VersionLabel;
  readonly authorId: string | null;
  /** 时间（毫秒） */
  readonly createdAt: number;
}

/** 一组待拉取的版本：主干，或当前分支在云端的新版本。 */
export interface IncomingGroup {
  readonly kind: 'main' | 'branch';
  /** 新的在前 */
  readonly versions: readonly IncomingVersion[];
  /** 读的范围：从云端头沿第一父链走到本机记下的头（不含） */
  readonly range: { readonly head: string; readonly until: string };
  /** 「继续载入」接着往前读的游标；读完时为 null */
  readonly before: string | null;
}

/** 一次读取的待拉取版本。 */
export interface IncomingVersions {
  /** 只含有新版本的组，主干在前 */
  readonly groups: readonly IncomingGroup[];
}

/** 每组首批与每次「继续载入」读多少个版本。 */
export const incomingPageSize = 100;

/** 此刻生效的每批版本数：生产里是 {@link incomingPageSize}，用例可经测试时限 `my-changes-page-size` 调小（ADMIN-US-231 AC#7）。 */
const incomingLimit = () => testLimit('my-changes-page-size', incomingPageSize);

/** 上一次在线读到的待拉取版本，按控制器（内核持有，页面卸载后仍在）缓存：离线时显示它。 */
const lastIncoming = new WeakMap<object, IncomingVersions>();

/**
 * 读待拉取的版本：在线时读云端——主干头沿第一父链到本机主干头，当前分支已登记、云端头与本机记录不同时再读它，各最近至多
 * {@link incomingPageSize} 个——并记下这次结果；离线时不发请求，交回上一次在线读到的结果。
 *
 * @param source - 控制器
 * @returns 待拉取的版本；还没进入工作台、此设备没记下本机主干头、或离线且从未读到过时为 null
 */
export async function readIncoming(source: MyChangesSource): Promise<IncomingVersions | null> {
  if (!source.online) return lastIncoming.get(source) ?? null;
  const workspace = source.workspace;
  const data = source.snapshot;
  const local = source.localMainHead();
  if (!workspace || !data || !local) return null;
  const groups: IncomingGroup[] = [];
  if (local !== data.head) groups.push(await readGroup(source, 'main', { head: data.head, until: local }));
  const task = source.task;
  const remote = task && data.tasks.find(item => item.id === task.context.taskId);
  if (task && remote && remote.head !== task.remoteHead)
    groups.push(await readGroup(source, 'branch', { head: remote.head, until: task.remoteHead }));
  const result: IncomingVersions = { groups };
  lastIncoming.set(source, result);
  return result;
}

/**
 * 「继续载入」：一组接着往前读一页（`CollaborationReader.history()`）。
 *
 * @param source - 控制器
 * @param group - 已读到的组（游标不为 null）
 * @returns 追加了这一页的组
 */
export async function readIncomingMore(source: MyChangesSource, group: IncomingGroup): Promise<IncomingGroup> {
  const workspace = source.workspace;
  if (!workspace || group.before === null) return group;
  const page = await source.reader.history(workspace, group.range, { before: group.before, limit: incomingLimit() });
  return {
    ...group,
    versions: [...group.versions, ...page.commits.map(commit => incomingVersion(source, commit))],
    before: page.nextBefore
  };
}

async function readGroup(
  source: MyChangesSource,
  kind: IncomingGroup['kind'],
  range: IncomingGroup['range']
): Promise<IncomingGroup> {
  const page = await source.reader.history(source.workspace!, range, { limit: incomingLimit() });
  return {
    kind,
    versions: page.commits.map(commit => incomingVersion(source, commit)),
    range,
    before: page.nextBefore
  };
}

function incomingVersion(source: MyChangesSource, commit: CommitSummary): IncomingVersion {
  return {
    id: commit.id,
    label: versionLabel(commit, source.snapshot?.members ?? [], source.user),
    authorId: commit.authorId,
    createdAt: new Date(commit.createdAt).getTime()
  };
}
