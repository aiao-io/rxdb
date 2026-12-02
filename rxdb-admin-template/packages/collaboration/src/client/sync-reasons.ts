/**
 * 推送与拉取的停用原因表（ADMIN-US-227）：每种情形一个原因码、适用的命令、在表中的位置（即优先级）与文案。
 *
 * @remarks
 * 纯函数，不读任何全局状态；内核把当前现场整理成 {@link SyncReasonState} 交进来，界面只显示这里给出的原因与下一步，
 * 不在各自的界面里另写提示。表可扩展：之后的故事在 {@link table} 里按约定的位置登记原因码（例如 ADMIN-US-236 的 `local-copy`），
 * 或扩展已有原因码适用的命令，同批改本文件的单测。ADMIN-US-232 登记了 `diverged`，并把 `pending-request` 收窄为当前分支。
 */
import { roleLabel, type Role } from '../roles.js';
import { tx } from './translate.js';

/** 受停用原因约束的命令：推送、拉取与检查更新（检查更新与拉取同一组原因）。 */
export type SyncCommand = 'push' | 'pull' | 'check';

/** 判定停用原因要用到的现场。 */
export interface SyncReasonState {
  /** 联网 */
  readonly online: boolean;
  /** 会话在离线期间自然过期（契约 C01 的「热续作中自然过期」） */
  readonly sessionExpired: boolean;
  /** 空间库已打开；没打开时没有当前分支，不判定授权 */
  readonly databaseOpen: boolean;
  /** 授权快照的状态 */
  readonly grants: 'unknown' | 'known';
  /** 授权快照满足功能权限表「推送」行的所需权限（ADMIN-US-242：内核经 `useSpaceAccess().feature('push')` 判定，不直接看单项权限） */
  readonly canEdit: boolean;
  /** 我在这个空间的角色（「没有编辑权」的文案写明它） */
  readonly role: Role;
  /** 数据模式：一致，或应用比空间新（停推送）、比空间旧（停拉取）；判定由 ADMIN-US-246 接入 */
  readonly schema: 'ok' | 'app-newer' | 'app-older';
  /** 进行中的命令 */
  readonly running: SyncCommand | null;
  /** 当前分支有会拦同分支命令的结果不确定的请求（已发出、没收到回执，ADMIN-US-232 起按分支判定） */
  readonly pendingRequest: boolean;
  /** 当前分支有分叉条目（ADMIN-US-232）：本机与云端各有对方没有的版本 */
  readonly diverged: boolean;
  /** 分支已合并或已归档；状态由 ADMIN-US-249、ADMIN-US-253 接入 */
  readonly branchClosed: 'merged' | 'archived' | null;
  /** ↑N：当前分支尚未推送的修改涉及的记录数 */
  readonly pushable: number;
}

/** 一条停用原因：原因码，以及写明原因与下一步的两段文案（已经过 `tx()`）。 */
export interface SyncDisabledReason {
  readonly code: SyncReasonCode;
  readonly reason: string;
  readonly next: string;
}

/** 表里的一行。 */
interface SyncReasonRow {
  readonly code: string;
  /** 这一行是否让 `command` 停用 */
  readonly applies: (command: SyncCommand, state: SyncReasonState) => boolean;
  /** 原因与下一步（未翻译的中文原文与占位符由 `tx()` 在这里处理） */
  readonly text: (command: SyncCommand, state: SyncReasonState) => { reason: string; next: string };
}

const pushOnly = (command: SyncCommand): boolean => command === 'push';

/** 停用原因表：次序就是优先级，按次序取第一条成立的。 */
const table = [
  {
    code: 'session-expired',
    applies: (_command, state) => state.sessionExpired,
    text: () => ({
      reason: tx('会话已过期'),
      next: tx('未推送的修改只存在于此设备，不会丢失；联网并重新登录后继续')
    })
  },
  {
    code: 'offline',
    applies: (_command, state) => !state.online,
    text: command =>
      command === 'push' ?
        {
          reason: tx('当前离线'),
          next: tx('联网后可用；修改保留在此设备，联网后不会自动推送，需要再点一次「推送」')
        }
      : { reason: tx('当前离线'), next: tx('联网后可用') }
  },
  {
    code: 'grants-unknown',
    applies: (command, state) => pushOnly(command) && state.databaseOpen && state.grants === 'unknown',
    text: () => ({
      reason: tx('还没确认你在工作台的权限'),
      next: tx('联网后自动确认，确认后即可推送')
    })
  },
  {
    code: 'no-edit',
    applies: (command, state) => pushOnly(command) && state.databaseOpen && state.grants === 'known' && !state.canEdit,
    text: (_command, state) => ({
      reason: tx('你在工作台是{v0}，没有编辑权', { v0: tx(roleLabel(state.role)) }),
      next: tx('需要修改时联系管理员')
    })
  },
  {
    code: 'schema-mismatch',
    applies: (command, state) =>
      (command === 'push' && state.schema === 'app-newer') || (command !== 'push' && state.schema === 'app-older'),
    text: (_command, state) =>
      state.schema === 'app-older' ?
        { reason: tx('应用版本比工作台的数据旧'), next: tx('应用有更新，刷新页面后可用') }
      : { reason: tx('工作台的数据还没升级到应用的版本'), next: tx('等部署方升级工作台，完成后自动恢复') }
  },
  {
    code: 'running',
    // 空间库还没打开（进入空间、确定位置还在进行）时拉取同样按进行中停用：没有位置可以回到（ADMIN-US-230）；
    // 推送这时没有可推送的修改，按下面那一行
    applies: (command, state) => state.running !== null || (command !== 'push' && !state.databaseOpen),
    text: (_command, state) => ({
      reason: runningText(state.running),
      next: tx('结束后可用')
    })
  },
  {
    code: 'pending-request',
    applies: (command, state) => pushOnly(command) && state.pendingRequest,
    text: () => ({
      reason: tx('这条分支上一次发往云端的操作还没收到结果'),
      next: tx('在「我的修改」页的需要处理里确认结果或重试')
    })
  },
  {
    code: 'diverged',
    applies: (command, state) => pushOnly(command) && state.diverged,
    text: () => ({
      reason: tx('此分支已分叉'),
      next: tx('在「我的修改」页的需要处理里另存为新分支，或放弃本机修改并跟上')
    })
  },
  {
    code: 'branch-closed',
    applies: (command, state) => pushOnly(command) && state.branchClosed !== null,
    text: (_command, state) =>
      state.branchClosed === 'archived' ?
        { reason: tx('此分支已归档'), next: tx('恢复分支后继续') }
      : {
          reason: tx('此分支已合并，不能再推送'),
          next: tx(
            '在分支芯片里选「主干」回到主干；还有未推送的修改时它们留在这条分支上，可用上下文区的「另存为新分支…」继续'
          )
        }
  },
  {
    code: 'nothing-to-push',
    applies: (command, state) => pushOnly(command) && state.pushable === 0,
    text: () => ({ reason: tx('没有可推送的修改'), next: tx('保存修改后可推送') })
  }
] as const satisfies readonly SyncReasonRow[];

/** 停用原因码。 */
export type SyncReasonCode = (typeof table)[number]['code'];

/** 原因码，按优先级排列（三端绑定的对称性测试与契约用例从这里取）。 */
export const syncReasonCodes: readonly SyncReasonCode[] = table.map(row => row.code);

/**
 * 某个命令在当前现场下的停用原因。
 *
 * @param command - 推送或拉取
 * @param state - 当前现场
 * @returns 优先级最高的那一条；命令可用时为 `null`
 */
export function syncDisabledReason(command: SyncCommand, state: SyncReasonState): SyncDisabledReason | null {
  const row = (table as readonly SyncReasonRow[]).find(candidate => candidate.applies(command, state));
  if (!row) return null;
  return { code: row.code as SyncReasonCode, ...row.text(command, state) };
}

/** 进行中的动作：推送、拉取，或还在进入空间。 */
function runningText(running: SyncCommand | null): string {
  if (running === 'push') return tx('正在推送');
  if (running === 'pull') return tx('正在拉取');
  if (running === 'check') return tx('正在检查更新');
  return tx('正在进入工作台');
}
