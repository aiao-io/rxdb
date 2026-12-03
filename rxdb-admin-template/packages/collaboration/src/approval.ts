import type { CandidateSummary, Member, Policy, PullRequest, Review, StageProgress, Task, Thread } from './model.js';

/**
 * 审批进度的纯规则：引擎裁决批准与合并时用它，浏览器展示 PR 详情时用同一份规则推导阻塞意见与阶段进度，
 * 两边看到的永远一致。`reviews` 是该 PR 的审核记录（按写入顺序），`members` 以成员 ID 为键。
 */

/** 某个审核者在 PR 上的最新审核版本号（撤销阻塞意见记在被撤销者名下）；没有审核过为 0。 */
export function reviewRevision(reviews: readonly Review[], prId: string, reviewerId: string): number {
  return reviews
    .filter(
      r =>
        r.prId === prId &&
        (r.decision === 'dismiss' ? r.dismissedReviewerId === reviewerId : r.reviewerId === reviewerId)
    )
    .reduce((revision, r) => Math.max(revision, r.revision), 0);
}
/** 成员此刻能否审核：仍是有效成员且有审核权限。`members` 以成员 ID 为键，只含有效成员时缺席即不能审核。 */
function canReview(members: Readonly<Record<string, Member>>, id: string): boolean {
  const member = Object.hasOwn(members, id) ? members[id] : undefined;
  return !!member?.active && member.permissions.includes('review');
}
/** 一条分支上仍拦着合并的两类意见（{@link branchBlockers} 的结果），各项的 `prId` 就是它所在的变更请求。 */
export interface BranchBlockers<T> {
  /** 仍生效的退回修改：每名审核者最近一次退回修改的那条记录，按审核者第一次成为拦截者的先后 */
  reviews: Review[];
  /** 未解决的必须处理讨论，按输入的顺序 */
  threads: T[];
}
/**
 * 一条分支上仍拦着合并的退回修改与必须处理的讨论（ADMIN-US-262 AC#13，契约 C12「退回修改与必须处理的讨论按分支延续」）：撤回或关闭
 * 变更请求不清除它们，同一条分支上之后的变更请求照样被拦。退回修改按审核者计，取他在这条分支各条变更请求上的最近一次结论——退回修改让他
 * 成为拦截者，之后在任一条上的批准、或针对他的撤销（不论记在哪一条上）即解除；审核者被移除或失去审核权时照旧失效——他已无法自己撤回，
 * 撤销又要求同时有管理与审核权限，不失效就可能没人解得开。与批准不同，授权代次变化本身不让阻塞意见失效：仍能审核的人随时可以自己批准
 * 撤回它，阻塞意见不因授权调整被悄悄绕过。必须处理的讨论按线程计，未解决即有效。已合并的变更请求不参与（分支此时已是终态），
 * 不在 `prs` 里的变更请求（别的分支）上的记录也不算。
 *
 * @param members - 成员，以成员标识为键
 * @param prs - 这条分支名下的变更请求
 * @param reviews - 审核记录，按写入顺序（可含别的变更请求的）
 * @param threads - 讨论线程（可含别的变更请求的）
 * @returns 仍生效的退回修改与未解决的必须处理讨论
 */
export function branchBlockers<T extends Pick<Thread, 'prId' | 'required' | 'resolved'>>(
  members: Readonly<Record<string, Member>>,
  prs: readonly Pick<PullRequest, 'id' | 'status'>[],
  reviews: readonly Review[],
  threads: readonly T[]
): BranchBlockers<T> {
  const counted = new Set(prs.filter(pr => pr.status !== 'merged').map(pr => pr.id));
  const active = new Map<string, Review>();
  for (const review of reviews.filter(r => counted.has(r.prId))) {
    if (review.decision === 'request_changes') active.set(review.reviewerId, review);
    else active.delete(review.dismissedReviewerId ?? review.reviewerId);
  }
  return {
    reviews: [...active.values()].filter(review => canReview(members, review.reviewerId)),
    threads: threads.filter(thread => counted.has(thread.prId) && thread.required && !thread.resolved)
  };
}
/**
 * 来源链的深度上限（RV-01a239c809df74599b501219fa5b274d，100 层是主会话定的默认值）：按来源链判定拦截项时最多追溯这么多条来源分支（不含这条
 * 分支本身）。合并与一键合并的加载在取锁之前一次读出来源链、最多读到这一层，超过时偏保守地以 `limit` 拒绝（读不到的来源分支上可能还有拦截项）；
 * 读取同样读到这一层就停，写明来源链过长。另存本身不限深度；更新分支（接替登记，ADMIN-US-256）每次多一层，到上限时以 `limit` 拒绝，不登记
 * 一条永远无法合并的分支（默认做法，待产品确认）。改这个值要一并改拒绝与停用原因里写明的层数（「来源链过长（超过 100 层）」「来源链已达
 * 100 层上限」）。
 */
export const lineageLimit = 100;
/**
 * 一条分支在来源链上的上一条（ADMIN-US-262 AC#14、ADMIN-US-256）：另存所依据的分支（`originTaskId`），或被它接替的分支（`succeededFrom`）。
 * 一条分支至多有其中一项：另存不继承接替关系，接替分支没有另存来源。接替分支同样带着被接替分支上仍生效的退回修改与必须处理的讨论
 * （默认做法，待产品确认：否则「撤回 → 更新分支 → 在接替分支上送审或一键合并」就绕过了仍生效的退回修改）。
 *
 * @param task - 分支
 * @returns 上一条分支的标识；都没有时为 null
 */
export const originOf = (task: Pick<Task, 'originTaskId' | 'succeededFrom'>): string | null =>
  task.originTaskId ?? task.succeededFrom;
/**
 * 一条分支的来源链（ADMIN-US-262 AC#14，契约 C12「另存为新分支随之延续」；ADMIN-US-256 起也沿接替关系）：这条分支本身，再沿
 * {@link originOf} 依次是它另存所依据或接替的分支、那条分支的上一条……从近到远，每条只走一次。来源分支的记录不在 `tasks` 里时写到它为止
 * （它的来源无从得知）。最多追溯到第 {@link lineageLimit} + 1 条来源分支：多出的那一条只说明来源链超过了上限（{@link lineageTooLong}），
 * 不参与判定。
 *
 * @param tasks - 手边的分支，以分支标识为键
 * @param taskId - 分支
 * @returns 分支标识，从这条分支本身起
 */
export function lineageOf(
  tasks: Readonly<Record<string, Pick<Task, 'id' | 'originTaskId' | 'succeededFrom'>>>,
  taskId: string
): string[] {
  const chain = [taskId];
  let origin = Object.hasOwn(tasks, taskId) ? originOf(tasks[taskId]) : null;
  while (origin !== null && !chain.includes(origin) && chain.length <= lineageLimit + 1) {
    chain.push(origin);
    origin = Object.hasOwn(tasks, origin) ? originOf(tasks[origin]) : null;
  }
  return chain;
}
/**
 * 来源链（{@link lineageOf} 的结果）是否超过了深度上限：来源分支多于 {@link lineageLimit} 条。按来源链判定只看前 {@link lineageLimit} 条
 * 来源分支，超过时合并与一键合并以 `limit` 拒绝（RV-01a239c809df74599b501219fa5b274d）。
 *
 * @param chain - 来源链，从这条分支本身起
 * @returns 超过上限时为 true
 */
export const lineageTooLong = (chain: readonly string[]): boolean => chain.length > lineageLimit + 1;
/**
 * 一条分支连同它的来源链上仍拦着合并的退回修改与必须处理的讨论（ADMIN-US-262 AC#14，契约 C12「另存为新分支随之延续」）：另存出的新分支
 * 带着原分支上仍生效的拦截项。来源链上各条分支按 {@link branchBlockers} 分别判定、取并集——解除仍在原来那条分支的变更请求上进行，新分支上的
 * 批准不解除原分支上的退回修改。来源链上已合并的分支（有一条已合并的变更请求，终态）不参与；这条分支自己照旧按变更请求判定（已合并的那一条
 * 不参与，AC#13），升级前留下的、已合并分支上的其余几条仍拦着它们自己的合并。
 *
 * @param members - 成员，以成员标识为键
 * @param branches - 这条分支与来源链上各条分支名下的变更请求，从近到远（{@link lineageOf} 的顺序，这条分支在最前）
 * @param reviews - 审核记录，按写入顺序（可含别的变更请求的）
 * @param threads - 讨论线程（可含别的变更请求的）
 * @returns 仍生效的退回修改与未解决的必须处理讨论，各项的 `prId` 是它所在的变更请求
 */
export function lineageBlockers<T extends Pick<Thread, 'prId' | 'required' | 'resolved'>>(
  members: Readonly<Record<string, Member>>,
  branches: readonly (readonly Pick<PullRequest, 'id' | 'status'>[])[],
  reviews: readonly Review[],
  threads: readonly T[]
): BranchBlockers<T> {
  const found = branches
    .filter((prs, index) => index === 0 || !prs.some(pr => pr.status === 'merged'))
    .map(prs => branchBlockers(members, prs, reviews, threads));
  return { reviews: found.flatMap(item => item.reviews), threads: found.flatMap(item => item.threads) };
}
/**
 * 一次批准是否对当前候选有效：批准的就是这个候选、审核者不是 PR 作者、仍是有审核权的有效成员，
 * 且授权代次没有变过（授权变更后旧批准作废）。
 */
function validApproval(
  members: Readonly<Record<string, Member>>,
  pr: PullRequest,
  candidate: Pick<CandidateSummary, 'id'>,
  review: Review
): boolean {
  return (
    review.decision === 'approve' &&
    review.candidateId === candidate.id &&
    review.reviewerId !== pr.authorId &&
    canReview(members, review.reviewerId) &&
    members[review.reviewerId].generation === review.generation
  );
}
/**
 * 此刻能批准这条变更请求的成员（ADMIN-US-262「被请求审核」的收件人，契约 C05、C07）：有效、持有审核权、不在排除名单内，并在某个前置
 * 已完成的阶段合格（阶段不指定审核人，或名单里有他）。送审与重新打开时预览是新的、还没有批准，所以就是在没有前置的阶段合格的成员；
 * 只在后续阶段合格的审核者等前置阶段完成（ADMIN-US-263 的另一类通知）。排除名单今天只有变更请求作者，与批准是否有效同一条；
 * 分支的历任所有者与版本作者随 ADMIN-US-254 并入。零个审批阶段（无需审核）时不需要批准，没有人。
 *
 * @param policy - 审批策略
 * @param members - 成员，以成员标识为键
 * @param reviews - 这条变更请求的审核记录（按写入顺序）
 * @param pr - 变更请求
 * @param candidate - 它的当前预览：前置阶段是否完成按针对这份预览的有效批准算
 * @returns 成员标识，按成员的顺序
 */
export function approversNow(
  policy: Policy,
  members: Readonly<Record<string, Member>>,
  reviews: readonly Review[],
  pr: PullRequest,
  candidate: Pick<CandidateSummary, 'id'>
): string[] {
  const complete = new Set(
    stageProgress(policy, members, reviews, pr, candidate)
      .filter(stage => stage.complete)
      .map(stage => stage.id)
  );
  const open = policy.stages.filter(stage => stage.after.every(id => complete.has(id)));
  return Object.keys(members).filter(
    id =>
      canReview(members, id) &&
      id !== pr.authorId &&
      open.some(stage => !stage.reviewers.length || stage.reviewers.includes(id))
  );
}
/**
 * 在这条变更请求上给过结论的审核者（ADMIN-US-262「有新版本」的收件人，契约 C07「我批准或退回过的变更请求有了新版本」）：
 * 批准或退回修改过、此刻仍能审核的成员，每人一次。撤销别人的阻塞意见记在撤销者名下，但不是他对这条变更请求的结论，不算。
 *
 * @param members - 成员，以成员标识为键
 * @param reviews - 审核记录（按写入顺序，可含别的变更请求）
 * @param prId - 变更请求标识
 * @returns 成员标识，按第一次给出结论的顺序
 */
export function concludedReviewers(
  members: Readonly<Record<string, Member>>,
  reviews: readonly Review[],
  prId: string
): string[] {
  const concluded = reviews
    .filter(review => review.prId === prId && review.decision !== 'dismiss')
    .map(review => review.reviewerId);
  return [...new Set(concluded)].filter(id => canReview(members, id));
}
/** 当前候选在各审批阶段的进度：每个审核者在该阶段的最新审核里，有效批准且是阶段指定审核人（未指定则任何人）的人数。 */
export function stageProgress(
  policy: Policy,
  members: Readonly<Record<string, Member>>,
  reviews: readonly Review[],
  pr: PullRequest,
  candidate: Pick<CandidateSummary, 'id'>
): StageProgress[] {
  return policy.stages.map(stage => {
    const latest = new Map<string, Review>();
    for (const review of reviews.filter(r => r.prId === pr.id && r.stageId === stage.id))
      latest.set(review.reviewerId, review);
    const approved = [...latest.values()].filter(
      r =>
        validApproval(members, pr, candidate, r) && (!stage.reviewers.length || stage.reviewers.includes(r.reviewerId))
    );
    return {
      id: stage.id,
      name: stage.name,
      minimum: stage.minimum,
      approved: approved.length,
      complete: approved.length >= stage.minimum
    };
  });
}
