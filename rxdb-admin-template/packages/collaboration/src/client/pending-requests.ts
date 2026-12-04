/**
 * 待确认请求（ADMIN-US-232）：已经发出、没有收到回执的云端命令。按幂等键每条单独记在本机记录里（用户 × 工作台，`localStorage`，
 * 存取在 `task-ledger.ts`），跨标签页共享、关页不丢；取代旧版每个账号一个、存在 `sessionStorage` 的全局单槽（旧槽被忽略，
 * ADMIN-US-251）。
 *
 * @remarks
 * - 只有同一条分支、且两边都是会拦同分支命令的类型（推送、另存为新分支、合并该分支的变更请求、送审、一键合并到主干）时才拦下新命令；不带分支的记录
 *   （评论、审核结论、成员与设置）同样成为需要处理条目，但不拦任何命令，先后由服务端已有的预期修订号裁决。
 * - 带版本的命令（推送、另存）不存版本内容，只存幂等键与版本范围，重试时从本机库重新导出，避免 4 MiB 的请求体写进 `localStorage`。
 * - 请求体带明文令牌的命令不写记录（{@link declareUnrecorded}，ADMIN-US-245 声明邀请的四类）。
 * - 需要处理条目（`uncertain`）由记录现算（{@link uncertainItem}），不另存一份。
 */
import { attentionActions, type AttentionDetail, type AttentionItem } from './attention.js';
import { retryWindowPassed } from './task-ledger.js';

/** 一条待确认请求。 */
export interface PendingRequest {
  /** 幂等键（重试与重新发送沿用它） */
  readonly operationId: string;
  /** 命令类型 */
  readonly type: string;
  /** 所在分支（任务标识）；不带分支的命令为 null */
  readonly branchId: string | null;
  /** 所在分支的名称（显示用）；不带分支时为 null */
  readonly branchName: string | null;
  /** 首次发出的时间（毫秒）：自动重试期限从它算起 */
  readonly createdAt: number;
  /**
   * 不带版本的命令的请求体（不含幂等键），重试与重新发送原样发出；带版本的命令为 null，重试时从本机库重新导出
   */
  readonly command: Readonly<Record<string, unknown>> | null;
  /** 带版本的命令的版本范围：预期头与这次的最后一个版本；不带版本时为 null */
  readonly range: { readonly expectedHead: string; readonly head: string } | null;
  /** 最近一次失败的错误码（技术详情） */
  readonly code: string;
  /** 最近一次「确认结果」查到服务端没有收到这次请求 */
  readonly missing: boolean;
}

/** 结果不确定条目的标识前缀：`uncertain:<幂等键>`。 */
const uncertainPrefix = 'uncertain:';

/**
 * 会拦同分支命令的命令类型（本故事声明：推送、另存为新分支、放弃本机修改并跟上与合并该分支的变更请求；ADMIN-US-262 加上送审——
 * 结果未知时再推送会让按原请求重试因分支头变化被 `stale` 拒绝——与步骤四的一键合并到主干 `merge_branch`：确认之前这条分支的推送与
 * 合并到主干都停用，AC#12）。「放弃本机修改并跟上」是纯本机动作、不发命令，只作为被拦的一方出现。ADMIN-US-256 加上接替登记
 * `succeed`（结果未知时它可能已在云端登记，推送、再次更新、另存、放弃并跟上与合并都停用）与本机动作「更新分支」`update`（只作为被拦的
 * 一方：这条分支有结果不确定的推送、另存或接替登记时不更新，它可能已在云端登记）。步骤三加上本机动作「搬到更新后的分支」
 * `move-successor`（同样只作为被拦的一方：结果不确定的推送可能已经在云端，搬过去会重复）。
 */
export const blockingCommands: readonly string[] = [
  'upload',
  'fork',
  'discard-follow',
  'merge',
  'submit',
  'merge_branch',
  'succeed',
  'update',
  'move-successor'
];

/** 带版本的命令：记录里不存版本内容。接替登记（ADMIN-US-256）的版本链同样从本机库重新导出。 */
export const versionedCommands: readonly string[] = ['upload', 'fork', 'succeed'];

/** 声明为不落盘的命令类型。 */
const unrecorded = new Set<string>();

/**
 * 声明某些命令类型不写待确认记录、也不产生 `uncertain` 条目（请求体带明文令牌，ADMIN-US-245）：结果不确定时由发起它的对话框或卡片
 * 在内存里核对与重试。
 *
 * @param types - 命令类型
 */
export function declareUnrecorded(...types: readonly string[]): void {
  for (const type of types) unrecorded.add(type);
}

/**
 * 某个命令类型是否写待确认记录。
 *
 * @param type - 命令类型
 * @returns 声明为不落盘的类型为 false
 */
export function recordsPending(type: string): boolean {
  return !unrecorded.has(type);
}

/**
 * 一条待确认记录是否拦下某条分支上的一个新命令：同一条分支，且两边都是会拦同分支命令的类型。
 *
 * @param request - 待确认记录
 * @param type - 新命令的类型
 * @param branchId - 新命令所在的分支；不带分支时为 null
 * @returns 拦下时为 true
 */
export function blocksCommand(request: PendingRequest, type: string, branchId: string | null): boolean {
  return (
    branchId !== null &&
    request.branchId === branchId &&
    blockingCommands.includes(request.type) &&
    blockingCommands.includes(type)
  );
}

/** 命令类型在条目里的说法（中文原文）。 */
const commandNames: Readonly<Record<string, string>> = {
  upload: '推送',
  fork: '另存为新分支',
  merge: '合并',
  thread: '评论',
  reply: '评论',
  edit_comment: '评论的修改',
  resolve_thread: '讨论的处理',
  review: '审核结论',
  dismiss: '审核结论的撤销',
  member: '成员的修改',
  policy: '主干保护的修改',
  schema: '数据模式的修改',
  revoke_invite: '撤回邀请',
  pr: '创建变更请求',
  submit: '送审',
  merge_branch: '合并到主干',
  pr_state: '变更请求的状态修改',
  candidate: '合并预览的生成',
  task: '登记分支',
  succeed: '更新分支'
};

/**
 * 命令类型在条目与提示里的说法（已翻译之前的中文原文）。
 *
 * @param type - 命令类型
 * @returns 说法；表里没有的类型统称「云端操作」
 */
export function commandName(type: string): string {
  return commandNames[type] ?? '云端操作';
}

/**
 * 一条待确认记录对应的需要处理条目（`uncertain`）：自动重试期限内是「确认结果」「重试」；确认过、服务端没有收到时写明这一点；
 * 超过期限后是「重新发送」「放弃」，不自动重发。不带版本的命令重新发送可能生效两次，条目写明。
 *
 * @param request - 待确认记录
 * @param now - 当前时间（毫秒）
 * @returns 条目
 */
export function uncertainItem(request: PendingRequest, now = Date.now()): AttentionItem {
  const expired = retryWindowPassed(request.createdAt, now);
  const versioned = versionedCommands.includes(request.type);
  const details: AttentionDetail[] = [
    { label: '错误码', value: request.code },
    { label: '幂等键', value: request.operationId },
    ...(request.range ? [{ label: '版本标识', value: request.range.head }] : [])
  ];
  return {
    id: `${uncertainPrefix}${request.operationId}`,
    kind: 'uncertain',
    branchId: request.branchId,
    branchName: request.branchName,
    createdAt: request.createdAt,
    reason: reasonOf(expired, request.missing, versioned),
    terms: { v0: commandName(request.type) },
    actions:
      expired ?
        [attentionActions.resend, attentionActions.abandon]
      : [attentionActions.confirm, attentionActions.retry],
    details,
    blocks: request.branchId !== null && blockingCommands.includes(request.type),
    relatesTo: null
  };
}

/** 条目的原因（中文原文，`{v0}` 是命令的说法）。 */
function reasonOf(expired: boolean, missing: boolean, versioned: boolean): string {
  if (expired && versioned)
    return '{v0}已超过可自动确认的期限，结果无法确认：核对云端后重新发送，或放弃（版本仍留在此设备）';
  if (expired) return '{v0}已超过可自动确认的期限，结果无法确认：重新发送可能重复生效，先核对云端现状';
  if (missing) return '服务端没有收到这次{v0}：可以按原请求重试';
  return '{v0}还没收到结果：可能已生效，也可能没有送到。确认结果，或按原请求重试';
}

/**
 * 一条命令结果不确定时记下的待确认记录：带版本的命令不存版本内容（`commits`），只存其余字段与版本范围；其余命令存请求体
 * （不含幂等键），重试与重新发送原样发出。接替登记（ADMIN-US-256）的版本链接在新起点上：版本范围从新起点（`base`）到重放存成的版本，
 * 重放为空（版本链为空）时没有版本范围；请求体只剩幂等键之外的新分支标识、被接替分支、预期头与新起点。
 *
 * @param request - 发出的命令（含幂等键）
 * @param branch - 所在分支与它的名称；不带分支时两项都为 null
 * @param createdAt - 首次发出的时间
 * @param code - 这一次失败的错误码
 * @returns 记录
 */
export function pendingRecord(
  request: { readonly type: string; readonly operationId: string },
  branch: { readonly id: string | null; readonly name: string | null },
  createdAt: number,
  code: string
): PendingRequest {
  const { operationId, commits, ...rest } = request as Record<string, unknown> & { operationId: string };
  const last = Array.isArray(commits) ? (commits.at(-1) as { commitId?: unknown } | undefined)?.commitId : undefined;
  const expectedHead = request.type === 'succeed' ? rest['base'] : rest['expectedHead'];
  const versioned = versionedCommands.includes(request.type);
  return {
    operationId,
    type: request.type,
    branchId: branch.id,
    branchName: branch.name,
    createdAt,
    command: rest,
    range:
      versioned && typeof expectedHead === 'string' && typeof last === 'string' ? { expectedHead, head: last } : null,
    code,
    missing: false
  };
}

/**
 * 结果不确定条目对应的幂等键。
 *
 * @param item - `uncertain` 条目
 * @returns 幂等键
 */
export function operationIdOf(item: Pick<AttentionItem, 'id'>): string {
  return item.id.slice(uncertainPrefix.length);
}
