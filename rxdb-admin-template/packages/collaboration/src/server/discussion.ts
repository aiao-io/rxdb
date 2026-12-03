import { approversNow, concludedReviewers } from '../approval.js';
import {
  demand,
  type CandidateSummary,
  type Command,
  type Environment,
  type Identity,
  type PullRequest,
  type RequestNoticeKind,
  type Thread,
  type Workspace
} from '../model.js';
import { protectionOf } from '../protection.js';
import { authorize, expected, openPr, prFor, unmergedPr } from './access.js';
import { preloaded, type Facts, type Plan, type Run } from './plan.js';

/** 能收通知的成员：仍是有效成员、持有查看权，且不是操作者本人（契约 C07「操作者本人不收到自己这一步的通知」）。 */
const reachable = (state: Workspace, actorId: string, id: string) => {
  const member = Object.hasOwn(state.members, id) ? state.members[id] : undefined;
  return id !== actorId && !!member?.active && member.permissions.includes('read');
};

/**
 * 给变更请求的订阅者与被提及者写通用的变更请求通知（`change-request`）。`except` 是同一事件里已经按类别收到通知的成员
 * （ADMIN-US-262：同一事件对同一人只写一条，具体类别优先），他们不再收这一条。
 */
export function notify(
  state: Workspace,
  userId: string,
  prId: string,
  threadId: string | null,
  mentions: string[],
  env: Environment,
  except: ReadonlySet<string> = new Set()
): void {
  const pr = prFor(state, prId);
  for (const id of new Set([...pr.subscribers, ...mentions])) {
    if (except.has(id) || !reachable(state, userId, id)) continue;
    state.notifications.push({
      id: env.id(),
      userId: id,
      prId,
      threadId,
      candidateId: pr.candidateId,
      read: false,
      at: env.now,
      kind: 'change-request',
      details: {}
    });
  }
}
/**
 * 按类别给指定的成员写变更请求通知（ADMIN-US-262：被请求审核、被请求合并、有新版本）：每人至多一条，带变更请求标识与它此刻的合并预览，
 * 详情为空（通知不含记录内容）；操作者本人、已不是有效成员或没有查看权的不写。
 *
 * @param state - 局部状态（引擎的副本）
 * @param actorId - 操作者
 * @param pr - 变更请求
 * @param kind - 通知类别
 * @param recipients - 收件人
 * @param env - 当前时间与标识生成器
 */
export function notifyMembers(
  state: Workspace,
  actorId: string,
  pr: PullRequest,
  kind: RequestNoticeKind,
  recipients: Iterable<string>,
  env: Environment
): void {
  for (const id of new Set(recipients)) {
    if (!reachable(state, actorId, id)) continue;
    state.notifications.push({
      id: env.id(),
      userId: id,
      prId: pr.id,
      threadId: null,
      candidateId: pr.candidateId,
      read: false,
      at: env.now,
      kind,
      details: {}
    });
  }
}
/**
 * 变更请求进入审核中之后（送审、请求合并、重新打开）的通知（ADMIN-US-262，契约 C07）：主干保护有审批阶段时给此刻能批准的成员写
 * 「被请求审核」（`approval.ts` 的 {@link approversNow}，作者不在其中）；无需审核时给有效且持有合并权的成员写「被请求合并」，
 * 作者（请求合并的人）不收。
 *
 * @param state - 局部状态（引擎的副本）
 * @param actorId - 操作者：送审人或重新打开的人
 * @param pr - 变更请求（已指向 `candidate`）
 * @param candidate - 这一刻生成的合并预览：前置阶段是否完成按它算
 * @param env - 当前时间与标识生成器
 */
export function notifyRequested(
  state: Workspace,
  actorId: string,
  pr: PullRequest,
  candidate: Pick<CandidateSummary, 'id'>,
  env: Environment
): void {
  if (protectionOf(state.policy.stages) !== 'none') {
    const approvers = approversNow(state.policy, state.members, state.reviews, pr, candidate);
    notifyMembers(state, actorId, pr, 'review-requested', approvers, env);
    return;
  }
  const mergers = Object.values(state.members)
    .filter(member => member.active && member.permissions.includes('merge') && member.id !== pr.authorId)
    .map(member => member.id);
  notifyMembers(state, actorId, pr, 'merge-requested', mergers, env);
}
/**
 * 审核中的变更请求有了新版本（再次推送，ADMIN-US-262）：给在它上面批准或退回修改过、此刻仍能审核的成员各写一条「有新版本」，
 * 推送者本人除外；不再给他们写「被请求审核」。
 *
 * @param state - 局部状态（引擎的副本）
 * @param actorId - 推送者
 * @param pr - 变更请求（已指向这次推送里重新生成的合并预览）
 * @param env - 当前时间与标识生成器
 */
export function notifyNewVersion(state: Workspace, actorId: string, pr: PullRequest, env: Environment): void {
  notifyMembers(state, actorId, pr, 'new-version', concludedReviewers(state.members, state.reviews, pr.id), env);
}
/** 评论锚点需要预加载的数据：锚定的那条记录在候选结果、来源与目标三处的取值；其余讨论命令不需要。 */
export function discussionPlan(state: Workspace, user: Identity, command: Command): Plan | undefined {
  if (command.type === 'thread') {
    threadGuards(state, user, command);
    return command.recordId ?
        {
          type: 'anchor',
          shared: { head: state.head, root: state.root },
          candidate: state.candidates[command.candidateId!],
          recordId: command.recordId
        }
      : undefined;
  }
  return undefined;
}
export function discussionCommand(
  state: Workspace,
  user: Identity,
  command: Command,
  env: Environment,
  run: Run
): Record<string, unknown> | undefined {
  if (command.type === 'thread') return startThread(state, user, command, env, run.facts);
  if (command.type === 'reply') {
    authorize(state, user, 'comment');
    const thread = threadFor(state, command.threadId);
    openPr(state, thread.prId);
    demand(command.body.trim(), 'invalid', '评论不能为空');
    const id = env.id();
    thread.comments.push({ id, authorId: user.id, body: command.body, deleted: false, revision: 0, at: env.now });
    thread.revision++;
    notify(state, user.id, thread.prId, thread.id, command.mentions, env);
    return { commentId: id };
  }
  if (command.type === 'edit_comment') {
    authorize(state, user, 'comment');
    const thread = threadFor(state, command.threadId);
    openPr(state, thread.prId);
    const comment = thread.comments.find(c => c.id === command.commentId);
    demand(comment && comment.authorId === user.id, 'forbidden', '只能修改自己的评论');
    expected(comment.revision, command.expectedRevision);
    demand(!comment.deleted && (command.deleted || command.body.trim()), 'invalid', '评论已删除或内容为空');
    comment.body = command.deleted ? '' : command.body;
    comment.deleted = command.deleted;
    comment.revision++;
    return { commentId: comment.id, revision: comment.revision };
  }
  if (command.type === 'resolve_thread') {
    authorize(state, user, 'comment');
    const thread = threadFor(state, command.threadId);
    // 处理讨论放宽到分支还没合并的已关闭变更请求（ADMIN-US-262 AC#13）：必须处理的讨论按分支拦着合并，撤回之后也要能解决；回复与编辑照旧
    const pr = unmergedPr(state, thread.prId);
    demand(
      thread.comments[0].authorId === user.id ||
        state.members[user.id].permissions.includes('review') ||
        state.members[user.id].permissions.includes('merge'),
      'forbidden',
      '只有线程发起者、审核者或合并者能处理线程'
    );
    expected(thread.revision, command.expectedRevision);
    thread.resolved = command.resolved;
    thread.resolvedCandidateId = command.resolved ? (pr.candidateId ?? thread.candidateId) : null;
    thread.revision++;
    return { threadId: thread.id, prId: pr.id };
  }
  if (command.type === 'subscribe') {
    authorize(state, user, 'read');
    const pr = prFor(state, command.prId);
    pr.subscribers = pr.subscribers.filter(id => id !== user.id);
    if (command.subscribed) pr.subscribers.push(user.id);
    return { subscribed: command.subscribed };
  }
  if (command.type === 'read_notice') {
    authorize(state, user, 'read');
    const notice = state.notifications.find(n => n.id === command.id && n.userId === user.id);
    demand(notice, 'not_found', '通知不存在');
    notice.read = true;
    return { noticeId: notice.id };
  }
  return undefined;
}
function threadFor(state: Workspace, id: string): Thread {
  const thread = state.threads[id];
  demand(thread, 'not_found', '讨论不存在');
  return thread;
}
/** 开始讨论前的授权与锚点校验（不含需要预加载数据才能判断的记录与字段是否属于所选版本）。 */
function threadGuards(state: Workspace, user: Identity, command: Extract<Command, { type: 'thread' }>) {
  authorize(state, user, 'comment');
  const pr = openPr(state, command.prId);
  if (command.required)
    demand(
      state.members[user.id].permissions.includes('review') || state.members[user.id].permissions.includes('merge'),
      'forbidden',
      '标记必须处理需要审核或合并权限'
    );
  if (command.candidateId)
    demand(state.candidates[command.candidateId]?.prId === pr.id, 'not_found', '合并预览不属于此变更请求');
  demand(!command.recordId || command.candidateId, 'invalid', '记录讨论必须绑定合并预览');
  demand(!command.field || command.recordId, 'invalid', '字段讨论必须绑定记录');
  demand(!state.threads[command.id] && command.body.trim(), 'invalid', '讨论已存在或内容为空');
  return pr;
}
function startThread(
  state: Workspace,
  user: Identity,
  command: Extract<Command, { type: 'thread' }>,
  env: Environment,
  facts: Facts
) {
  const pr = threadGuards(state, user, command);
  if (command.recordId) validateAnchor(command, facts);
  state.threads[command.id] = {
    id: command.id,
    prId: pr.id,
    candidateId: command.candidateId,
    recordId: command.recordId,
    field: command.field,
    required: command.required,
    resolved: false,
    resolvedCandidateId: null,
    revision: 0,
    comments: [{ id: env.id(), authorId: user.id, body: command.body, deleted: false, revision: 0, at: env.now }]
  };
  notify(state, user.id, pr.id, command.id, command.mentions, env);
  return { threadId: command.id };
}
/** 锚定的记录必须存在于候选结果、来源或目标之一，字段锚点还要存在于其中某一份的这条记录里。 */
function validateAnchor(command: Extract<Command, { type: 'thread' }>, facts: Facts): void {
  const anchor = preloaded(facts.anchor, 'discussion anchor');
  const rows = [anchor.candidate, anchor.source, anchor.target];
  demand(rows.some(Boolean), 'not_found', '记录不属于所选版本');
  demand(
    !command.field || rows.some(row => row && Object.hasOwn(row.fields, command.field!)),
    'not_found',
    '字段不属于所选版本'
  );
}
