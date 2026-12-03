import type { RxDB } from '@aiao/rxdb';
import type {
  CommitImportOptions,
  CommitImportResult,
  CommitOptions,
  CommitResult,
  WorkingTreeDiscardOptions,
  WorkingTreeDiscardResult,
  WorkingTreeRestoreOptions,
  WorkingTreeRestoreResult,
  WorkingTreeRestoreTarget
} from '@aiao/rxdb-plugin-working-tree';
import {
  computeCommitExchangeRecordFingerprint,
  parseCommitExchangeRecord,
  type CommitChangeUnitContent,
  type CommitExchangeRecord
} from '@aiao/rxdb-plugin-working-tree/exchange';
import { uuidv7 } from '../commit.js';
import { CollaborationError, type Commit, type Permission, type Records, type Value } from '../model.js';
import type { AccountChannel, AccountMessage } from './account-channel.js';
import type {
  LocalWrite,
  RecordChange,
  TeamDatabase,
  TeamScope,
  TeamWorkingTree,
  TreeStatus
} from './team-database.js';

/** 内存里的键值存储（`localStorage` 的替身），另交出全部键供断言。 */
/**
 * 内存里的同名 BroadcastChannel（ADMIN-US-234 的账号通道）：一条消息异步送到除发送者之外的每个实例。
 *
 * @returns 打开一个实例
 */
export function accountHub() {
  type Listener = (event: { data: AccountMessage }) => void;
  const members = new Set<Set<Listener>>();
  const open = (): AccountChannel => {
    const listeners = new Set<Listener>();
    members.add(listeners);
    return {
      postMessage(message) {
        for (const member of members)
          if (member !== listeners) for (const listener of member) queueMicrotask(() => listener({ data: message }));
      },
      addEventListener: (_type, listener) => void listeners.add(listener),
      removeEventListener: (_type, listener) => void listeners.delete(listener),
      close: () => void members.delete(listeners)
    };
  };
  return { open };
}

export function memoryStorage() {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    key: (index: number) => [...map.keys()][index] ?? null,
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => void map.set(key, value),
    removeItem: (key: string) => void map.delete(key),
    keys: () => map.keys()
  };
}

/** 线上 JSON 形态的提交还原成平台的交换记录（`createdAt` 是 `Date`）。 */
export const exchangeRecordOf = (commit: Commit): CommitExchangeRecord =>
  parseCommitExchangeRecord(JSON.parse(JSON.stringify(commit)));

/** 桩里一条分支：头、未提交条目、恢复会话的目标与三个捕获位。 */
interface StubBranch {
  head: string;
  entries: CommitChangeUnitContent[];
  restoring: string | null;
  activation: number;
  headRevision: number;
  workingTreeRevision: number;
}
type Credentials = WorkingTreeDiscardOptions;
const conflictOf = (branchId: string, expected: number, actual: number) => ({
  kind: 'working_tree_revision' as const,
  expected,
  actual,
  branchId
});

/**
 * 内存里的团队库桩（只用于控制器的状态机用例）：按平台文档的语义模拟分支、工作树与提交图——
 * 提交的父是当前头、导入只接受快进或空分支、导出是 `after..HEAD`、从提交建分支要求目标在当前分支的历史里、
 * 恢复只沿第一父链、三个捕获位对不上即冲突。业务数据不建模，`edit()` 在当前分支上记一条未提交单元，`writes` 记下按记录写入的批次。
 * 真实平台的行为由 `team-tasks.spec.ts`（PGlite）与集成测试覆盖。
 */
export class MemoryTeamDatabase implements TeamDatabase {
  private readonly listeners = new Set<(write?: LocalWrite) => void>();
  /** 只交给编辑界面，控制器不读它。 */
  readonly rxdb = { name: 'team-database-stub' } as unknown as RxDB;
  readonly commits = new Map<string, CommitExchangeRecord>();
  readonly branches = new Map<string, StubBranch>();
  /** 按记录写入的批次（匿名导入）。 */
  readonly writes: { records: Records; order: readonly string[] }[] = [];
  /** 按变更写入的批次（带到新分支）。 */
  readonly changes: { changes: readonly RecordChange[]; order: readonly string[] }[] = [];
  /** 依次发生的分支与提交动作，供断言顺序。 */
  readonly log: string[] = [];
  active = 'main';
  closed = false;
  /** `resetSessionState()` 被调用的次数（推送成功后清撤销栈）。 */
  sessionResets = 0;
  /** 授权来源那边调用者的权限：测试改它模拟服务端调整成员权限，`refreshGrants()` 把它读进快照。 */
  remoteGrants: Permission[] = ['read', 'edit'];
  /** 授权快照里调用者的权限；`null` 是授权未知（从没在线取到过）。 */
  grants: Permission[] | null = ['read', 'edit'];
  readonly tree: TeamWorkingTree = {
    status: async () => this.status(),
    diff: async () => ({ entries: this.branch().entries }),
    commit: async (message, options) => this.commit(message, options),
    discard: async options => this.discard(options),
    restore: async (target, options) => this.restore(target, options),
    importCommits: async (commits, options) => this.importCommits(commits, options),
    exportCommits: async options => this.exportCommits(options.afterCommitId),
    createBranchFromCommit: async (branchId, commitId) => this.createBranchFromCommit(branchId, commitId),
    listCommits: async () => ({
      headCommitId: this.branch().head,
      entries: this.firstParents(this.branch().head).map(id => this.commits.get(id)!)
    })
  };
  constructor(readonly scope: TeamScope) {
    const root = sealed({
      commitId: `local-root-${uuidv7()}`,
      parentIds: [],
      kind: 'baseline',
      message: '本机基线',
      authorId: null,
      createdAt: new Date(),
      units: []
    });
    this.commits.set(root.commitId, root);
    this.branches.set('main', {
      head: root.commitId,
      entries: [],
      restoring: null,
      activation: 1,
      headRevision: 1,
      workingTreeRevision: 1
    });
  }
  /** 当前分支。 */
  branch(): StubBranch {
    return this.branches.get(this.active)!;
  }
  /**
   * 测试：在当前分支上模拟一次保存（记一条未提交的插入），并像真实库一样通知本地写入。
   * @param origin `cross-tab` 模拟另一个标签页的写入经跨标签页广播到达本页。
   */
  edit(entityId = uuidv7(), origin: 'own' | 'cross-tab' = 'own'): void {
    const branch = this.branch();
    branch.entries.push({
      unitId: uuidv7(),
      transactionId: null,
      namespace: 'test',
      entity: 'Item',
      entityId,
      operation: 'insert',
      patch: { name: entityId },
      inversePatch: null,
      origin: 'local'
    });
    branch.workingTreeRevision++;
    this.listeners.forEach(listener => listener({ own: origin === 'own', entity: 'Item', id: entityId }));
  }
  async currentBranch() {
    return this.active;
  }
  async switchBranch(branchId: string) {
    if (!this.branches.has(branchId)) throw new Error(`Branch '${branchId}' not found`);
    this.log.push(`switch:${branchId}`);
    if (branchId !== this.active) this.branches.get(branchId)!.activation++;
    this.active = branchId;
  }
  /** 像真实库一样拒绝删除 `main` 与当前分支。 */
  resetSessionState() {
    this.sessionResets++;
  }
  async branchIds() {
    return [...this.branches.keys()];
  }
  async removeBranch(branchId: string) {
    if (branchId === 'main' || branchId === this.active) throw new Error(`Cannot remove branch '${branchId}'`);
    if (!this.branches.delete(branchId)) throw new Error(`Branch '${branchId}' not found`);
    this.log.push(`remove:${branchId}`);
  }
  async writeRecords(records: Records, order: readonly string[]) {
    this.writes.push({ records: structuredClone(records), order: [...order] });
    for (const id of Object.keys(records)) this.edit(id);
  }
  /** 当前分支上这些记录此刻的取值：桩不建模业务表，记录由根到头的提交单元与工作树条目依次推出。 */
  async readRecords(entity: string, ids: readonly string[], fields: readonly string[]): Promise<Records> {
    const rows = this.rows();
    const found: Records = {};
    for (const id of ids) {
      const row = rows.get(id);
      if (row?.entity === entity)
        found[id] = {
          entity,
          fields: Object.fromEntries(fields.map(field => [field, (row.fields[field] ?? null) as Value]))
        };
    }
    return found;
  }
  /** 当前分支上一个实体的全部记录：同 {@link MemoryTeamDatabase.readRecords}，不限标识。 */
  async readAllRecords(entity: string, fields: readonly string[]): Promise<Records> {
    const ids = [...this.rows()].filter(([, row]) => row.entity === entity).map(([id]) => id);
    return this.readRecords(entity, ids, fields);
  }
  /** 像真实库一样整批写进工作树（新增、按字段修改、删除各记一条未提交单元）并通知本地写入；实体或记录对不上时一条都不写。 */
  async writeChanges(changes: readonly RecordChange[], order: readonly string[]) {
    if (!changes.every(change => order.includes(change.entity)))
      throw new CollaborationError('invalid', '实体不受支持');
    const rows = this.rows();
    if (changes.some(change => change.operation !== 'insert' && !rows.has(change.id)))
      throw new CollaborationError('missing', '记录不存在');
    if (!changes.length) return;
    this.changes.push({ changes: structuredClone(changes), order: [...order] });
    const branch = this.branch();
    for (const change of changes) branch.entries.push(unitOf(change, rows.get(change.id)?.fields));
    branch.workingTreeRevision++;
    const [first] = changes;
    this.listeners.forEach(listener => listener({ own: true, entity: first!.entity, id: first!.id }));
  }
  onWrite(listener: (write?: LocalWrite) => void) {
    this.listeners.add(listener);
    return () => void this.listeners.delete(listener);
  }
  permits(permission: Permission): boolean {
    return this.grants?.includes(permission) === true;
  }
  grantsStatus(): 'unknown' | 'known' {
    return this.grants === null ? 'unknown' : 'known';
  }
  /** 像真实库一样把授权来源那边的权限读进快照，并记一笔供断言顺序。 */
  async refreshGrants() {
    this.log.push(`grants:${this.remoteGrants.join(',')}`);
    this.grants = [...this.remoteGrants];
  }
  async close() {
    this.closed = true;
  }
  private status(): TreeStatus {
    const branch = this.branch();
    return {
      branchId: this.active,
      entryCount: branch.entries.length,
      restoring: branch.restoring !== null,
      conflicted: false,
      activationRevision: branch.activation,
      headRevision: branch.headRevision,
      workingTreeRevision: branch.workingTreeRevision
    };
  }
  /** 三个捕获位对得上时返回 undefined，否则返回冲突。 */
  private stale(options: Credentials) {
    const branch = this.branch();
    if (
      options.expectedBranch.branchId !== this.active ||
      options.expectedBranch.activationRevision !== branch.activation
    )
      return conflictOf(this.active, options.expectedBranch.activationRevision, branch.activation);
    if (options.expectedHeadRevision !== branch.headRevision)
      return conflictOf(this.active, options.expectedHeadRevision, branch.headRevision);
    if (options.expectedWorkingTreeRevision !== branch.workingTreeRevision)
      return conflictOf(this.active, options.expectedWorkingTreeRevision, branch.workingTreeRevision);
    return undefined;
  }
  private commit(message: string, options: CommitOptions): CommitResult {
    const conflict = this.stale(options);
    if (conflict) return { ok: false, conflict };
    const branch = this.branch();
    if (!branch.entries.length) throw new Error('empty_commit');
    const record = sealed({
      commitId: uuidv7(),
      parentIds: [branch.head],
      kind: 'normal',
      message,
      authorId: options.authorId,
      createdAt: new Date(),
      units: branch.entries
    });
    this.commits.set(record.commitId, record);
    branch.head = record.commitId;
    branch.entries = [];
    branch.restoring = null;
    branch.headRevision++;
    branch.workingTreeRevision++;
    this.log.push(`commit:${record.commitId}`);
    return {
      ok: true,
      commitId: record.commitId,
      changeSetCount: record.units.length,
      headRevision: branch.headRevision
    };
  }
  private discard(options: WorkingTreeDiscardOptions): WorkingTreeDiscardResult {
    const conflict = this.stale(options);
    if (conflict) return { ok: false, conflict };
    const branch = this.branch();
    const discardedCount = branch.entries.length;
    branch.entries = [];
    branch.restoring = null;
    if (discardedCount) branch.workingTreeRevision++;
    this.log.push('discard');
    return { ok: true, discardedCount, workingTreeRevision: branch.workingTreeRevision };
  }
  private restore(target: WorkingTreeRestoreTarget, options: WorkingTreeRestoreOptions): WorkingTreeRestoreResult {
    const conflict = this.stale(options);
    if (conflict) return { ok: false, reason: 'conflict', conflict };
    const branch = this.branch();
    if (branch.entries.length || branch.restoring) return { ok: false, reason: 'dirty_working_tree' };
    if (target.commitId === branch.head)
      return { ok: true, restoredCount: 0, sessionId: null, workingTreeRevision: branch.workingTreeRevision };
    if (!this.firstParents(branch.head).includes(target.commitId))
      return this.reachable(branch.head).has(target.commitId) ?
          { ok: false, reason: 'side_branch_target' }
        : { ok: false, reason: 'unreachable_target' };
    this.edit(`restored-${target.commitId}`);
    branch.restoring = target.commitId;
    this.log.push(`restore:${target.commitId}`);
    return { ok: true, restoredCount: 1, sessionId: uuidv7(), workingTreeRevision: branch.workingTreeRevision };
  }
  private importCommits(commits: readonly CommitExchangeRecord[], options: CommitImportOptions): CommitImportResult {
    const conflict = this.stale(options);
    if (conflict) return { ok: false, reason: 'conflict', conflict };
    const branch = this.branch();
    if (branch.entries.length || branch.restoring) return { ok: false, reason: 'dirty_working_tree' };
    const known = new Map([...this.commits, ...commits.map(record => [record.commitId, record] as const)]);
    const head = commits[commits.length - 1].commitId;
    const chain = firstParentsIn(known, head);
    const empty = this.commits.get(branch.head)?.kind === 'baseline' && !this.reachable(branch.head).size;
    if (!chain.includes(branch.head) && !empty) {
      if (this.reachable(branch.head).has(head))
        return {
          ok: true,
          headCommitId: branch.head,
          headRevision: branch.headRevision,
          importedCount: 0,
          appliedCount: 0
        };
      return { ok: false, reason: 'not_fast_forward', headCommitId: branch.head };
    }
    for (const record of commits) {
      const existing = this.commits.get(record.commitId);
      if (existing && existing.contentFingerprint !== record.contentFingerprint)
        return { ok: false, reason: 'commit_id_conflict', commitId: record.commitId };
    }
    const fresh = commits.filter(record => !this.commits.has(record.commitId));
    fresh.forEach(record => this.commits.set(record.commitId, record));
    if (head === branch.head)
      return { ok: true, headCommitId: head, headRevision: branch.headRevision, importedCount: 0, appliedCount: 0 };
    branch.head = head;
    branch.headRevision++;
    this.log.push(`import:${head}`);
    return {
      ok: true,
      headCommitId: head,
      headRevision: branch.headRevision,
      importedCount: fresh.length,
      appliedCount: 1
    };
  }
  private exportCommits(after: string | undefined) {
    if (after === undefined || !this.commits.has(after)) throw new Error(`Commit ${String(after)} not found`);
    const chain = this.firstParents(this.branch().head);
    const index = chain.indexOf(after);
    const ids = (index < 0 ? chain : chain.slice(0, index)).reverse();
    return { headCommitId: this.branch().head, commits: ids.map(id => this.commits.get(id)!) };
  }
  private createBranchFromCommit(branchId: string, commitId: string) {
    if (this.branches.has(branchId)) throw new Error(`Branch id (${branchId}) already exists`);
    const head = this.branch().head;
    if (head !== commitId && !this.reachable(head).has(commitId))
      return { ok: false as const, reason: 'unreachable_target' as const };
    this.branches.set(branchId, {
      head: commitId,
      entries: [],
      restoring: null,
      activation: 0,
      headRevision: 1,
      workingTreeRevision: 1
    });
    this.log.push(`branch:${branchId}@${commitId}`);
    return { ok: true as const };
  }
  /** 当前分支上的全部记录：沿第一父链从根到头套用提交里的单元，再套用工作树条目。 */
  private rows(): Map<string, StubRow> {
    const rows = new Map<string, StubRow>();
    const chain = this.firstParents(this.branch().head).reverse();
    for (const unit of [...chain.flatMap(id => this.commits.get(id)!.units), ...this.branch().entries])
      applyUnit(rows, unit);
    return rows;
  }
  /** 从 `head` 沿第一父链到根的提交 ID（含 `head`）。 */
  private firstParents(head: string): string[] {
    return firstParentsIn(this.commits, head);
  }
  /** `head` 沿全部父链可达的祖先（不含 `head`）。 */
  private reachable(head: string): Set<string> {
    const found = new Set<string>();
    const pending = [...(this.commits.get(head)?.parentIds ?? [])];
    while (pending.length) {
      const id = pending.pop()!;
      if (found.has(id)) continue;
      found.add(id);
      pending.push(...(this.commits.get(id)?.parentIds ?? []));
    }
    return found;
  }
}

/** 桩里推出的一条记录：实体与字段（单元里的取值原样）。 */
interface StubRow {
  entity: string;
  fields: Record<string, unknown>;
}
/** 把一个单元套到记录上：新增整行、修改合并字段、删除去掉这条。 */
function applyUnit(rows: Map<string, StubRow>, unit: CommitChangeUnitContent): void {
  const before = rows.get(unit.entityId);
  if (unit.operation === 'delete') rows.delete(unit.entityId);
  else rows.set(unit.entityId, { entity: unit.entity, fields: { ...before?.fields, ...unit.patch } });
}
/** 按变更写入的一项记成未提交单元：修改与删除的逆向补丁取这条记录写入之前的取值。 */
function unitOf(change: RecordChange, before: Record<string, unknown> | undefined): CommitChangeUnitContent {
  const fields = change.operation === 'delete' ? null : { ...change.fields };
  const inverse =
    change.operation === 'insert' ? null
    : change.operation === 'delete' ? { ...before }
    : Object.fromEntries(Object.keys(change.fields).map(field => [field, before?.[field] ?? null]));
  return {
    unitId: uuidv7(),
    transactionId: null,
    namespace: 'test',
    entity: change.entity,
    entityId: change.id,
    operation: change.operation,
    patch: fields,
    inversePatch: inverse,
    origin: 'local'
  };
}
/** 记录补上平台算的内容指纹。 */
function sealed(record: Omit<CommitExchangeRecord, 'contentFingerprint'>): CommitExchangeRecord {
  return { ...record, contentFingerprint: computeCommitExchangeRecordFingerprint(record) };
}
/** 在一份提交表里从 `head` 沿第一父链走到根（含 `head`）。 */
function firstParentsIn(commits: ReadonlyMap<string, CommitExchangeRecord>, head: string): string[] {
  const chain: string[] = [];
  for (let id: string | undefined = head; id !== undefined && commits.has(id); id = commits.get(id)?.parentIds[0])
    chain.push(id);
  return chain;
}
