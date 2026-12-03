import { getEntityMetadata, RxDB, SyncType, type IRxDBAdapter } from '@aiao/rxdb';
import type { SqliteOptions } from '@aiao/rxdb-adapter-sqlite-wasm';
import { createOpfsStorageFilesystem, rxDBPluginStorage, type StorageFilesystem } from '@aiao/rxdb-plugin-storage';
import { rxDBPluginTree } from '@aiao/rxdb-plugin-tree';
import { checkOPFSAvailable } from '@aiao/utils';

import { USER_PROFILE } from '../shared/user-profile';
import type { DataProblem } from './desktop-data';
import { DataSelectionStorage, DesktopDataLocation } from './desktop-data-location';
import type { WorkspaceSelectionStorage } from './desktop-erase';
import { DesktopLocationGuard } from './desktop-location-guard';
import { DESKTOP_ENTITIES } from './entities';
import { SchemaGuard } from './schema-guard';
import { TabSync } from './tab-sync';

/** 本地适配器名：`@aiao/rxdb-adapter-sqlite-wasm`。 */
export const DESKTOP_ADAPTER = 'sqlite-wasm' as const;
/** storage 插件在 OPFS 里存放文件体的根目录。 */
export const FILES_ROOT = 'aiao-desktop-files';

/** 和 dev-rxdb-angular 相同的选择：OPFS 可用时库文件落在 OPFS（必须在专用 Worker 里），否则用 IndexedDB。 */
export async function localOptions(baseHref: string, options: DesktopDatabaseOptions): Promise<SqliteOptions> {
  if (options.inWorker) return { vfs: 'opfs', wasmUrl: `${baseHref}sqlite-wasm/wa-sqlite.wasm` };
  if (await checkOPFSAvailable())
    return {
      vfs: 'opfs',
      wasmUrl: `${baseHref}sqlite-wasm/wa-sqlite.wasm`,
      worker: true,
      workerInstance: new Worker(new URL('./sqlite-wasm.worker', import.meta.url), {
        type: 'module',
        name: 'aiao-desktop-sqlite'
      }),
      workerOwnership: 'client'
    };
  return { vfs: 'idb', wasmUrl: `${baseHref}sqlite-wasm/wa-sqlite-async.wasm` };
}

/** sqlite 适配器边界模块（`desktop-sqlite.ts`）的形状。 */
export type DesktopSqliteModule = typeof import('./desktop-sqlite');

let desktopSqlite: Promise<DesktopSqliteModule> | undefined;

/**
 * 取 sqlite 适配器边界模块（ADESK-US-132 AC15）：适配器不在首屏静态闭包里，第一次调用时下载，之后复用同一个
 * Promise——连库、探测、备份与 `PRAGMA` 读取都经这里，不各自 `import()`，时序与静态导入时一致。下载失败不缓存，
 * 下次调用重新下载。
 */
export function loadDesktopSqlite(): Promise<DesktopSqliteModule> {
  desktopSqlite ??= import('./desktop-sqlite').catch((error: unknown) => {
    desktopSqlite = undefined;
    throw error;
  });
  return desktopSqlite;
}

export type BrowserSqliteStartup = Promise<readonly [DesktopSqliteModule, SqliteOptions]>;

/** 下载适配器并启动所需的 Worker，直到选择好活动代际才打开库。 */
export function prepareBrowserSqlite(baseHref: string): BrowserSqliteStartup {
  return Promise.all([loadDesktopSqlite(), prepareBrowserSqliteOptions(baseHref)]);
}

async function prepareBrowserSqliteOptions(baseHref: string): Promise<SqliteOptions> {
  const options = await localOptions(baseHref, {});
  if (options.vfs !== 'opfs' || !options.wasmUrl) return options;
  const response = await fetch(options.wasmUrl);
  if (!response.ok) throw new Error(`SQLite download failed (${response.status}).`);
  const wasmUrl = URL.createObjectURL(await response.blob());
  return { ...options, wasmUrl };
}

const GUARDS = new WeakMap<RxDB, SchemaGuard>();
const TABS = new WeakMap<RxDB, TabSync>();
const LOCATIONS = new WeakMap<RxDB, DesktopLocationGuard>();
const BACKENDS = new WeakMap<RxDB, DesktopNativeBackend>();

const BROWSER_BACKEND = {
  kind: 'browser',
  name: DESKTOP_ADAPTER,
  filesystem: (root: string) => createOpfsStorageFilesystem(root, { localAdapterName: DESKTOP_ADAPTER })
} as const;

/** 安装壳的原生存储端口，浏览器不会装载对应客户端。 */
export interface DesktopNativeBackend {
  readonly kind: 'tauri';
  readonly name: 'sqlite-tauri';
  readonly selectionStorage: WorkspaceSelectionStorage;
  readonly startupProblem?: DataProblem;
  adapter(database: RxDB, schema: SchemaGuard, location: DesktopLocationGuard): Promise<IRxDBAdapter>;
  filesystem(root: string): StorageFilesystem;
  workspacePath(): Promise<string>;
  saveBackup(archive: Blob): Promise<boolean>;
  discard(generation: string): Promise<void>;
  erase(): Promise<void>;
}

export function desktopBackendOf(rxdb: RxDB): DesktopNativeBackend | typeof BROWSER_BACKEND {
  return BACKENDS.get(rxdb) ?? BROWSER_BACKEND;
}

export function locationGuardOf(rxdb: RxDB): DesktopLocationGuard {
  const guard = LOCATIONS.get(rxdb);
  if (!guard) throw new Error('这个 RxDB 实例不是 createDesktopDatabase 建的，没有活动存储守卫');
  return guard;
}

export interface DesktopDatabaseOptions {
  readonly location?: DesktopDataLocation;
  readonly inWorker?: boolean;
  readonly browserSqlite?: BrowserSqliteStartup;
  readonly selectionStorage?: Pick<DataSelectionStorage, 'getItem'>;
  readonly native?: DesktopNativeBackend;
}

/** 桌面库的写前守卫；只有 {@link createDesktopDatabase} 建出来的库才有。 */
export function schemaGuardOf(rxdb: RxDB): SchemaGuard {
  const guard = GUARDS.get(rxdb);
  if (!guard) throw new Error('这个 RxDB 实例不是 createDesktopDatabase 建的，没有写前守卫');
  return guard;
}

/**
 * 桌面库的跨标签页协调（ADESK-US-105）：独占锁与变更广播。同一个来源的多个标签页各持一条到同一个 OPFS 库文件的连接，
 * 写之前的「读了再写」靠它排队，写完靠它通知别的标签页。只有 {@link createDesktopDatabase} 建出来的库才有。
 */
export function tabSyncOf(rxdb: RxDB): TabSync {
  const tabs = TABS.get(rxdb);
  if (!tabs) throw new Error('这个 RxDB 实例不是 createDesktopDatabase 建的，没有跨标签页协调');
  return tabs;
}

/**
 * 桌面的本地库：系统设置、磁盘目录树与各内置应用的数据都在这里；文件体交给同一运行时的 storage 后端。
 * 返回已 `init()`、尚未连接的实例，由 {@link DesktopData} 连接并写入初始数据。
 */
export function createDesktopDatabase(baseHref: string, options: DesktopDatabaseOptions = {}): RxDB {
  const guard = new SchemaGuard();
  const location = new DesktopLocationGuard(options.selectionStorage, options.location);
  const backend = options.native ?? BROWSER_BACKEND;
  const rxdb = new RxDB({
    dbName: location.location.databaseName,
    context: { userId: USER_PROFILE.shortName },
    entities: [...DESKTOP_ENTITIES],
    sync: { local: { adapter: backend.name }, type: SyncType.None }
  });
  rxdb.use(rxDBPluginTree).use(rxDBPluginStorage, {
    rootDir: location.location.filesRoot,
    ...(backend.kind === 'tauri' ? { filesystem: backend.filesystem } : {})
  });
  if (backend.kind === 'tauri') {
    BACKENDS.set(rxdb, backend);
    rxdb.adapter(backend.name, db => backend.adapter(db, guard, location));
  } else {
    rxdb.adapter(backend.name, async db => {
      const [{ DesktopSqliteAdapter }, sqliteOptions] = await (options.browserSqlite ??
        Promise.all([loadDesktopSqlite(), localOptions(baseHref, options)]));
      return new DesktopSqliteAdapter(db, sqliteOptions, guard, location);
    });
  }
  GUARDS.set(rxdb, guard);
  LOCATIONS.set(rxdb, location);
  TABS.set(rxdb, new TabSync());
  rxdb.init();
  if (import.meta.env.DEV) {
    void import('@aiao/rxdb-devtools').then(({ getDevToolsConnector }) => {
      getDevToolsConnector().init(rxdb, getEntityMetadata);
    });
  }
  return rxdb;
}

let desktopDatabase: RxDB | undefined;

/**
 * 页面级单例：provideRxDB 与 provideI18n 的工厂都要拿同一个库实例（i18n 实体必须与桌面实体一起
 * 在 RxDB.init 前注册，两份工厂各自建库会造成实体清单不一致）。首次调用建库，之后原样返回。
 */
export function getDesktopDatabase(baseHref: string, options: DesktopDatabaseOptions = {}): RxDB {
  desktopDatabase ??= createDesktopDatabase(baseHref, options);
  return desktopDatabase;
}
