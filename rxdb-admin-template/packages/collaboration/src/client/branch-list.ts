/**
 * 分支页的行（ADMIN-US-253 步骤一）：本机记录里仅在此设备的分支与团队页里我名下的已登记分支合成两个分区的行，各带状态、计数与行内动作的
 * 可用性。纯函数，不读任何全局状态；数据来源与命令都在 `branch-management.ts`，画法在 `branches-view.ts`。
 *
 * @remarks
 * 状态按 C09 现算，不单独存一列：本机记录里有、云端没有登记的是「仅在此设备」；已被接替（ADMIN-US-256）、名下有已合并的变更请求、带归档
 * 标记的都进「已归档」分区，状态依次是 `succeeded`、`merged`、`archived`；其余按待审核的变更请求分「审核中」与「已推送」（升级前遗留、
 * 未送审的变更请求不改变已推送，只让归档与删除停用）。排序两个分区同一规则：仅在此设备的在前、按建分支时间新的在上，已登记的按登记先后
 * 新的在上。
 */
import type { PullRequest, Task } from '../model.js';
import type { BranchOverview } from '../reader.js';
import { tx } from './translate.js';

/** 一行的状态（`branch-row` 的 `data-branch-state`）：沿用芯片的取值，新增 `archived`。 */
export type BranchRowState = 'local' | 'pushed' | 'in-review' | 'merged' | 'succeeded' | 'archived';

/** 行所在的分区：「我的分支」与「已归档」。 */
export type BranchPartition = 'mine' | 'archived';

/** 四个管理动作：各对应功能权限表的一行（`rename-branch` 等）。 */
export type BranchManageAction = 'rename' | 'archive' | 'restore' | 'delete';

/** 行内动作（`branch-row-<动作>`）：切换、四个管理动作与查看改动。 */
export type BranchRowAction = 'switch' | BranchManageAction | 'changes';

/** 一个行内动作与它此刻停用的原因（中文原文，写明原因与出路）；可用时为 null。 */
export interface BranchRowEntry {
  readonly action: BranchRowAction;
  readonly blocked: string | null;
}

/** 分支页的一行。 */
export interface BranchRow {
  /** 分支的云端标识 */
  readonly id: string;
  /** 名称（用户内容） */
  readonly name: string;
  readonly state: BranchRowState;
  readonly partition: BranchPartition;
  /** 当前所在的分支 */
  readonly current: boolean;
  /** 已在云端登记：管理动作走服务端命令；否则只在本机 */
  readonly registered: boolean;
  /** 此设备上未推送的修改项数 */
  readonly unpushed: number;
  /** 领先的版本数：仅在此设备的分支没有；概览还没读到时为 null */
  readonly ahead: number | null;
  /** 落后的主干版本数：仅在此设备的取本机记录；已登记的取概览，还没读到时为 null */
  readonly behind: number | null;
  /** 最近推送（概览的云端分支头时间）；没有时为 null */
  readonly pushedAt: string | null;
  /** 名下最近一条变更请求（概览）；没有或还没读到时为 null */
  readonly request: BranchOverview['request'];
  /** 名下有升级前遗留、未送审的变更请求（关联的变更请求一列写明「未送审」） */
  readonly unsubmitted: boolean;
  /** 状态修订号（服务端命令的 `expectedRevision`）；仅在此设备的为 0 */
  readonly revision: number;
  /** 行内动作，按显示顺序；不出现的动作不在其中 */
  readonly actions: readonly BranchRowEntry[];
}

/** 本机记录里一条仅在此设备的分支。 */
export interface LocalBranchFact {
  readonly id: string;
  readonly name: string;
  /** 建分支时间（毫秒） */
  readonly createdAt: number;
  readonly unpushed: number;
  /** 本机记录的落后数（ADMIN-US-230 在拉取落地时累加） */
  readonly behind: number;
  /** 本机归档时间（毫秒）；没有归档为 null */
  readonly archivedAt: number | null;
  /** 本机删除了、平台分支因有子分支还留着（AC#5）：不再列出 */
  readonly deleted?: boolean;
}

/** 合成行要用到的现场。 */
export interface BranchListFacts {
  /** 我 */
  readonly userId: string;
  /** 本机记录里仅在此设备、已命名的分支 */
  readonly local: readonly LocalBranchFact[];
  /** 团队页里的分支（按登记先后） */
  readonly tasks: readonly Task[];
  /** 团队页里的变更请求（判定审核中、已合并与进行中的变更请求） */
  readonly prs: readonly Pick<PullRequest, 'id' | 'taskId' | 'status'>[];
  /** 已登记分支的概览（`admin_branch_overview`） */
  readonly overview: ReadonlyMap<string, BranchOverview>;
  /** 已登记分支在此设备上的未推送项数（本机记录；离开时记下的数） */
  readonly unpushed: ReadonlyMap<string, number>;
  /** 当前所在的分支；在主干上时为 null */
  readonly current: string | null;
  /** 当前分支此刻的未推送项数（内核现算，与 ↑N 同口径）；不给时取本机记录 */
  readonly currentUnpushed?: number;
  readonly online: boolean;
  /** 功能权限表判为可用的管理动作（无权时隐藏） */
  readonly manage: ReadonlySet<BranchManageAction>;
}

/** 停用原因（中文原文，显示前经 `tx()`）。 */
export const branchBlocks = {
  current: '这是当前所在的分支：先切到别的分支',
  request: '这条分支有进行中的变更请求：先撤回变更请求',
  offline: '需要联网：恢复联网后可用'
} as const;

/** 已登记分支的状态：已被接替、已合并、已归档进「已归档」分区，其余按待审核的变更请求。 */
function registeredState(task: Task, prs: BranchListFacts['prs']): BranchRowState {
  const own = prs.filter(pr => pr.taskId === task.id);
  if (task.succeededBy) return 'succeeded';
  if (own.some(pr => pr.status === 'merged')) return 'merged';
  if (task.archivedAt) return 'archived';
  return own.some(pr => pr.status === 'review') ? 'in-review' : 'pushed';
}

/** 每种状态下出现的行内动作（技术笔记的转换表）。 */
const actionTable: Readonly<Record<BranchRowState, readonly BranchRowAction[]>> = {
  local: ['switch', 'rename', 'archive', 'delete'],
  pushed: ['switch', 'rename', 'archive', 'delete', 'changes'],
  'in-review': ['switch', 'rename', 'archive', 'delete', 'changes'],
  archived: ['restore', 'delete', 'changes'],
  merged: ['changes'],
  succeeded: ['changes']
};

/** 一行的现场：判定动作要用的几样。 */
interface RowFacts {
  readonly state: BranchRowState;
  readonly registered: boolean;
  readonly current: boolean;
  readonly requestOpen: boolean;
}

const manageActions: ReadonlySet<BranchRowAction> = new Set(['rename', 'archive', 'restore', 'delete']);

/** 一个动作此刻停用的原因：当前分支不能归档与删除；已登记分支的管理动作要联网；有进行中的变更请求时不能归档与删除。 */
function blockOf(action: BranchRowAction, row: RowFacts, online: boolean): string | null {
  const closing = action === 'archive' || action === 'delete';
  if (closing && row.current) return branchBlocks.current;
  if (manageActions.has(action) && row.registered && !online) return branchBlocks.offline;
  return closing && row.requestOpen ? branchBlocks.request : null;
}

/** 一行的行内动作：转换表里的、管理动作要功能权限表放行、仅在此设备的没有查看改动、当前分支没有切换。 */
function actionsOf(row: RowFacts, facts: BranchListFacts): BranchRowEntry[] {
  return actionTable[row.state]
    .filter(action => !manageActions.has(action) || facts.manage.has(action as BranchManageAction))
    .filter(action => !(action === 'changes' && !row.registered))
    .filter(action => !(action === 'switch' && row.current))
    .map(action => ({ action, blocked: blockOf(action, row, facts.online) }));
}

/** 此设备上的未推送项数：当前分支取内核现算的数。 */
function unpushedOf(id: string, recorded: number, facts: BranchListFacts): number {
  return id === facts.current && facts.currentUnpushed !== undefined ? facts.currentUnpushed : recorded;
}

function localRow(entry: LocalBranchFact, facts: BranchListFacts): BranchRow {
  const state: BranchRowState = entry.archivedAt === null ? 'local' : 'archived';
  const current = entry.id === facts.current;
  return {
    id: entry.id,
    name: entry.name,
    state,
    partition: state === 'local' ? 'mine' : 'archived',
    current,
    registered: false,
    unpushed: unpushedOf(entry.id, entry.unpushed, facts),
    ahead: null,
    behind: entry.behind,
    pushedAt: null,
    request: null,
    unsubmitted: false,
    revision: 0,
    actions: actionsOf({ state, registered: false, current, requestOpen: false }, facts)
  };
}

function registeredRow(task: Task, facts: BranchListFacts): BranchRow {
  const state = registeredState(task, facts.prs);
  const own = facts.prs.filter(pr => pr.taskId === task.id);
  const unsubmitted = own.some(pr => pr.status === 'draft');
  const requestOpen = unsubmitted || own.some(pr => pr.status === 'review');
  const current = task.id === facts.current;
  const overview = facts.overview.get(task.id);
  return {
    id: task.id,
    name: task.name,
    state,
    partition: state === 'pushed' || state === 'in-review' ? 'mine' : 'archived',
    current,
    registered: true,
    unpushed: unpushedOf(task.id, facts.unpushed.get(task.id) ?? 0, facts),
    ahead: overview?.ahead ?? null,
    behind: overview?.behind ?? null,
    pushedAt: overview?.pushedAt ?? null,
    request: overview?.request ?? null,
    unsubmitted,
    revision: task.stateRevision,
    actions: actionsOf({ state, registered: true, current, requestOpen }, facts)
  };
}

/**
 * 分支页两个分区的行。
 *
 * @param facts - 本机记录、团队页、概览与此刻的现场
 * @returns 「我的分支」与「已归档」两个分区的行，各按排序规则
 */
export function branchRows(facts: BranchListFacts): { mine: BranchRow[]; archived: BranchRow[] } {
  const local = facts.local
    .filter(entry => !entry.deleted)
    .toSorted((a, b) => b.createdAt - a.createdAt)
    .map(entry => localRow(entry, facts));
  const registered = facts.tasks
    .filter(task => task.ownerId === facts.userId && !task.deletedAt)
    .toReversed()
    .map(task => registeredRow(task, facts));
  const rows = [...local, ...registered];
  return {
    mine: rows.filter(row => row.partition === 'mine'),
    archived: rows.filter(row => row.partition === 'archived')
  };
}

/** 计数封顶的写法（AC#6）：超过 100 时显示「100+」。 */
const cap = 100;

/**
 * 页面上显示的计数。
 *
 * @param count - 版本数（读取函数最多数到 101）
 * @returns 不超过 100 时原样，超过时为「100+」
 */
export function countText(count: number): string {
  return count > cap ? `${cap}+` : String(count);
}

/**
 * 落后数的可访问名称（AC#1、AC#6）：带单位，超过 100 时写「超过 100 个」。
 *
 * @param count - 落后的主干版本数
 * @returns 已翻译的说法
 */
export function behindLabel(count: number): string {
  return count > cap ? tx('落后超过 100 个主干版本') : tx('落后 {v0} 个主干版本', { v0: count });
}

/**
 * 领先数的可访问名称：带单位，超过 100 时写「超过 100 个」。
 *
 * @param count - 领先的版本数
 * @returns 已翻译的说法
 */
export function aheadLabel(count: number): string {
  return count > cap ? tx('领先超过 100 个版本') : tx('领先 {v0} 个版本', { v0: count });
}
