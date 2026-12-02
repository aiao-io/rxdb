import {
  cloneEntityClasses,
  ENTITY_LOCAL_CREATE_EVENT,
  ENTITY_LOCAL_REMOVE_EVENT,
  ENTITY_LOCAL_UPDATE_EVENT,
  ENTITY_OPERATIONS,
  getEntityAccessScope,
  getEntityMetadata,
  getEntityPermissionRule,
  isNetworkError,
  RxDBBranch,
  SyncType,
  type EntityPermissionOptions,
  type EntityType,
  type RxDB,
  type RxDBIdentity,
  type RxDBOptions
} from '@aiao/rxdb';
import { RxDBAdapterSupabase, SupabaseDataError } from '@aiao/rxdb-adapter-supabase';
import type { VersionManager } from '@aiao/rxdb-plugin-history';
import {
  rxDBPluginWorkingTree,
  type CommitExchangeRecord,
  type CommitExportOptions,
  type CommitExportPage,
  type CommitImportOptions,
  type CommitImportResult,
  type CommitLogEntry,
  type CommitLogOptions,
  type CommitOptions,
  type CommitResult,
  type WorkingTreeBranchFromCommitRejection,
  type WorkingTreeDiffEntry,
  type WorkingTreeDiscardOptions,
  type WorkingTreeDiscardResult,
  type WorkingTreeRestoreOptions,
  type WorkingTreeRestoreResult,
  type WorkingTreeRestoreTarget,
  type WorkingTreeStatus
} from '@aiao/rxdb-plugin-working-tree';
import { firstValueFrom } from 'rxjs';
import { demand, teamAccessScope, type DataRow, type Permission, type Records } from '../model.js';
import type { AuthSession } from './session.js';

/** 团队库的作用域：用户 × 团队 × 应用。不同作用域绝不共用一个库（ADMIN-US-204 的本机隔离）。 */
export interface TeamScope {
  /** 当前登录用户的 ID（Supabase 用户 ID）；团队任务提交的作者与记录的创建者都是他。 */
  readonly userId: string;
  /** 团队 ID。 */
  readonly teamId: string;
  /** 应用 ID。 */
  readonly appId: string;
}

/**
 * 应用提供的团队库工厂（ADMIN-US-221）：按作用域返回一个**尚未初始化**（没有调用过 `init()` / `connect()`）的 RxDB。
 *
 * @param scope - 用户 × 团队 × 应用
 * @param identity - 本机库的身份（ADMIN-US-222）：后端标识取自全局会话，主体就是 `scope.userId`
 *
 * @remarks
 * 约定（三端应用的实现逐条相同）：配置一律用 {@link teamDatabaseOptions} 生成——
 * `new RxDB(teamDatabaseOptions(前缀, scope, identity, 业务实体, 本地适配器名))`，再装 history 插件、登记本地适配器。
 * 它生成的配置逐条满足：
 * - 库名用 {@link teamDatabaseName}，前缀由应用给出（例如它的本机库名），作用域的三项经散列进库名；
 * - `identity` 原样交给 `RxDBOptions.identity`：库记下它属于谁，换了身份就打不开（平台 US-035）；
 * - `context.userId` 是 `scope.userId`：团队任务里新建、修改记录的审计字段与提交的作者都是这个真实用户；
 * - 库级作用域是这个团队应用（`access.scope` 为 `teamAccessScope(scope)`，平台 US-039，ADMIN-US-224）；
 * - 实体是应用业务实体经 `cloneEntityClasses()` 克隆出的新类：同一个实体类不能注册到两个 RxDB 实例，匿名工作台已注册了原类，
 *   每次调用都要克隆一份新的（切换团队时旧库关闭、新库打开）。克隆体取库级作用域、增删改要 `edit`，原类照旧没有规则；
 * - 库级同步为 `SyncType.None`，本地适配器与匿名工作台相同（三端都是 sqlite-wasm 的 `vfs: 'idb'`），
 *   远端是授权来源 {@link TEAM_GRANTS_ADAPTER}；每个实体经 `syncOverrides` 显式只存本地（继承「None + 两端」会被判成全量同步，
 *   而导入远端提交拒绝写走通用同步的实体）：团队库的数据只经协作命令交换，远端只用来核对身份、读授权快照（平台 US-238）。
 *
 * 工厂自己要装上 `@aiao/rxdb-plugin-history`（切分支与从提交建分支依赖它的 `versionManager`）并登记本地适配器。
 * working-tree 插件与授权来源的适配器由协作包在连接前装上（{@link openTeamDatabase}），工厂不要装，也不要调用 `init()`：
 * 带系统贡献的插件必须在 `init()` 之前登记，而 `enable()` 是库级、不可逆的开关，因此团队库与匿名工作台分库。
 */
export type TeamDatabaseFactory = (scope: TeamScope, identity: RxDBIdentity) => RxDB;

/**
 * 团队库的授权来源适配器名（ADMIN-US-224）：{@link teamDatabaseOptions} 把它配成实例的远端，
 * {@link openTeamDatabase} 以全局会话的 Supabase 客户端登记 `RxDBAdapterSupabase`。
 */
export const TEAM_GRANTS_ADAPTER = 'supabase';

/** 团队实体的写权限：增删改都要 `edit`（ADMIN-US-224），与服务端 `authorize()` 裁决上传的口径相同。 */
const teamWriteRules = {
  create: { requires: 'edit' },
  update: { requires: 'edit' },
  delete: { requires: 'edit' }
} as const satisfies EntityPermissionOptions;

/**
 * 团队库的 RxDB 配置（ADMIN-US-224）：三端应用的工厂与协作包的测试共用这一份，约定逐条见 {@link TeamDatabaseFactory}。
 *
 * @param prefix - 库名前缀，通常是应用的本机库名（见 {@link teamDatabaseName}）
 * @param scope - 用户 × 团队 × 应用
 * @param identity - 交给工厂的本机库身份，原样绑定
 * @param entities - 应用的业务实体（原类）；每次调用都克隆一份新的
 * @param localAdapter - 本地适配器名，与匿名工作台相同
 * @returns 尚未构造实例的配置：`new RxDB(...)` 之后装 history 插件、登记本地适配器
 *
 * @example
 * ```typescript
 * const createTeamDatabase: TeamDatabaseFactory = (scope, identity) =>
 *   new RxDB(teamDatabaseOptions('admin-workbench', scope, identity, ENTITIES, 'sqlite-wasm'))
 *     .use(rxDBPluginHistory)
 *     .adapter('sqlite-wasm', db => new RxDBAdapterSqliteWasm(db, { vfs: 'idb' }));
 * ```
 */
export function teamDatabaseOptions(
  prefix: string,
  scope: TeamScope,
  identity: RxDBIdentity,
  entities: readonly EntityType[],
  localAdapter: string
): RxDBOptions {
  const local = { adapter: localAdapter };
  const clones = cloneEntityClasses([...entities], { access: { scope: 'database' }, permissions: teamWriteRules });
  return {
    dbName: teamDatabaseName(prefix, scope),
    identity,
    context: { userId: scope.userId },
    access: { scope: teamAccessScope(scope) },
    entities: clones,
    sync: { type: SyncType.None, local, remote: { adapter: TEAM_GRANTS_ADAPTER } },
    syncOverrides: clones.map(entity => ({ entity, sync: { type: SyncType.None, local } }))
  };
}

/**
 * 团队库连授权来源用的会话（ADMIN-US-224）：全局登录会话（{@link AuthSession}）的 Supabase 客户端与在线状态。
 *
 * @remarks
 * 团队库以同一个客户端连 `RxDBAdapterSupabase`，请求带的是当前登录用户的令牌。只在身份经过联网确认时问授权来源：
 * 离线冷启动沿用的会话令牌可能已经过期，supabase-js 那时交出的是公开 key，核对出来的身份是匿名，对不上库绑定的身份。
 */
export type TeamGrantsSession = Pick<AuthSession, 'auth' | 'online'>;

/**
 * 团队库名的长度上限（UTF-8 字节数）。sqlite-wasm 的 IndexedDB 文件系统（wa-sqlite 的 `FacadeVFS`）的 `mxPathname` 是 64：
 * 打开的文件是 `<库名>@0_1.sqlite.db`（RxDB 给库名加 `@0_1`，适配器加 `.sqlite`，IndexedDB 存储再加 `.db`），
 * 回滚日志再加 `-journal`；日志路径超过上限时 `sqlite3_open_v2` 直接失败（浏览器实测：日志路径 62 字节可以、65 字节不行），
 * 所以库名至多 41 个字节，日志路径不超过 63 字节。限制按路径的字节数算，非 ASCII 前缀一个字符占多个字节。
 */
const teamDatabaseNameLimit = 41;
const utf8 = new TextEncoder();

/**
 * 团队库的库名：`<前缀>-<作用域的 80 位散列>`（20 位十六进制）。用户、团队、应用三项按 JSON 数组参与散列，
 * 切分方式不同的组合不会混为一谈；同一作用域永远得到同一个库名，刷新、离线冷启动都打开同一个库。
 *
 * @remarks
 * 不把三项原样拼进库名：两个 UUID 加应用 ID 远超 sqlite-wasm 的路径上限（见 {@link teamDatabaseNameLimit}），
 * 而且文件系统用 `new URL(库名, 'file://')` 解析路径，带冒号的库名会被当成 URL 协议。散列不用于防伪：
 * 一台设备上只有寥寥几个作用域，80 位的意外碰撞概率可以忽略，不同作用域因此不会共库（ADMIN-US-204）。
 * 前缀太长、放不下散列（三端的前缀至多 20 个字节，按 UTF-8 计）或含冒号时抛出 `configuration`。
 * @param prefix 应用给出的前缀，通常是它的本机库名；不能含冒号。
 * @param scope 用户 × 团队 × 应用。
 */
export function teamDatabaseName(prefix: string, scope: TeamScope): string {
  const name = `${prefix}-${scopeHash(JSON.stringify([scope.userId, scope.teamId, scope.appId]))}`;
  demand(
    utf8.encode(name).length <= teamDatabaseNameLimit && !prefix.includes(':'),
    'configuration',
    '工作台副本配置不正确'
  );
  return name;
}

/**
 * 字符串的 80 位散列（20 位十六进制）：cyrb128（四路 `Math.imul` 混合，逐个 UTF-16 码元输入）的前 80 位，同步计算，
 * 浏览器与 Node 结果相同。只用来把作用域压成短库名，不是密码学散列。
 */
function scopeHash(text: string): string {
  let [h1, h2, h3, h4] = [1779033703, 3144134277, 1013904242, 2773480762];
  for (let index = 0; index < text.length; index++) {
    const code = text.charCodeAt(index);
    h1 = h2 ^ Math.imul(h1 ^ code, 597399067);
    h2 = h3 ^ Math.imul(h2 ^ code, 2869860233);
    h3 = h4 ^ Math.imul(h3 ^ code, 951274213);
    h4 = h1 ^ Math.imul(h4 ^ code, 2716044179);
  }
  h1 = Math.imul(h3 ^ (h1 >>> 18), 597399067);
  h2 = Math.imul(h4 ^ (h2 >>> 22), 2869860233);
  h3 = Math.imul(h1 ^ (h3 >>> 17), 951274213);
  h4 = Math.imul(h2 ^ (h4 >>> 19), 2716044179);
  h1 ^= h2 ^ h3 ^ h4;
  h2 ^= h1;
  h3 ^= h1;
  return [h1, h2, h3]
    .map(word => (word >>> 0).toString(16).padStart(8, '0'))
    .join('')
    .slice(0, 20);
}

/** 协作读的工作树摘要：当前分支、未提交条目数、恢复会话与三个捕获位。 */
export type TreeStatus = Pick<
  WorkingTreeStatus,
  'branchId' | 'entryCount' | 'restoring' | 'conflicted' | 'activationRevision' | 'headRevision' | 'workingTreeRevision'
>;
/** 协作读的提交历史条目（子先于父）。 */
export type TreeLogEntry = Pick<
  CommitLogEntry,
  'commitId' | 'parentIds' | 'kind' | 'message' | 'authorId' | 'createdAt'
>;

/**
 * 协作用到的 working-tree 成员：平台 `db.workingTree`（`WorkingTreeManager`）的子集，入参与结果的类型取自平台，
 * 结果只声明协作读的字段，真实的门面因此可以直接赋给它，单测的桩也不必伪造用不到的字段。
 */
export interface TeamWorkingTree {
  /** 当前分支的工作树摘要。 */
  status(): Promise<TreeStatus>;
  /** 当前分支工作树的全部条目（ADMIN-US-227 算 ↑N 用）；只声明协作读的字段。 */
  diff(): Promise<{
    readonly entries: readonly Pick<
      WorkingTreeDiffEntry,
      'namespace' | 'entity' | 'entityId' | 'operation' | 'patch' | 'inversePatch'
    >[];
  }>;
  /** 把工作树的全部条目提交成一个普通提交。 */
  commit(message: string, options: CommitOptions): Promise<CommitResult>;
  /** 工作树整体退回 HEAD，业务表逐行一起退回（US-320）。 */
  discard(options: WorkingTreeDiscardOptions): Promise<WorkingTreeDiscardResult>;
  /** 把业务表恢复成一个历史提交的数据，差异作为未提交改动（US-320）。 */
  restore(target: WorkingTreeRestoreTarget, options: WorkingTreeRestoreOptions): Promise<WorkingTreeRestoreResult>;
  /** 把服务端下发的一段提交原样导入当前分支并快进（US-319）。 */
  importCommits(commits: readonly CommitExchangeRecord[], options: CommitImportOptions): Promise<CommitImportResult>;
  /** 当前分支某个提交之后的提交（父先于子），交换记录形态。 */
  exportCommits(options: CommitExportOptions): Promise<Pick<CommitExportPage, 'headCommitId' | 'commits'>>;
  /** 从当前分支历史里的一个提交建分支（不切换）。 */
  createBranchFromCommit(
    branchId: string,
    commitId: string
  ): Promise<{ readonly ok: true } | { readonly ok: false; readonly reason: WorkingTreeBranchFromCommitRejection }>;
  /** 当前分支的头与从头沿父链可达的提交历史（子先于父）。 */
  listCommits(
    options?: CommitLogOptions
  ): Promise<{ readonly headCommitId: string | null; readonly entries: readonly TreeLogEntry[] }>;
}

/**
 * 协作对团队库的全部依赖：working-tree 的提交与工作树、history 的分支、按记录写入、本地写入的通知与授权快照。
 * 生产里由 {@link openTeamDatabase} 包装真实的 RxDB，单测里换成内存桩（`team.testing.ts`）。
 */
export interface TeamDatabase {
  /** 作用域。 */
  readonly scope: TeamScope;
  /** 交给应用渲染编辑界面的 RxDB 实例（已连接、已启用 working-tree）。 */
  readonly rxdb: RxDB;
  /** working-tree 的提交与工作树。 */
  readonly tree: TeamWorkingTree;
  /** 当前分支 ID。 */
  currentBranch(): Promise<string>;
  /** 切到另一条分支；不要求当前分支干净（工作树属于分支，切回来时原样还在）。 */
  switchBranch(branchId: string): Promise<void>;
  /**
   * 删除一条不再使用的分支（连同它名下的提交行与工作树）：打开任务或跟随远端时新建的分支没用上（下发失败、被取消）时调用，
   * 不在团队库里留下孤儿分支。当前分支、`main` 与还有子分支的分支不能删，平台拒绝时原样抛出。
   */
  removeBranch(branchId: string): Promise<void>;
  /** 团队库里现有的全部平台分支的标识（ADMIN-US-249：本机记录指向的分支还在不在）。 */
  branchIds(): Promise<string[]>;
  /** 清撤销栈（全部分支）：推送成功之后调用（ADMIN-US-229、D-16），已推送的修改不能再从本页撤销。 */
  resetSessionState(): void;
  /**
   * 把一批记录作为普通编辑写进当前分支（经 RxDB 写入，因此进入工作树）：记录标识保留，`order` 给出实体的写入顺序
   * （被引用的实体在前），同一个事务里写完。有记录的实体不在 `order` 里时整批按请求不合法拒绝（`invalid`），一条都不写。
   */
  writeRecords(records: Records, order: readonly string[]): Promise<void>;
  /** 订阅本地写入（新建、修改、删除记录）；返回取消订阅函数。工作树没有变更流，界面靠它重读状态。 */
  onWrite(listener: () => void): () => void;
  /**
   * 调用者在这个团队应用上有没有某项权限：读团队库的授权快照（ADMIN-US-224，平台 US-029）。
   * 快照随库落盘，离线重开沿用上次在线取到的那份；从没在线取到过（授权未知）时一律没有。
   */
  permits(permission: Permission): boolean;
  /** 授权快照的状态：`unknown` 是从没取到过（所有权限为否），`known` 是已取到（ADMIN-US-227 的 `useSpaceAccess()`）。 */
  grantsStatus(): 'unknown' | 'known';
  /**
   * 重读授权快照：身份经过联网确认时问一次授权来源（打开时离线、还没连上时先连上它），快照变了三端实体列表随之重算；
   * 会话离线时什么都不做，连不上授权来源时沿用上次的快照。成员权限变化的通知到达、联网补齐时由控制器调用。
   */
  refreshGrants(): Promise<void>;
  /** 关闭团队库：断开连接、释放实例。之后不能再用。 */
  close(): Promise<void>;
}

/**
 * 打开团队库：调用应用的工厂，在连接前装上 working-tree 插件与授权来源，连接本地适配器，空库上启用提交能力（`enableIfEmpty()`），
 * 身份经过联网确认时再连上授权来源、读一次授权快照（ADMIN-US-224）。
 *
 * 身份的主体不是作用域里的用户时不调用工厂；工厂返回的库不合约定（见 {@link TeamDatabaseFactory}：已初始化、没按交给它的身份绑定、
 * `context.userId` 不是当前用户、库级作用域不是这个团队应用、库级同步不是 `SyncType.None`、远端不是授权来源、实体没有显式只存本地、
 * 没取库级作用域或增删改不要求 `edit`、没装 history 插件）、或库里已有不在任何提交里的内容（`not_empty`）时抛出 `configuration`，
 * 并关闭已打开的连接。库里绑定的是别的身份时，连接按平台 US-035 报身份不匹配，本地数据不动。
 *
 * 授权来源是 `RxDBAdapterSupabase`（平台 US-238 的只接身份与授权：只调 `rxdb_caller_grants()`，不做日志表自检、不订阅变更频道），
 * 用全局会话的同一个客户端；首次在线打开时连不上它、或授权函数这次答不上来（服务端回错误）都不挡打开，沿用库里的快照
 * （平台 US-029），快照还没有时写入口全关，下一次刷新再连。授权函数没部署这类配置错误让打开失败。
 * @param identity 本机库的身份（ADMIN-US-222），主体必须是 `scope.userId`。
 * @param session 全局会话：交出 Supabase 客户端与在线状态（见 {@link TeamGrantsSession}）。
 */
export async function openTeamDatabase(
  factory: TeamDatabaseFactory,
  scope: TeamScope,
  identity: RxDBIdentity,
  session: TeamGrantsSession
): Promise<TeamDatabase> {
  demand(identity.subject === scope.userId, 'configuration', '工作台副本配置不正确');
  const client = session.auth;
  demand(client, 'configuration', '认证未配置');
  const rxdb = factory(scope, identity);
  const adapter = assertTeamContract(rxdb, scope, identity);
  rxdb.use(rxDBPluginWorkingTree);
  rxdb.adapter(TEAM_GRANTS_ADAPTER, db => new RxDBAdapterSupabase(db, { client }));
  const remoteConnected = session.online;
  try {
    await rxdb.connect(adapter);
    // history 插件在连接纪元内挂载 versionManager；没装时读到的是 undefined（核心不做兜底）
    const versions: VersionManager | undefined = rxdb.versionManager;
    demand(versions, 'configuration', '工作台副本配置不正确');
    const enabled = await rxdb.workingTree.enableIfEmpty();
    demand(enabled.kind !== 'not_empty', 'configuration', '工作台副本配置不正确');
    const connected = remoteConnected && (await connectGrants(rxdb));
    return rxdbTeamDatabase(rxdb, scope, session, connected);
  } catch (error) {
    await rxdb.destroy();
    throw error;
  }
}

/**
 * 连上授权来源，连接时读一次授权快照。授权函数这次答不上来（服务端回了错误，如 503：`SupabaseDataError`）时不挡打开，
 * 快照保持原样——从没取到过就是授权未知，写入口全关，实体列表写明「还没取到授权」——下一次刷新再连（ADMIN-US-238 AC#9）。
 * 没部署授权函数（`SupabaseConfigError`）与身份不匹配照常抛出。
 * @returns 是否连上了
 */
async function connectGrants(rxdb: RxDB): Promise<boolean> {
  try {
    await rxdb.connect(TEAM_GRANTS_ADAPTER);
    return true;
  } catch (error) {
    if (error instanceof SupabaseDataError) return false;
    throw error;
  }
}

/**
 * 工厂交回的库合不合约定（见 {@link TeamDatabaseFactory}），不合约定抛出 `configuration`。
 * @returns 本地适配器名。
 */
function assertTeamContract(rxdb: RxDB, scope: TeamScope, identity: RxDBIdentity): string {
  const { config } = rxdb;
  const bound = config.identity;
  const local = config.sync.local?.adapter;
  demand(
    !rxdb.initialized &&
      bound?.scope === identity.scope &&
      bound.subject === identity.subject &&
      config.context?.userId === scope.userId &&
      config.access?.scope === teamAccessScope(scope) &&
      config.sync.type === SyncType.None &&
      config.sync.remote?.adapter === TEAM_GRANTS_ADAPTER &&
      local !== undefined &&
      config.entities.every(entity => isTeamEntity(rxdb, entity)),
    'configuration',
    '工作台副本配置不正确'
  );
  return local;
}

/** 团队实体：显式只存本地、取库级作用域、增删改都要 `edit`（{@link teamDatabaseOptions} 克隆出的样子）。 */
function isTeamEntity(rxdb: RxDB, entity: EntityType): boolean {
  const metadata = getEntityMetadata(entity);
  return (
    rxdb.entitySync.resolveType(entity) === 'local' &&
    getEntityAccessScope(metadata)?.kind === 'database' &&
    ENTITY_OPERATIONS.every(operation => getEntityPermissionRule(metadata, operation)?.requires === 'edit')
  );
}

/** 本地写入事件：实体新建、修改与删除成功之后各发一次。 */
const writeEvents = [ENTITY_LOCAL_CREATE_EVENT, ENTITY_LOCAL_UPDATE_EVENT, ENTITY_LOCAL_REMOVE_EVENT] as const;

/**
 * 已连接、已启用 working-tree 的 RxDB 包装成 {@link TeamDatabase}。
 * @param remoteConnected 打开时是否已连上授权来源；没连上时第一次在线刷新先连上它。
 */
function rxdbTeamDatabase(
  rxdb: RxDB,
  scope: TeamScope,
  session: TeamGrantsSession,
  remoteConnected: boolean
): TeamDatabase {
  const accessScope = teamAccessScope(scope);
  let connected = remoteConnected;
  return {
    scope,
    rxdb,
    tree: rxdb.workingTree,
    async currentBranch() {
      const branch = await rxdb.versionManager.getCurrentBranch();
      demand(branch, 'internal', '服务暂时不可用，请稍后按原请求重试');
      return branch.id;
    },
    switchBranch: branchId => retryBusy(() => rxdb.versionManager.switchBranch(branchId)),
    removeBranch: branchId => retryBusy(() => rxdb.versionManager.removeBranch(branchId)),
    async branchIds() {
      const all = { where: { combinator: 'and' as const, rules: [] } };
      const branches = await firstValueFrom(rxdb.entityManager.getRepository(RxDBBranch).findAll(all));
      return branches.map(branch => String(branch.id));
    },
    resetSessionState: () => rxdb.versionManager.resetSessionState(),
    async writeRecords(records, order) {
      demand(
        Object.values(records).every(row => order.includes(row.entity)),
        'invalid',
        '实体不受支持'
      );
      const instances = order.flatMap(entity => {
        const type = entityType(rxdb, entity);
        return Object.entries(records)
          .filter(([, row]) => row.entity === entity)
          .map(([id, row]) => rxdb.entityManager.instantiate(type, initialData(id, row)));
      });
      if (instances.length) await rxdb.entityManager.saveMany(instances);
    },
    onWrite(listener) {
      for (const type of writeEvents) rxdb.addEventListener(type, listener);
      return () => {
        for (const type of writeEvents) rxdb.removeEventListener(type, listener);
      };
    },
    permits: permission => rxdb.grants.snapshot.has(accessScope, permission),
    grantsStatus: () => rxdb.grants.snapshot.status,
    async refreshGrants() {
      if (!session.online) return;
      if (!connected) {
        // 连接时读一次快照，连不上或这次答不上来就沿用库里的（平台 US-029），下一次刷新再连
        connected = await connectGrants(rxdb);
        return;
      }
      try {
        await rxdb.grants.refresh();
      } catch (error) {
        // 连不上授权来源：沿用上次的快照，与连接时离线同一个口径；下一次刷新再问
        if (!isNetworkError(error)) throw error;
      }
    },
    close: () => rxdb.destroy()
  };
}

/** 团队库里按实体名找实体类（应用注册的克隆）；找不到说明记录不属于这个应用，按请求不合法拒绝。 */
function entityType(rxdb: RxDB, entity: string): EntityType {
  const found = rxdb.config.entities.find(type => getEntityMetadata(type).name === entity);
  demand(found, 'invalid', '实体不受支持');
  return found;
}

/** 新实体的初始数据：记录标识与记录字段原样交给实体（取值是落库形态，适配器按列类型写入）。 */
function initialData(id: string, row: DataRow): Record<string, unknown> {
  return { ...row.fields, id };
}

/** 撞上另一条连接的写锁时的重试间隔（毫秒），依次用完即放弃。 */
const busyBackoff = [50, 100, 200, 300, 500, 800, 1200] as const;

/**
 * 另一个标签页的连接正在写（同一个空间库两条连接，ADMIN-US-250）：`idb` VFS 拿不到写锁时立即报「database is locked」，
 * 不排队。切换与删除分支在平台的事务里执行，失败即整体回滚，稍后重试是安全的；其余错误原样抛出。
 *
 * @param work - 一次写
 * @param wait - 等待（单测替身）
 * @returns 写的结果
 */
export async function retryBusy<T>(
  work: () => Promise<T>,
  wait: (ms: number) => Promise<void> = ms => new Promise(resolve => setTimeout(resolve, ms))
): Promise<T> {
  for (const delay of busyBackoff) {
    try {
      return await work();
    } catch (error) {
      if (!isBusy(error)) throw error;
      await wait(delay);
    }
  }
  return work();
}

/** 另一条连接持有写锁时 SQLite 的报错。 */
function isBusy(error: unknown): boolean {
  return /database is locked|SQLITE_BUSY/i.test(error instanceof Error ? error.message : String(error));
}
