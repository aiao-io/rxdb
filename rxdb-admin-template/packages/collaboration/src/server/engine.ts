import type { RecordCheck } from '../checks.js';
import { withFingerprint } from '../commit.js';
import {
  demand,
  type Audit,
  type Command,
  type Commit,
  type Environment,
  type Identity,
  type SchemaManifest,
  type Workspace
} from '../model.js';
import { stagesFor, type ProtectionLevel } from '../protection.js';
import { canonical } from '../records.js';
import { rolePresets } from '../roles.js';
import { parseSchemaManifest } from '../schema.js';
import { authorize, editTask, taskFor } from './access.js';
import { discussionCommand, discussionPlan, notify, notifyOutcome } from './discussion.js';
import { governanceCommand, governancePlan } from './governance.js';
import { membershipCommand, stateReplay } from './membership.js';
import { noEffects, noFacts, type Effects, type Facts, type Plan } from './plan.js';
import { schemaCommand, schemaPlan } from './schemas.js';
import { taskCommand, taskPlan } from './tasks.js';

/** 共享分支根的提交消息：平台要求系统根节点的消息非空，界面不列出根。 */
export const rootMessage = '主干起点';
/**
 * 共享分支的根：平台交换记录的 `baseline` 种类——没有父、没有作者、没有单元，消息非空，内容指纹由平台函数计算。
 * 初始化时写下一次，此后不变；任务都从真实提交分叉，第二台设备第一次导入共享分支时链就从它开始。
 */
export function rootCommit(env: Environment): Commit {
  return withFingerprint({
    commitId: env.id(),
    parentIds: [],
    kind: 'baseline',
    message: rootMessage,
    authorId: null,
    createdAt: new Date(env.now).toISOString(),
    units: []
  });
}

/**
 * 新建工作区的初始状态与共享分支的根提交，仅由可信服务端部署命令调用，普通会话没有初始化入口。
 * 共享头的初值就是根（{@link rootCommit}）。同时登记 `schema` 作为第一个数据模式版本（清单重新解析一遍，只保留已知键），
 * 工作区的数据模式版本取清单的版本号。
 * 团队与应用标识不能含冒号：私有频道名 `collab:<团队>:<应用>` 以冒号分隔，含冒号会让两个工作区共用一个频道。
 * 第一版主干保护（修订 1）由初始档经 {@link stagesFor} 展开（ADMIN-US-243 AC#14，契约 C12「默认值」）：不指定时为需要审核，
 * 可以指定为无需审核；多级审批没有规范形态，初始化之后由管理员在「主干保护」页配置。它不经 `policy` 命令，所以不多出修订、
 * 审计与通知，审计里只有初始化一条（详情记下初始档）。
 */
export function bootstrap(
  input: {
    teamId: string;
    appId: string;
    name: string;
    bootstrapKey: string;
    admin: Identity;
    schema: SchemaManifest;
    /** 初始主干保护，缺省为需要审核 */
    protection?: Exclude<ProtectionLevel, 'staged'>;
  },
  env: Environment
): { state: Workspace; root: Commit } {
  const protection = input.protection ?? 'review';
  demand(input.admin.verified, 'forbidden', '初始管理员必须有已验证邮箱');
  demand(!input.teamId.includes(':') && !input.appId.includes(':'), 'invalid', '工作台与应用标识不能包含冒号');
  const schema = parseSchemaManifest(input.schema);
  const root = rootCommit(env);
  const state: Workspace = {
    teamId: input.teamId,
    appId: input.appId,
    name: input.name,
    bootstrapKey: input.bootstrapKey,
    initialAdminId: input.admin.id,
    schemaVersion: schema.schemaVersion,
    schema,
    revision: 0,
    head: root.commitId,
    root: root.commitId,
    policy: { version: 1, stages: stagesFor(protection) },
    // 初始管理员持有管理员预设（角色常量只有一处定义，ADMIN-US-241）
    members: { [input.admin.id]: { ...input.admin, permissions: [...rolePresets.admin], generation: 1, active: true } },
    tasks: {},
    prs: {},
    candidates: {},
    invitations: {},
    reviews: [],
    threads: {},
    notifications: [],
    receipts: {},
    audit: [
      {
        id: env.id(),
        actorId: input.admin.id,
        action: 'bootstrap',
        // 审计经只读投影对全体可读成员开放，不能把初始化密钥当操作 ID 写进来；
        // 初始化的幂等比对用的是治理行的 bootstrap_key 列（成员与专用角色都读不到），不靠这里。
        operationId: env.id(),
        at: env.now,
        details: { initialAdminId: input.admin.id, protection }
      }
    ]
  };
  return { state, root };
}

/**
 * 受邀人发出的命令（接受与拒绝邀请）：发起人还不是成员，免去「先有查看权」的检查；身份、令牌与邮箱匹配由命令自己核对
 * （`membership.ts`），命令入口另在进入引擎之前向认证服务确认邮箱（`handler.ts`）。
 */
const fromInvitee = (command: Command) => command.type === 'accept_invite' || command.type === 'decline_invite';

/** 命令的执行结果：返回给调用方的 `result`，以及除工作区状态变化之外要落到存储的 `effects`（新提交、共享记录改动、合并变更日志）。 */
export interface Outcome {
  result: Record<string, unknown>;
  effects: Effects;
}
/** 部署入口注入引擎的扩展：`checks` 是特殊业务检查（见 `checks.ts` 的 {@link RecordCheck}），默认没有。 */
export interface EngineOptions {
  checks?: RecordCheck;
}

/**
 * 命令需要预加载哪些提交与记录数据：先做与 {@link execute} 相同的授权与状态校验，通过后按命令类型声明所需数据。
 * 已有回执的重试不需要任何数据；校验不通过时抛出与 {@link execute} 相同的错误，不会白白读取数据。
 */
export function plan(state: Workspace, user: Identity, command: Command): Plan {
  demand(user.verified, 'forbidden', '需要已验证的用户身份');
  if (!fromInvitee(command)) authorize(state, user, 'read');
  if (state.receipts[command.operationId]) return { type: 'none' };
  return (
    taskPlan(state, user, command) ??
    governancePlan(state, user, command) ??
    schemaPlan(state, user, command) ??
    discussionPlan(state, user, command) ?? { type: 'none' }
  );
}

/**
 * 在副本上执行；任一步拒绝均保持输入状态原样。持久化层负责事务锁与原子提交，并把返回的 `effects` 写入存储。
 * `facts` 是仓储按 {@link plan} 预加载的数据，引擎只读它；不需要数据的命令可以省略。
 * `options` 是部署入口注入的扩展（特殊业务检查），默认没有。
 */
export function execute(
  state: Workspace,
  user: Identity,
  command: Command,
  env: Environment,
  facts: Facts = noFacts,
  options: EngineOptions = {}
): Outcome {
  demand(user.verified, 'forbidden', '需要已验证的用户身份');
  const effects = noEffects();
  const run = { facts, effects, checks: options.checks };
  if (!fromInvitee(command)) authorize(state, user, 'read');
  const previous = state.receipts[command.operationId];
  if (previous) return { result: receipt(state, user, command, previous), effects };
  const next = structuredClone(state);
  const written = next.notifications.length;
  const result =
    membershipCommand(next, user, command, env) ??
    taskCommand(next, user, command, env, run) ??
    governanceCommand(next, user, command, env, run) ??
    schemaCommand(next, user, command, run) ??
    discussionCommand(next, user, command, env, run);
  demand(result, 'invalid', '不支持的操作');
  // 状态重放是纯读：副本不提交，不追加审计与回执、不推进修订号（RV-01a23558153a7b788b7716c64697eb6b）
  if (stateReplay(result)) return { result: structuredClone(result), effects };
  const noticed = noticePr(command);
  // 审核结论与合并的结果：审核者加进订阅者，退回修改与合并给作者与来源分支所有者写具体类别（ADMIN-US-263 AC#8），先于下面的去重
  notifyOutcome(next, user.id, command, result, env);
  // 同一事件对同一人只写一条（ADMIN-US-262）：命令里已按类别收到通知的成员不再收订阅者的通用通知
  const specific = new Set(next.notifications.slice(written).map(notice => notice.userId));
  if (noticed !== null) notify(next, user.id, noticed, null, env, specific);
  next.audit.push({
    id: env.id(),
    actorId: user.id,
    action: command.type,
    operationId: command.operationId,
    at: env.now,
    details: auditDetails(command, result)
  });
  next.receipts[command.operationId] = {
    operationId: command.operationId,
    actorId: user.id,
    fingerprint: requestFingerprint(command),
    value: structuredClone(result),
    at: env.now
  };
  next.revision++;
  Object.assign(state, next);
  return { result: structuredClone(result), effects };
}
/**
 * 给订阅者写通用通知的命令所属的变更请求：审核结论、合并、改状态与送审（送审即改为待审核，与 `pr_state` 同样通知；新建时只有作者
 * 订阅，作者本人不收）。其余命令不写，为 null。送审、重新打开与再次推送另按类别写被请求审核、被请求合并与有新版本
 * （ADMIN-US-262 步骤三，`discussion.ts`），收到了类别通知的人不再收这一条。
 */
function noticePr(command: Command): string | null {
  if (command.type === 'review' || command.type === 'merge' || command.type === 'pr_state') return command.prId;
  return command.type === 'submit' ? command.id : null;
}
function receipt(state: Workspace, user: Identity, command: Command, previous: Workspace['receipts'][string]) {
  // 拒绝邀请的人不是成员：重放只核对操作者与请求指纹，不要求查看权；其余命令的回执只给仍有查看权的成员。退出工作台（ADMIN-US-272）
  // 成功之后调用者已不是成员，同一幂等键重发在入口的查看权检查上就以 forbidden 拒绝：客户端对退出的结果不确定按成员投影判定，不读回执
  if (command.type !== 'decline_invite') authorize(state, user, 'read');
  demand(
    previous.actorId === user.id && previous.fingerprint === requestFingerprint(command),
    'idempotency',
    '幂等键已绑定其他请求或参数'
  );
  if (command.type === 'upload' || command.type === 'fork' || command.type === 'succeed')
    editTask(state, user, taskFor(state, command.taskId));
  return structuredClone(previous.value);
}
/**
 * 请求指纹：回执用它拒绝「换参数复用同一幂等键」。上传、分叉与接替登记的提交内容可能很大，且每个提交已带核验过的内容指纹，
 * 所以只取提交 ID 与内容指纹，回执体积不随提交内容增长；其余命令用规范化后的整个命令。上传的登记信息没有声明原起点时
 * （null 或不带，ADMIN-US-256）指纹里不含这一项：两种写法是同一个请求，与声明原起点之前写下的回执也相同。
 */
function requestFingerprint(command: Command): string {
  if (command.type !== 'upload' && command.type !== 'fork' && command.type !== 'succeed') return canonical(command);
  const commits = command.commits.map(({ commitId, contentFingerprint }) => ({ commitId, contentFingerprint }));
  if (command.type !== 'upload') return canonical({ ...command, commits });
  return canonical({ ...command, commits, register: registrationPrint(command.register) });
}
/** 登记信息的指纹形态：没有声明原起点（null 或不带）时去掉这一项。 */
function registrationPrint(register: Extract<Command, { type: 'upload' }>['register']) {
  if (register === null) return null;
  const { originBase, ...rest } = register;
  return originBase === null || originBase === undefined ? rest : register;
}
/**
 * 审计详情会随摘要与审计分页发给所有可读成员，并写入成员可读的 admin_audit，因此不收录：
 * 邀请令牌摘要（tokenHash）、受邀邮箱（email，只有管理者能经摘要的 invitations 查看）、完整提交内容（commits）、
 * 数据模式清单全文（schema，结果里的 schemaVersion 足以定位，清单经只读接口按版本读取）、
 * 候选的冲突选择（resolutions，最多一万条、自定义取值不限大小，只记条数 `resolutionCount`；选择内容完整存在候选里，
 * 结果里的候选 ID 足以定位）。
 * 邀请授予的权限与有效期有意保留：它们是授权变更的问责记录，与成员命令记下的新权限一样对全体可读成员公开。
 * 各命令的 result 本身不含邮箱，原样保留；合并改动的记录前后值不在 result 里，只由变更表（admin_changes）承载，
 * 审计因此不随单次合并的改动量增长。
 */
const auditExcluded = ['tokenHash', 'email', 'commits', 'schema', 'resolutions'];
function auditDetails(command: Command, result: Record<string, unknown>): Record<string, unknown> {
  const details: Record<string, unknown> = { ...command, result };
  for (const key of auditExcluded) delete details[key];
  if (command.type === 'candidate') details['resolutionCount'] = command.resolutions.length;
  return details;
}

const threadActions = ['thread', 'reply', 'resolve_thread', 'edit_comment'];
const text = (value: unknown) => (typeof value === 'string' ? value : null);
/** 命令结果里的变更请求标识（一键合并到主干的变更请求由服务端新建，只在结果里）。 */
const resultPr = (result: unknown) =>
  typeof result === 'object' && result !== null ? text((result as Record<string, unknown>)['prId']) : null;
/**
 * 审计事件所属的讨论线程：创建、回复、编辑、解决线程的事件，线程 ID 在 `threadId`（回复等）或 `id`（创建）里；
 * 其余事件为 null。审计分页的线程筛选与仓储写入审计时登记的线程列都以它为准。
 */
export function auditThread(event: Audit): string | null {
  if (!threadActions.includes(event.action)) return null;
  return text(event.details['threadId']) ?? text(event.details['id']);
}
/**
 * 审计事件所属的 PR：带 `prId` 的命令、PR 创建本身与送审（`id`，ADMIN-US-262）、一键合并到主干（变更请求由服务端新建，标识在结果里，
 * ADMIN-US-262 步骤四），以及属于某个 PR 的线程上的事件（`threadPr` 给出线程所属的 PR）；与 PR 无关的事件为 null。审计分页的 PR 筛选
 * 与仓储写入审计时登记的 PR 列都以它为准。
 */
export function auditPr(event: Audit, threadPr: (threadId: string) => string | undefined): string | null {
  const prId = text(event.details['prId']);
  if (prId !== null) return prId;
  if (event.action === 'pr' || event.action === 'submit') return text(event.details['id']);
  if (event.action === 'merge_branch') return resultPr(event.details['result']);
  const threadId = text(event.details['threadId']);
  return threadId === null ? null : (threadPr(threadId) ?? null);
}
