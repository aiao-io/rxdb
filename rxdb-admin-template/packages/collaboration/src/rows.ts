import type {
  Comment,
  Invitation,
  InvitationSummary,
  Notice,
  NoticeKind,
  Permission,
  PreviewStamp,
  PullRequest,
  Review,
  StoredCandidate,
  Task,
  TaskComparison,
  Thread
} from './model.js';

/**
 * 协作表的行与模型之间的转换。服务端命令路径读私有表，浏览器经 PostgREST 读 public 下的只读投影，
 * 两者列名相同，因此共用这里的行类型与转换。PostgreSQL 驱动把 bigint 读成字符串、PostgREST 读成数字，统一按数字处理。
 */
export const asNumber = (value: string | number) => Number(value);

/** PR 行。 */
export interface PrRow {
  id: string;
  task_id: string;
  author_id: string;
  title: string;
  description: string;
  target: 'shared';
  status: PullRequest['status'];
  revision: number;
  candidate_id: string | null;
  subscribers: string[];
  /** 通过后自动合并的开启者、开启时他的授权代次与来源分支头（ADMIN-US-263）；没有开启时三列都为空 */
  auto_merge_by: string | null;
  auto_merge_generation: number | null;
  auto_merge_source: string | null;
}
/**
 * 任务行（含引用表里的任务头；共享分支有根，共同起点与任务头都不为空）。名称、所有者与后五列取自分支状态行（ADMIN-US-253，只读投影
 * `admin_tasks` 连状态行读出；命令路径在取得引用行锁之后另读，`server/pg-workspace.ts`）；时间是毫秒数（bigint，驱动读成字符串）。
 */
export interface TaskRow {
  id: string;
  name: string;
  owner_id: string;
  base: string;
  origin_task_id: string | null;
  /** 接替自（ADMIN-US-256） */
  succeeded_from: string | null;
  /** 原起点（ADMIN-US-256） */
  origin_base: string | null;
  head: string;
  /** 归档时间（ADMIN-US-253） */
  archived_at: string | number | null;
  /** 删除时间（ADMIN-US-253） */
  deleted_at: string | number | null;
  /** 状态修订号（ADMIN-US-253） */
  state_revision: number;
  /** 状态最后一次变化的时间（ADMIN-US-253） */
  state_changed_at: string | number | null;
  /** 状态最后一次变化的操作者（ADMIN-US-253） */
  state_changed_by: string | null;
  /** 历任所有者（ADMIN-US-254） */
  past_owners: string[];
  /** 版本作者（ADMIN-US-254） */
  version_authors: string[];
  /** 待接收移交的接收方（ADMIN-US-254）：没有待接收的移交时为 null，下两列同 */
  transfer_to: string | null;
  /** 待接收移交的发起人（ADMIN-US-254） */
  transfer_by: string | null;
  /** 待接收移交的发起时间（ADMIN-US-254） */
  transfer_at: string | number | null;
}
/**
 * 带「被谁接替」的任务行（ADMIN-US-256）：只读投影 `admin_tasks` 现算的列；命令路径在取得行锁之后另发一条查询读它
 * （`server/pg-workspace.ts`），不与加锁的那条语句同读。
 */
export type SucceededTaskRow = TaskRow & { succeeded_by: string | null };
/** 候选行；摘要读取时 `changes` 为空数组。 */
export interface CandidateRow {
  id: string;
  pr_id: string;
  base: string;
  source: string;
  target: string;
  schema_version: number;
  policy_version: number;
  resolutions: StoredCandidate['resolutions'];
  conflicts: StoredCandidate['conflicts'];
  checks: StoredCandidate['checks'];
  actor_id: string;
  at: string | number;
  changes: StoredCandidate['changes'];
  overrides: StoredCandidate['overrides'];
}
/** 审核行。 */
export interface ReviewRow {
  id: string;
  pr_id: string;
  reviewer_id: string;
  source: string | null;
  candidate_id: string | null;
  stage_id: string;
  decision: Review['decision'];
  generation: number;
  revision: number;
  reason: string;
  at: string | number;
  dismissed_reviewer_id: string | null;
}
/** 讨论线程行（评论另读，按线程拼回）。 */
export interface ThreadRow {
  id: string;
  pr_id: string;
  candidate_id: string | null;
  record_id: string | null;
  field: string | null;
  required: boolean;
  resolved: boolean;
  resolved_candidate_id: string | null;
  revision: number;
}
/** 评论行。 */
export interface CommentRow {
  id: string;
  thread_id: string;
  author_id: string;
  body: string;
  deleted: boolean;
  revision: number;
  at: string | number;
}
/** 通知行：变更请求类带 `pr_id`，其余类别为空，由 `kind` 区分、`details` 带各类自己的标识。 */
export interface NoticeRow {
  id: string;
  user_id: string;
  pr_id: string | null;
  thread_id: string | null;
  candidate_id: string | null;
  read: boolean;
  at: string | number;
  kind: NoticeKind;
  details: Notice['details'];
}
/** 邀请行；公开投影里没有令牌摘要。 */
export interface InvitationRow {
  id: string;
  email: string;
  permissions: Permission[];
  inviter_id: string;
  version: number;
  expires_at: string | number;
  state: Invitation['state'];
  accepted_by: string | null;
}

/** PR 行的列，按表里的顺序。 */
export const prColumns = [
  'id',
  'task_id',
  'author_id',
  'title',
  'description',
  'target',
  'status',
  'revision',
  'candidate_id',
  'subscribers',
  'auto_merge_by',
  'auto_merge_generation',
  'auto_merge_source'
] as const;
/** 候选行的列（不含变更）。 */
export const candidateSummaryColumns = [
  'id',
  'pr_id',
  'base',
  'source',
  'target',
  'schema_version',
  'policy_version',
  'resolutions',
  'conflicts',
  'checks',
  'actor_id',
  'at',
  'overrides'
] as const;
/**
 * 团队页补读的预览摘要的五列（ADMIN-US-262「预览待刷新」）：标识、分支版本、主干版本、策略修订与数据模式版本，判定是否仍是当前的
 * 只要这些（`preview.ts`），不读冲突、检查与变更内容。
 */
export const previewColumns = ['id', 'source', 'target', 'policy_version', 'schema_version'] as const;
/** 预览摘要的五列（{@link previewColumns}）。 */
export type PreviewRow = Pick<CandidateRow, (typeof previewColumns)[number]>;
/** 审核行的列。 */
export const reviewColumns = [
  'id',
  'pr_id',
  'reviewer_id',
  'source',
  'candidate_id',
  'stage_id',
  'decision',
  'generation',
  'revision',
  'reason',
  'at',
  'dismissed_reviewer_id'
] as const;
/** 通知行的列。 */
export const noticeColumns = [
  'id',
  'user_id',
  'pr_id',
  'thread_id',
  'candidate_id',
  'read',
  'at',
  'kind',
  'details'
] as const;

/** PR 行转模型。 */
export const prOf = (row: PrRow): PullRequest => ({
  id: row.id,
  taskId: row.task_id,
  authorId: row.author_id,
  title: row.title,
  description: row.description,
  target: row.target,
  status: row.status,
  revision: row.revision,
  candidateId: row.candidate_id,
  subscribers: row.subscribers,
  autoMerge:
    row.auto_merge_by === null ?
      null
    : { by: row.auto_merge_by, generation: row.auto_merge_generation!, source: row.auto_merge_source! }
});
/** 可空的毫秒时间列转数字。 */
const optionalTime = (value: string | number | null) => (value === null ? null : asNumber(value));
/**
 * 任务行转模型；行里带「被谁接替」时一并带上（只读投影与命令路径读分支时都带，命令路径读来源链时不带）。可变状态（ADMIN-US-253）的时间列
 * 换成毫秒数。
 */
export const taskOf = (row: TaskRow | SucceededTaskRow): Task => ({
  id: row.id,
  name: row.name,
  ownerId: row.owner_id,
  base: row.base,
  head: row.head,
  originTaskId: row.origin_task_id,
  succeededFrom: row.succeeded_from,
  originBase: row.origin_base,
  ...('succeeded_by' in row ? { succeededBy: row.succeeded_by } : {}),
  archivedAt: optionalTime(row.archived_at),
  deletedAt: optionalTime(row.deleted_at),
  stateRevision: row.state_revision,
  stateChangedAt: optionalTime(row.state_changed_at),
  stateChangedBy: row.state_changed_by,
  pastOwners: row.past_owners,
  versionAuthors: row.version_authors,
  transfer: transferOf(row)
});
/** 待接收的移交（ADMIN-US-254）：三列同为空或同不为空，由表上的检查约束保证。 */
const transferOf = (row: TaskRow) =>
  row.transfer_to === null || row.transfer_by === null || row.transfer_at === null ?
    null
  : { toId: row.transfer_to, byId: row.transfer_by, at: asNumber(row.transfer_at) };
/** 候选行转模型（存储形态，含相对目标版本的变更）。 */
export const candidateOf = (row: CandidateRow): StoredCandidate => ({
  id: row.id,
  prId: row.pr_id,
  base: row.base,
  source: row.source,
  target: row.target,
  schemaVersion: row.schema_version,
  policyVersion: row.policy_version,
  resolutions: row.resolutions,
  conflicts: row.conflicts,
  checks: row.checks,
  actorId: row.actor_id,
  at: asNumber(row.at),
  changes: row.changes,
  overrides: row.overrides
});
/** 接替比对的投影行（ADMIN-US-257 步骤三，`admin_task_comparisons`）。 */
export interface ComparisonRow {
  task_id: string;
  from_id: string;
  pr_id: string | null;
  previous_base: string;
  base: string;
  overrides: number;
  counts: TaskComparison['counts'];
  marks: TaskComparison['marks'];
  actor_id: string;
  at: string | number;
}
/** 接替比对投影读取的列。 */
export const comparisonColumns = [
  'task_id',
  'from_id',
  'pr_id',
  'previous_base',
  'base',
  'overrides',
  'counts',
  'marks',
  'actor_id',
  'at'
] as const;
/** 接替比对行转 {@link TaskComparison}。 */
export const comparisonOf = (row: ComparisonRow): TaskComparison => ({
  taskId: row.task_id,
  fromId: row.from_id,
  prId: row.pr_id,
  previousBase: row.previous_base,
  base: row.base,
  overrides: Number(row.overrides),
  counts: row.counts,
  marks: row.marks,
  actorId: row.actor_id,
  at: asNumber(row.at)
});
/** 预览摘要的五列转成判定用的 {@link PreviewStamp}。 */
export const previewOf = (row: PreviewRow): PreviewStamp => ({
  id: row.id,
  source: row.source,
  target: row.target,
  policyVersion: row.policy_version,
  schemaVersion: row.schema_version
});
/** 审核行转模型；撤销他人阻塞意见的记录才带 `dismissedReviewerId`。 */
export const reviewOf = (row: ReviewRow): Review => {
  const review: Review = {
    id: row.id,
    source: row.source,
    prId: row.pr_id,
    reviewerId: row.reviewer_id,
    candidateId: row.candidate_id,
    stageId: row.stage_id,
    decision: row.decision,
    generation: row.generation,
    revision: row.revision,
    reason: row.reason,
    at: asNumber(row.at)
  };
  if (row.dismissed_reviewer_id !== null) review.dismissedReviewerId = row.dismissed_reviewer_id;
  return review;
};
/** 评论行转模型。 */
export const commentOf = (row: CommentRow): Comment => ({
  id: row.id,
  authorId: row.author_id,
  body: row.body,
  deleted: row.deleted,
  revision: row.revision,
  at: asNumber(row.at)
});
/** 线程行连同它的评论（按写入顺序）转模型。 */
export const threadOf = (row: ThreadRow, comments: Comment[]): Thread => ({
  id: row.id,
  prId: row.pr_id,
  candidateId: row.candidate_id,
  recordId: row.record_id,
  field: row.field,
  required: row.required,
  resolved: row.resolved,
  resolvedCandidateId: row.resolved_candidate_id,
  revision: row.revision,
  comments
});
/** 通知行转模型。 */
export const noticeOf = (row: NoticeRow): Notice =>
  // 类别决定有没有变更请求（迁移里的检查约束保证变更请求类的 pr_id 非空）：行是类别与变更请求的联合，这里是唯一一处按类别收窄
  ({
    id: row.id,
    userId: row.user_id,
    prId: row.pr_id,
    threadId: row.thread_id,
    candidateId: row.candidate_id,
    read: row.read,
    at: asNumber(row.at),
    kind: row.kind,
    details: row.details
  }) as Notice;
/** 邀请行转管理者可见的邀请视图（不含令牌摘要）。 */
export const invitationOf = (row: InvitationRow): InvitationSummary => ({
  id: row.id,
  email: row.email,
  permissions: row.permissions,
  inviterId: row.inviter_id,
  version: row.version,
  expiresAt: asNumber(row.expires_at),
  state: row.state,
  acceptedBy: row.accepted_by
});
