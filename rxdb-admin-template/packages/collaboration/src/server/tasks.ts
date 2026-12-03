import { applyVerified } from '../changes.js';
import { commitBatchLimit } from '../commit.js';
import {
  demand,
  type Command,
  type Commit,
  type Environment,
  type Identity,
  type PullRequest,
  type Task,
  type Workspace
} from '../model.js';
import { protectionOf } from '../protection.js';
import { assertChangesFit, schemaModel } from '../schema.js';
import { mainActionOf } from '../submission.js';
import { authorize, branchMerged, editTask, expected, managePr, prFor, taskFor } from './access.js';
import { notifyNewVersion, notifyRequested } from './discussion.js';
import { assertBranchClear, generatePreview, mergeIntoMain, previewInputs, previewSummary } from './governance.js';
import { preloaded, type MergeDeclaration, type Plan, type Run } from './plan.js';

type Submit = Extract<Command, { type: 'submit' }>;
type MergeBranch = Extract<Command, { type: 'merge_branch' }>;
type PrState = Extract<Command, { type: 'pr_state' }>;
type Upload = Extract<Command, { type: 'upload' }>;

/** 分支是否已合并，见 `access.ts` 的 {@link branchMerged}。 */
const merged = (state: Workspace, task: Task) => branchMerged(state, task.id);
/** 分支上进行中的变更请求（未送审的草稿或审核中），C09：一条分支至多一条。 */
const ongoing = (pr: PullRequest) => pr.status === 'draft' || pr.status === 'review';

/**
 * 上传、另存分叉、送审与重新打开需要预加载的数据：上传与分叉要命令里已存在的提交、新提交改动到的记录在起点时的内容（只按这些记录推导），
 * 分叉另需原任务头到共同起点的路径；上传到有审核中变更请求的分支，以及送审与改为待审核，另要生成合并预览的三方输入
 * （ADMIN-US-262）。其余任务命令不需要。
 */
export function taskPlan(state: Workspace, user: Identity, command: Command): Plan | undefined {
  if (command.type === 'submit') {
    const { task, draft } = submitGuards(state, user, command);
    return { type: 'inputs', ...previewInputs(state, task, draft, []) };
  }
  if (command.type === 'merge_branch') {
    const task = mergeBranchGuards(state, user, command);
    return { type: 'inputs', ...previewInputs(state, task, undefined, []) };
  }
  if (command.type === 'pr_state') {
    if (command.status !== 'review') return undefined;
    const { pr, task } = prStateGuards(state, user, command);
    return { type: 'inputs', ...previewInputs(state, task, pr, []) };
  }
  if (command.type !== 'upload' && command.type !== 'fork') return undefined;
  const task = command.type === 'upload' ? registeredTask(state, user, command) : taskFor(state, command.taskId);
  if (task) editTask(state, user, task);
  const ids = command.commits.map(commit => commit.commitId);
  const touched = [...new Set(command.commits.flatMap(commit => commit.units.map(unit => unit.entityId)))];
  const shared = { head: state.head, root: state.root };
  if (command.type === 'upload') {
    // 首次推送：分支还没在云端登记，起点就是声明的起点（父内容与分支头都从它算）
    const base = task?.base ?? command.register!.base;
    const head = task?.head ?? command.register!.base;
    const content = { shared, base, head, touched: touched.sort() };
    return {
      type: 'upload',
      ids,
      content,
      register: task ? null : base,
      inputs: uploadInputs(state, user, command, task)
    };
  }
  const content = { shared, base: task!.base, head: task!.head, touched: touched.sort() };
  const chain = command.commits.map(commit => ({ id: commit.commitId, parent: commit.parentIds[0] ?? null }));
  return { type: 'fork', ids, chain, content };
}
/**
 * 版本链的形状是否可能被上传接受：1～100 个普通版本，作者都是调用者，父链从 `head` 起逐个相接。这些是 {@link acceptChain} 在应用单元
 * 之前就判定的条件，只有满足它们的上传才为审核中的变更请求预读三方输入——不合格的照旧由 {@link acceptChain} 按原来的错误拒绝，
 * 预读不会抢先因单元不符报错。
 */
function chained(user: Identity, head: string, commits: readonly Commit[]): boolean {
  return (
    commits.length > 0 &&
    commits.length <= commitBatchLimit &&
    commits.every(
      (commit, index) =>
        commit.kind === 'normal' &&
        commit.authorId === user.id &&
        commit.parentIds.length === 1 &&
        commit.parentIds[0] === (index === 0 ? head : commits[index - 1].commitId)
    )
  );
}
/**
 * 上传到有审核中变更请求的分支时，为它重新生成预览要的三方输入：来源侧在已入库的分支头之后接上本次的新版本（ADMIN-US-262，D-19）。
 * 分支还没登记、没有审核中的变更请求、分支头已不是请求里的版本（上传将以 diverged 被拒）或版本链形状不对时不需要，为 null。
 */
function uploadInputs(
  state: Workspace,
  user: Identity,
  command: Upload,
  task: Task | undefined
): MergeDeclaration | null {
  const reviewing = task && Object.values(state.prs).find(pr => pr.taskId === task.id && pr.status === 'review');
  if (!task || !reviewing || command.expectedHead !== task.head || !chained(user, task.head, command.commits))
    return null;
  return previewInputs(
    state,
    task,
    reviewing,
    [],
    command.commits.flatMap(commit => commit.units)
  );
}

export function taskCommand(
  state: Workspace,
  user: Identity,
  command: Command,
  env: Environment,
  run: Run
): Record<string, unknown> | undefined {
  if (command.type === 'task') {
    authorize(state, user, 'edit');
    expected(state.head, command.expectedHead);
    demand(!state.tasks[command.id], 'exists', '分支标识已存在');
    state.tasks[command.id] = {
      id: command.id,
      name: command.name,
      ownerId: user.id,
      base: state.head,
      head: state.head,
      originTaskId: null
    };
    return { taskId: command.id, head: state.head };
  }
  if (command.type === 'upload') return upload(state, user, command, env, run);
  if (command.type === 'fork') return fork(state, user, command, run);
  if (command.type === 'pr') {
    demand(command.target === 'shared', 'invalid', '变更请求的目标必须是主干');
    const task = taskFor(state, command.taskId);
    editTask(state, user, task);
    // 合并之后来源分支是终态（C09、C12）：不能再在它上面建变更请求，与推送同一句
    demand(!merged(state, task), 'state', '此分支已合并，请新建分支');
    demand(task.head !== task.base, 'empty', '先推送分支的修改再创建变更请求');
    demand(!state.prs[command.id], 'exists', '变更请求标识已存在');
    demand(
      !Object.values(state.prs).some(pr => pr.taskId === task.id && ongoing(pr)),
      'exists',
      '分支已有打开的变更请求'
    );
    state.prs[command.id] = {
      id: command.id,
      taskId: task.id,
      title: command.title,
      description: command.description,
      target: command.target,
      authorId: user.id,
      status: 'draft',
      revision: 0,
      candidateId: null,
      subscribers: [user.id]
    };
    return { prId: command.id, head: task.head };
  }
  if (command.type === 'submit') return submit(state, user, command, env, run);
  if (command.type === 'merge_branch') return mergeBranch(state, user, command, env, run);
  if (command.type === 'pr_state') return prState(state, user, command, env, run);
  return undefined;
}
/**
 * 送审的校验（ADMIN-US-262，契约 C04 修订第 ① 项、C09）：调用者是分支所有者且有 edit（forbidden）；分支头就是对话框里写明的
 * `expectedSource`（stale，对话框重读后再确认，审核的因此就是用户看到的那个版本）；其余按界面同一张判定表（`submission.ts`）：
 * 分支没有已合并的变更请求（state）；没有待审核的变更请求（exists）；分支有已推送的版本（empty）；有升级前的草稿时请求的标识就是它，
 * 没有草稿时标识没被占用（exists）。归档、删除与接替的状态由 ADMIN-US-253、ADMIN-US-256 引入，交付时作为判定表的终态同样以 state 拒绝。
 *
 * @returns 分支，以及要原地送审的草稿（没有时为 undefined）
 */
function submitGuards(state: Workspace, user: Identity, command: Submit) {
  const task = taskFor(state, command.taskId);
  editTask(state, user, task);
  expected(task.head, command.expectedSource);
  // 与「我的修改」页、分支菜单同一张判定表（`submission.ts`）：所有者与编辑权上面已核对，未推送条数只有本机知道，按 0 算；
  // 合并权不计：有合并权的成员同样可以送审或请求合并（例如变更请求页上升级前未送审的那一条），一键合并走 `merge_branch`
  const decision = mainActionOf({
    protection: protectionOf(state.policy.stages),
    canEdit: true,
    canMerge: false,
    branch: { owner: true, pushed: task.head !== task.base, closed: false },
    prs: Object.values(state.prs).filter(pr => pr.taskId === task.id),
    unpushed: 0
  });
  demand(decision, 'state', '此分支已合并，请新建分支');
  demand(decision.action !== 'view-change-request', 'exists', '分支已有打开的变更请求');
  demand(!decision.blocked, 'empty', '先推送分支的修改再创建变更请求');
  if (decision.prId) demand(decision.prId === command.id, 'exists', '分支已有打开的变更请求');
  else demand(!Object.hasOwn(state.prs, command.id), 'exists', '变更请求标识已存在');
  return { task, draft: decision.prId ? state.prs[decision.prId] : undefined };
}
/**
 * 送审，也是请求合并（ADMIN-US-262）：在同一次执行里建出变更请求——状态直接是待审核，作者自动订阅——或把升级前的草稿原地改为
 * 待审核（标题与说明按请求更新，修订号加一），再生成合并预览。有冲突或检查不通过不算失败，结果带上冲突数与检查数。
 * 随后写「被请求审核」或「被请求合并」（步骤三，`discussion.ts` 的 `notifyRequested()`）。
 */
function submit(state: Workspace, user: Identity, command: Submit, env: Environment, run: Run) {
  const { task, draft } = submitGuards(state, user, command);
  const pr = draft ?? opened(state, user, command, task);
  pr.title = command.title;
  pr.description = command.description;
  pr.status = 'review';
  if (draft) pr.revision++;
  const preview = generatePreview(state, user, pr, [], env, run);
  notifyRequested(state, user.id, pr, preview.candidate, env);
  return { prId: pr.id, revision: pr.revision, head: task.head, ...previewSummary(preview) };
}
/**
 * 一键合并到主干的校验（ADMIN-US-262 步骤四，契约 C12「主干保护与一键合并」），全部按事务内读到的状态：调用者是分支的当前所有者且此刻
 * 同时持有 edit 与 merge（forbidden）；主干保护为无需审核，即零个审批阶段（state，改档先提交时按新策略判定）；分支头就是对话框里写明的
 * `expectedSource`（stale）；其余按界面同一张判定表（`submission.ts` 的「合并到主干」一行）：分支没有已合并的变更请求（state），没有
 * 进行中的变更请求——审核中或升级前未送审的那一条（exists），有已推送的版本（empty）。最后按分支判定退回修改与必须处理的讨论
 * （ADMIN-US-262 AC#13，`governance.ts` 的 `assertBranchClear()`）：撤回不清除它们，这条分支名下已关闭的变更请求上仍生效的照样以
 * review、thread 拒绝，详情写明拦在哪一条的哪一项上；判定表不读审核记录，界面的主动作因此不预先停用。不判定配额：不带入新的上传内容。
 *
 * @returns 分支
 */
function mergeBranchGuards(state: Workspace, user: Identity, command: MergeBranch): Task {
  const task = taskFor(state, command.taskId);
  editTask(state, user, task);
  demand(
    state.members[user.id].permissions.includes('merge'),
    'forbidden',
    '没有合并权，不能直接合并到主干：请求合并，由有合并权的成员合并'
  );
  demand(protectionOf(state.policy.stages) === 'none', 'state', '主干保护需要审核，请先送审');
  expected(task.head, command.expectedSource);
  const decision = mainActionOf({
    protection: 'none',
    canEdit: true,
    canMerge: true,
    branch: { owner: true, pushed: task.head !== task.base, closed: false },
    prs: Object.values(state.prs).filter(pr => pr.taskId === task.id),
    unpushed: 0
  });
  demand(decision, 'state', '此分支已合并，请新建分支');
  demand(decision.action === 'merge-to-main', 'exists', '分支已有打开的变更请求');
  demand(!decision.blocked, 'empty', '这条分支还没有可合并的修改');
  assertBranchClear(state, task.id);
  return task;
}
/**
 * 一键合并到主干（ADMIN-US-262 步骤四）：在同一次执行里建出变更请求（作者是调用者并自动订阅，与其他变更请求一样列出），再生成合并预览、
 * 检查并压缩合并进主干（`governance.ts` 的 `mergeIntoMain()`）；来源分支随之是终态。冲突、检查不通过与超限整笔拒绝。作者就是合并人，
 * 不写已合并与被请求合并的通知。
 */
function mergeBranch(state: Workspace, user: Identity, command: MergeBranch, env: Environment, run: Run) {
  const task = mergeBranchGuards(state, user, command);
  const pr: PullRequest = {
    id: env.id(),
    taskId: task.id,
    authorId: user.id,
    title: command.title,
    description: command.description,
    target: 'shared',
    status: 'review',
    revision: 0,
    candidateId: null,
    subscribers: [user.id]
  };
  state.prs[pr.id] = pr;
  return mergeIntoMain(state, user, pr, env, run);
}
/** 送审新建的变更请求：作者是调用者并自动订阅，修订号从 0 起；状态与合并预览由送审随即填上。 */
function opened(state: Workspace, user: Identity, command: Submit, task: Task): PullRequest {
  const pr: PullRequest = {
    id: command.id,
    taskId: task.id,
    authorId: user.id,
    title: command.title,
    description: command.description,
    target: 'shared',
    status: 'review',
    revision: 0,
    candidateId: null,
    subscribers: [user.id]
  };
  state.prs[pr.id] = pr;
  return pr;
}
/**
 * 改状态的校验：可管理、修订号一致、不是已合并的变更请求；改为待审核或草稿（重开）时分支不能已合并（C09：合并后来源分支是终态），
 * 分支上也不能已有别的进行中的变更请求。改为待审核只接受已关闭与草稿：已是待审核的再改一次不改状态，却会重算预览、作废批准并再次
 * 给全体审核者或合并者写被请求审核或被请求合并（RV-01a238dd36e6789fb01a3ad53c31e83a），按 state 拒绝。
 */
function prStateGuards(state: Workspace, user: Identity, command: PrState) {
  const pr = prFor(state, command.prId);
  managePr(state, user, pr);
  expected(pr.revision, command.expectedRevision);
  demand(pr.status !== 'merged', 'state', '已合并的变更请求不能重开');
  const task = taskFor(state, pr.taskId);
  if (command.status === 'closed') return { pr, task };
  demand(command.status !== 'review' || pr.status !== 'review', 'state', '变更请求已在审核中');
  demand(!merged(state, task), 'state', '此分支已合并，请新建分支');
  demand(
    !Object.values(state.prs).some(other => other.id !== pr.id && other.taskId === pr.taskId && ongoing(other)),
    'exists',
    '分支已有打开的变更请求'
  );
  return { pr, task };
}
/**
 * 改状态：改为待审核（已关闭的重新打开，以及发布窗口内上一版前端的请求审核）时在同一事务里生成合并预览（ADMIN-US-262），
 * 结果带上冲突数与检查数，并与送审一样写「被请求审核」或「被请求合并」；改为已关闭（撤回或关闭）与草稿时照旧让预览过期。
 */
function prState(state: Workspace, user: Identity, command: PrState, env: Environment, run: Run) {
  const { pr } = prStateGuards(state, user, command);
  pr.status = command.status;
  pr.revision++;
  pr.candidateId = null;
  if (command.status !== 'review') return { prId: pr.id, revision: pr.revision, at: env.now };
  const preview = generatePreview(state, user, pr, [], env, run);
  notifyRequested(state, user.id, pr, preview.candidate, env);
  return { prId: pr.id, revision: pr.revision, at: env.now, ...previewSummary(preview) };
}
/**
 * 上传要用的分支：已在云端登记的照常取（带登记信息时起点必须与已登记的一致）；还没登记时要求带登记信息并有编辑权，
 * 返回 undefined，由上传在同一个事务里写入分支行（ADMIN-US-229）。
 */
function registeredTask(state: Workspace, user: Identity, command: Extract<Command, { type: 'upload' }>) {
  const task = state.tasks[command.taskId];
  if (task) {
    editTask(state, user, task);
    demand(!command.register || command.register.base === task.base, 'invalid', '登记信息与云端的分支不一致');
    return task;
  }
  demand(command.register, 'not_found', '分支不存在');
  authorize(state, user, 'edit');
  return undefined;
}
/** 首次推送：核对声明的起点在主干的第一父链上，写入分支行（所有者是调用者，起点与头都是声明的起点）。 */
function register(state: Workspace, user: Identity, command: Extract<Command, { type: 'upload' }>, run: Run) {
  const declared = command.register!;
  demand(run.facts.onMain === true, 'ancestry', '分支的起点不在主干的历史上');
  demand(command.expectedHead === declared.base, 'diverged', '此分支已分叉，请另存为新分支', {
    remoteHead: declared.base
  });
  state.tasks[command.taskId] = {
    id: command.taskId,
    name: declared.name,
    ownerId: user.id,
    base: declared.base,
    head: declared.base,
    originTaskId: null
  };
}
/**
 * 上传：接受版本链、推进分支头；分支名下的变更请求修订号都加一。审核中的那一条在同一事务里按新的分支头重新生成合并预览
 * （ADMIN-US-262、D-19：不出现没有预览的中间状态；不带冲突选择，上一份预览里的选择不沿用），结果的 `preview` 是它的摘要；
 * 草稿与已关闭的照旧让预览过期。没有审核中的变更请求时 `preview` 为 null。审核中的那一条有了新版本：批准或退回修改过的审核者各收到
 * 一条「有新版本」（步骤三，`discussion.ts` 的 `notifyNewVersion()`），推送者本人除外。
 */
function upload(state: Workspace, user: Identity, command: Upload, env: Environment, run: Run) {
  if (!registeredTask(state, user, command)) register(state, user, command, run);
  const task = taskFor(state, command.taskId);
  demand(task.head === command.expectedHead, 'diverged', '此分支已分叉，请另存为新分支', { remoteHead: task.head });
  demand(!merged(state, task), 'state', '此分支已合并，请新建分支');
  // 起点就是任务头，而任务头沿父链必然回到共同起点（建任务与每次上传都保持这一点），无需再回溯整条链
  const head = acceptChain(state, user, command.expectedHead, command.commits, run);
  task.head = head;
  const prs = Object.values(state.prs).filter(item => item.taskId === task.id);
  for (const pr of prs) {
    pr.revision++;
    pr.candidateId = null;
  }
  const reviewing = prs.find(pr => pr.status === 'review');
  if (!reviewing) return { taskId: task.id, head, preview: null };
  const preview = generatePreview(state, user, reviewing, [], env, run);
  notifyNewVersion(state, user.id, reviewing, env);
  return { taskId: task.id, head, preview: { prId: reviewing.id, ...previewSummary(preview) } };
}
function fork(state: Workspace, user: Identity, command: Extract<Command, { type: 'fork' }>, run: Run) {
  const original = taskFor(state, command.taskId);
  editTask(state, user, original);
  demand(!state.tasks[command.id], 'exists', '分支标识已存在');
  // 分叉起点必须落在原任务头到共同起点（含）之间
  demand(preloaded(run.facts.path, 'fork path').has(command.expectedHead), 'ancestry', '无法确认分叉起点');
  const head = acceptChain(state, user, command.expectedHead, command.commits, run);
  state.tasks[command.id] = {
    ...original,
    id: command.id,
    name: command.name,
    head,
    ownerId: user.id,
    originTaskId: original.id
  };
  return { taskId: command.id, head };
}
/**
 * 接受一条提交链（平台交换记录，`parseCommits()` 已按平台规则判过批次形状、服务端已复算过内容指纹）：
 * 每个提交都必须是普通提交（`normal`），唯一的父接上前一个（第一个接上 `start`，即任务头或分叉起点）。
 * 已存在的提交只做指纹相等与归属校验，不重复写入，归属以预加载的路径为准——同 ID 同指纹即同一个提交，幂等；
 * 同 ID 不同内容拒绝。新提交的作者必须是当前用户；单元必须符合当前的数据模式清单（实体、命名空间、记录字段与系统字段），
 * 并且能按顺序应用到父内容上：新增的记录原来不存在，修改与删除的记录原来存在且 `inversePatch` 与原值一致
 * （按落库形态核对，见 `applyVerified`），任一项不符整批以 `invalid` 拒绝、不写入。
 * 父内容只含新提交改动到的记录，由仓储按任务分叉以来的变更推导，成本与历史长度无关。
 * 新 ID 的提交不可能成环（此前没有任何提交引用它），所以不需要沿祖先链回溯环检测。
 */
function acceptChain(state: Workspace, user: Identity, start: string, commits: readonly Commit[], run: Run): string {
  demand(commits.length > 0 && commits.length <= commitBatchLimit, 'invalid', '一次推送需要 1～100 个版本');
  const known = new Map(preloaded(run.facts.existing, 'existing commits'));
  const path = preloaded(run.facts.path, 'commit ancestry');
  const content = structuredClone(preloaded(run.facts.content, 'parent content'));
  const model = schemaModel(state.schema);
  let head = start;
  for (const commit of commits) {
    demand(commit.kind === 'normal', 'invalid', '分支上的版本必须是普通版本');
    demand(commit.parentIds.length === 1 && commit.parentIds[0] === head, 'ancestry', '版本的父链不连续');
    const existing = known.get(commit.commitId);
    demand(
      !existing || existing.contentFingerprint === commit.contentFingerprint,
      'idempotency',
      '相同版本 ID 不能修改内容或作者'
    );
    demand(existing || commit.authorId === user.id, 'forbidden', '新版本的作者必须是当前用户');
    demand(!existing || path.has(commit.commitId), 'ancestry', '不能接管其他分支的版本');
    if (!existing) {
      assertChangesFit(state.schema, commit.units);
      demand(content, 'ancestry', '找不到可信共同起点');
      applyVerified(content, commit.units, model);
      known.set(commit.commitId, {
        id: commit.commitId,
        parentIds: [...commit.parentIds],
        kind: commit.kind,
        authorId: commit.authorId,
        message: commit.message,
        createdAt: commit.createdAt,
        contentFingerprint: commit.contentFingerprint
      });
      run.effects.commits.push({ record: structuredClone(commit), candidateId: null });
    }
    head = commit.commitId;
  }
  return head;
}
