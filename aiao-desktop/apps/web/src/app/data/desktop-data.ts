import { EntityType, IRepository, RxDB, TransactionExecutor } from '@aiao/rxdb';
import type { RxDBAdapterSqliteBase } from '@aiao/rxdb-adapter-sqlite-core';
import { Service, inject, signal } from '@angular/core';

import { RETAINED_WORKSPACE_KEY } from './desktop-data-location';
import { desktopBackendOf, loadDesktopSqlite, locationGuardOf, schemaGuardOf, tabSyncOf } from './desktop-database';
import {
  beginDesktopErase,
  browserEraseHost,
  forceDesktopErase,
  pendingEraseGeneration,
  resumeDesktopErase,
  resumeDesktopEraseWith,
  tolerantStorage
} from './desktop-erase';
import { DATA_WRITE_LOCK } from './desktop-location-guard';
import { RESTORE_LOCK } from './desktop-restore';
import { keyIs, migrateDesktopSchema } from './desktop-schema-migration';
import { isInitialWorkspaceSchema, stampInitialWorkspace } from './desktop-starter';
import { DESKTOP_ENTITIES } from './entities';
import { DesktopSchemaStaleError } from './schema-guard';
import { probeSchema } from './schema-probe';
import { DESKTOP_SCHEMA_VERSION, SchemaPlan, planSchema } from './schema-version';
import { DataDomain, DataSeed, domainOf } from './seeds';
import { SystemPreference } from './system-preference.entity';
import { DISK_LOCK, STARTUP_LOCK, TabSync, seedLock } from './tab-sync';

export type DataState = 'connecting' | 'ready' | 'failed';

/**
 * 本地数据打不开或不能写的原因（ADESK-US-106）。界面据此给出明确的说明与恢复建议：
 *
 * - `too-new`：库被比本构建更新的版本升级过（降级保护）。数据没问题，换回新构建或刷新到新版本即可；
 * - `stale`：本页面打开期间，另一个标签页把库升级了。刷新页面；
 * - `corrupt`：版本记录无法解析，或库的版本与本构建一致但缺少应有的表或列。不静默修补，需要用户决定；
 * - `incompatible`：库的版本没有迁移路径升到当前构建；
 * - `unavailable` / `native-unavailable`：浏览器或安装版的存储打不开。
 */
export type DataProblem =
  | { readonly kind: 'too-new'; readonly found: number; readonly current: number }
  | { readonly kind: 'stale'; readonly found: number; readonly current: number }
  | { readonly kind: 'corrupt'; readonly reason: string; readonly missing: readonly string[] }
  | { readonly kind: 'incompatible'; readonly from: number }
  | {
      readonly kind: 'native-upgrade-failed';
      readonly from: number;
      readonly current: number;
      readonly message: string;
    }
  | { readonly kind: 'native-workspace-retained' }
  | { readonly kind: 'unavailable' | 'native-unavailable'; readonly message: string };

/** 启动期暂停打开工作区时，向桌面提供原因与恢复入口。 */
export class DesktopDataProblemError extends Error {
  constructor(readonly problem: DataProblem) {
    super(`桌面的本地数据不可用：${problem.kind}`);
    this.name = 'DesktopDataProblemError';
  }
}

export { keyIs } from './desktop-schema-migration';

/** 种子标记的键。 */
export const seedMarkerKey = (domain: string): string => `seed:${domain}`;

const describe = (error: unknown): string => (error instanceof Error ? error.message : String(error));

const seedVersionOf = (value: unknown): number | undefined => {
  if (value === null || typeof value !== 'object') return undefined;
  const version = (value as { version?: unknown }).version;
  return typeof version === 'number' && Number.isInteger(version) ? version : undefined;
};

/** 判定结果里不能由本构建打开的几种，转成界面用的原因。 */
function problemOf(plan: SchemaPlan): DataProblem | null {
  switch (plan.kind) {
    case 'too-new':
      return { kind: 'too-new', found: plan.found, current: DESKTOP_SCHEMA_VERSION };
    case 'corrupt':
      return { kind: 'corrupt', reason: plan.reason, missing: plan.missing };
    case 'incompatible':
      return { kind: 'incompatible', from: plan.from };
    default:
      return null;
  }
}

/**
 * 桌面的本地数据：先只读探测库的 schema（降级保护与损坏检查，此时不写库），再连上 SQLite、准备好 storage 插件的
 * 文件存储、升级并写入版本记录。各数据域的初始数据不在这里一次写完：第一次读取某个数据域才写它的种子（`ensureSeeded`，D-18）。
 * 其余服务经它拿仓储、开事务与创建实体，统一等到库就绪之后。
 */
@Service({ autoProvided: false })
export class DesktopData {
  private readonly rxdb = inject(RxDB);
  private readonly stateValue = signal<DataState>('connecting');
  private readonly errorValue = signal<string | null>(null);
  private readonly problemValue = signal<DataProblem | null>(null);
  /** 各数据域的种子任务：每个域只种一次，失败后删掉记录，下一次读取重试。 */
  private readonly seeding = new Map<string, Promise<void>>();

  private readonly backend = desktopBackendOf(this.rxdb);

  readonly state = this.stateValue.asReadonly();
  readonly error = this.errorValue.asReadonly();
  /** 库不能由本页面使用的原因；`null` 表示没有问题。 */
  readonly problem = this.problemValue.asReadonly();
  /** 库可用时完成；连不上或升级失败时拒绝，`state()` 变为 `failed`。 */
  readonly ready: Promise<RxDB>;
  /** 跨标签页协调：独占锁与变更广播（ADESK-US-105）。 */
  readonly tabs: TabSync = tabSyncOf(this.rxdb);
  readonly locationGuard = locationGuardOf(this.rxdb);

  get database(): RxDB {
    return this.rxdb;
  }

  constructor() {
    this.ready = this.start();
    this.ready.then(
      () => this.stateValue.set('ready'),
      (error: unknown) => {
        this.errorValue.set(describe(error));
        this.problemValue.set(error instanceof DesktopDataProblemError ? error.problem : this.unavailable(error));
        this.stateValue.set('failed');
      }
    );
    schemaGuardOf(this.rxdb).stale$.subscribe(found => {
      if (found !== null) this.problemValue.set({ kind: 'stale', found, current: DESKTOP_SCHEMA_VERSION });
    });
  }

  /**
   * 库能不能用：后台读数据的服务先问一句，库起不来时（原因见 {@link problem}）安静地不去读，
   * 免得每个服务各抛一次同样的拒绝。写数据与界面主动发起的读仍直接 `await` 仓储，失败照常抛给调用方。
   */
  available(): Promise<boolean> {
    return this.ready.then(
      () => true,
      () => false
    );
  }

  /**
   * 这个实体所属的数据域已经有初始数据：第一次读取时才装载并写入种子（D-18），已写过的（有标记）直接跳过。
   * 没有数据域的实体立即完成。库没就绪时先等库。
   */
  ensureSeeded(entity: EntityType): Promise<void> {
    const domain = domainOf(entity);
    if (!domain) return Promise.resolve();
    const running = this.seeding.get(domain.domain);
    if (running) return running;
    const task = this.seedDomain(domain).catch((error: unknown) => {
      this.seeding.delete(domain.domain);
      throw error;
    });
    this.seeding.set(domain.domain, task);
    return task;
  }

  /**
   * 库的 `data_version`（SQLite 的 `PRAGMA data_version`）：别的连接（别的标签页）提交过写入，它就和上次读到的不一样；
   * 本连接自己的提交不会改它。持有库内容副本的服务（磁盘的内存索引）凭它判断副本是不是还对得上库。
   */
  async dataVersion(): Promise<number> {
    const adapter = await this.sqliteAdapter();
    const version = (await adapter.internalQuery('PRAGMA data_version')).results[0]?.rows?.[0]?.[0];
    if (typeof version !== 'number') throw new Error(`PRAGMA data_version 应该返回数字，实际是 ${String(version)}`);
    return version;
  }

  async repository<T extends EntityType>(type: T): Promise<IRepository<T>> {
    await this.ready;
    await this.ensureSeeded(type);
    return (await this.rxdb.connect(this.backend.name)).getRepository(type);
  }

  /** 在一个事务里读写；回调里只能用 `executor.getRepository(…)`，不能等 `entity.save()`。 */
  async transaction<R>(task: (executor: TransactionExecutor) => Promise<R>): Promise<R> {
    await this.ready;
    return (await this.rxdb.connect(this.backend.name)).transaction(task);
  }

  instantiate<T extends EntityType>(type: T, data: Partial<InstanceType<T>>): InstanceType<T> {
    return this.rxdb.entityManager.instantiate(type, data);
  }

  /**
   * 抹掉本地数据并重新加载：断开库、删掉库文件与文件体，下次打开是一份全新的桌面。
   * 这是不能打开的库（损坏、没有迁移路径）的恢复入口，由用户在阻断界面里明确选择，不会自动发生。
   * localStorage 本身不可用时（隐私模式等）记不下意图日志，改为直接删除本产品数据——这是那种故障唯一的恢复办法。
   */
  async eraseLocalData(): Promise<void> {
    await this.withWorkspaceIdle(async () => {
      const generation = [...crypto.getRandomValues(new Uint8Array(6))]
        .map(byte => byte.toString(16).padStart(2, '0'))
        .join('');
      const backend = this.backend;
      if (backend.kind === 'tauri') {
        await beginDesktopErase(backend.selectionStorage, generation);
        await resumeDesktopEraseWith(backend.selectionStorage, () => backend.erase());
        return;
      }
      const storage = tolerantStorage(() => localStorage);
      beginDesktopErase(storage, generation);
      const adapter = await this.sqliteAdapter();
      await adapter.disconnect();
      if (await resumeDesktopErase(storage, browserEraseHost())) return;
      if (!storage.failed) return;
      await forceDesktopErase(browserEraseHost());
    });
  }

  /** 退出协商完成后登记待恢复工作区。 */
  async retainWorkspaceOnExit(): Promise<void> {
    if (this.backend.kind !== 'tauri') throw new Error('Only the installed app can retain its workspace.');
    await this.backend.selectionStorage.setItem(RETAINED_WORKSPACE_KEY, '{"version":1}');
  }

  async confirmRetainedWorkspace(): Promise<void> {
    if (this.backend.kind !== 'tauri' || this.problem()?.kind !== 'native-workspace-retained')
      throw new Error('No retained workspace is pending.');
    await this.backend.selectionStorage.removeItem(RETAINED_WORKSPACE_KEY);
  }

  /** 等启动、恢复、磁盘操作和数据库事务结束；持锁任务不得发起新的本地写入。 */
  withWorkspaceIdle<T>(task: () => Promise<T>): Promise<T> {
    return this.tabs.exclusive(
      () =>
        this.tabs.exclusive(
          () => this.tabs.exclusive(() => this.tabs.exclusive(task, DATA_WRITE_LOCK), DISK_LOCK),
          STARTUP_LOCK
        ),
      RESTORE_LOCK
    );
  }

  private async sqliteAdapter(): Promise<RxDBAdapterSqliteBase> {
    const [adapter, { requireSqliteAdapter }] = await Promise.all([
      this.rxdb.getAdapter(this.backend.name),
      loadDesktopSqlite()
    ]);
    return requireSqliteAdapter(adapter, `桌面的本地适配器不是 ${this.backend.name}`);
  }

  private unavailable(error: unknown): DataProblem {
    return error instanceof DesktopSchemaStaleError ?
        { kind: 'stale', found: error.found, current: error.current }
      : { kind: this.backend.kind === 'tauri' ? 'native-unavailable' : 'unavailable', message: describe(error) };
  }

  /**
   * 启动：连接、探测、建表、升级。两个标签页同时打开桌面时，OPFS 上的库文件被两条连接同时初始化、同时建表与升级
   * 会互相撞上（实测同时刷新两个标签页，约三十分之一出现「找不到文件或目录」而打不开库），所以整段放进启动锁，一个接一个来。
   * 意图日志经容错存储读取：localStorage 本身不可用时不因「读不到日志」拒绝启动。
   */
  private async start(): Promise<RxDB> {
    const backend = this.backend;
    if (backend.kind === 'tauri') {
      if (backend.startupProblem) throw new DesktopDataProblemError(backend.startupProblem);
      await backend.workspacePath();
      const storage = backend.selectionStorage;
      if (pendingEraseGeneration(storage) !== null)
        await this.withWorkspaceIdle(() => resumeDesktopEraseWith(storage, () => backend.erase()));
    } else {
      const storage = tolerantStorage(() => localStorage);
      if (pendingEraseGeneration(storage) !== null)
        await this.withWorkspaceIdle(() => resumeDesktopErase(storage, browserEraseHost()));
    }
    return this.tabs.exclusive(() => this.open(), STARTUP_LOCK);
  }

  private async open(): Promise<RxDB> {
    this.locationGuard.assertCurrent();
    const adapter = await this.sqliteAdapter();
    await adapter.connect();
    const { adapterInspector } = await loadDesktopSqlite();
    const inspector = adapterInspector(adapter);
    const probe = await probeSchema(inspector, DESKTOP_ENTITIES);
    const plan = planSchema(probe);
    const problem = problemOf(plan);
    if (problem) throw new DesktopDataProblemError(problem);
    if (plan.kind === 'upgrade' && this.backend.kind === 'tauri') {
      throw new Error('The native workspace changed after the upgrade check. Reopen Aiao Desktop.');
    }
    await this.rxdb.connect(this.backend.name);
    await this.rxdb.storage.init();
    if (this.backend.kind === 'browser' && isInitialWorkspaceSchema(probe.recordValue)) {
      await adapter.transaction(executor => stampInitialWorkspace(executor, new Date()), false);
    }
    if (plan.kind === 'fresh' || plan.kind === 'upgrade') {
      const from = plan.kind === 'upgrade' ? plan.from : 0;
      await this.tabs.exclusive(() => migrateDesktopSchema(this.rxdb, adapter, from), DISK_LOCK);
    }
    schemaGuardOf(this.rxdb).enable(inspector);
    return this.rxdb;
  }

  private async seedDomain(domain: DataDomain): Promise<void> {
    await this.ready;
    await this.seed(await domain.load());
  }

  /**
   * 没有种子标记时，在一个事务里写入初始数据和标记。「查标记再写」放在这个数据域的跨标签页锁里：
   * 两个标签页同时第一次读取同一个数据域，只有先拿到锁的那个写，另一个等它写完、看到标记就跳过，不会各种一遍或撞上标记的唯一键。
   */
  private seed(seed: DataSeed): Promise<void> {
    return this.tabs.exclusive(async () => {
      const adapter = await this.rxdb.connect(this.backend.name);
      const key = seedMarkerKey(seed.domain);
      const preference = adapter.getRepository(SystemPreference);
      const marker = (await preference.find({ where: keyIs(key), limit: 1 }))[0];
      if (marker) {
        const fromVersion = seedVersionOf(marker.value);
        if (!seed.migrate || fromVersion === undefined || fromVersion >= seed.version) return;
        await adapter.transaction(async executor => {
          await seed.migrate!(executor, fromVersion, this.rxdb);
          await executor
            .getRepository(SystemPreference)
            .update(marker, { value: { version: seed.version, seededAt: Date.now() } });
        });
        return;
      }
      await adapter.transaction(async executor => {
        await seed.run(executor, this.rxdb);
        const markerValue = { version: seed.version, seededAt: Date.now() };
        await executor
          .getRepository(SystemPreference)
          .create(this.rxdb.entityManager.instantiate(SystemPreference, { key, value: markerValue }));
      });
    }, seedLock(seed.domain));
  }
}

/** 删掉 OPFS 根目录下的一个目录（不存在时什么也不做）。 */
