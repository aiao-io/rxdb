/**
 * @fileoverview BOM 插件测试装配：wa-sqlite 与 pglite 双后端各建一个已装插件的 AiaoRx。
 */

import {
  AiaoRx,
  EntityType,
  SyncType,
  type AdapterRepositoryConstructor,
  type EntityStorageOverride,
  type IAiaoRxAdapter,
  type MigrationType,
  type RawQueryResult,
  type TransactionFun
} from '@aiao/rx';
import { AiaoRxAdapterPGlite, PGliteRepository } from '@aiao/rx-adapter-pglite';
import { AiaoRxAdapterWaSqlite, SqliteRepository, type WaSqliteOptions } from '@aiao/rx-adapter-wa-sqlite';
import { BOM_ENTITIES, BomItem } from '../entities.js';
import { aiaoRxPluginBom } from '../plugin.js';
import { loadHistory } from '../resolve/history-loader.js';
import { asyncWasmPath } from './wa-sqlite-wasm.js';

export type BomTestBackend = 'wa-sqlite' | 'pglite';

/** 两个真实后端共有的测试门面，保留事务结果推断与本地备份能力。 */
export interface BomTestAdapter
  extends
    Pick<AiaoRxAdapterPGlite, 'backup' | 'checkEntityConstraints' | 'mergeChanges'>,
    Pick<IAiaoRxAdapter, 'getRepository'> {
  readonly name: string;
  readonly rx: AiaoRx;
  transaction<T extends TransactionFun>(fun: T, transactionLog?: boolean): Promise<Awaited<ReturnType<T>>>;
  bootstrapTransaction<T extends TransactionFun>(fun: T, transactionLog?: boolean): Promise<Awaited<ReturnType<T>>>;
  rawQuery(sql: string, params?: unknown[]): Promise<RawQueryResult>;
}

/** 建一个已连接、已装 BOM 插件与全部 BOM 实体的数据库。 */
export const createBomTestAdapter = async (
  backend: BomTestBackend,
  entities: readonly EntityType[] = BOM_ENTITIES,
  options: {
    dbName?: string;
    persistent?: boolean;
    migrations?: MigrationType[];
    entityStorage?: readonly EntityStorageOverride[];
    configure?: (db: AiaoRx) => void;
    deferConnect?: boolean;
  } = {}
): Promise<BomTestAdapter> => {
  // 固定 dbName 用于「两个连接同一份存储」的快照一致性场景；persistent 走 IDBBatchAtomicVFS
  // （按名共享），memory 走 MemoryAsyncVFS（按实例独立）
  const dbName = options.dbName ?? `bom-test-${backend}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const rx = new AiaoRx({
    dbName,
    migrations: options.migrations,
    entityStorage: options.entityStorage,
    entities: [...entities],
    sync: { local: { adapter: backend }, type: SyncType.None }
  });
  rx.use(aiaoRxPluginBom);
  options.configure?.(rx);
  let adapter: BomTestAdapter;
  rx.adapter(backend, db => {
    if (backend === 'wa-sqlite') {
      const sqlite = new AiaoRxAdapterWaSqlite(db, {
        vfs: options.persistent ? 'IDBBatchAtomicVFS' : 'MemoryAsyncVFS',
        async: true,
        worker: false,
        wasmPath: asyncWasmPath,
        batchTimeout: 1,
        repositories: { BomRepository: SqliteRepository } as unknown as WaSqliteOptions['repositories']
      });
      adapter = sqlite;
      return sqlite;
    }
    const postgres = new AiaoRxAdapterPGlite(db, {
      store: options.persistent ? 'idb' : 'memory',
      repositories: { BomRepository: PGliteRepository as unknown as AdapterRepositoryConstructor<AiaoRxAdapterPGlite> }
    });
    adapter = postgres;
    return postgres;
  });
  if (options.deferConnect) {
    await rx.getAdapter(backend);
    return adapter!;
  }
  try {
    await rx.connect(backend);
  } catch (failure) {
    await rx.disconnectAll();
    throw failure;
  }
  return adapter!;
};

/** 断开并释放测试数据库。 */
export const disposeBomTestAdapter = async (adapter: BomTestAdapter): Promise<void> => {
  await adapter.rx.disconnectAll();
};

export { aiaoRxPluginBom };

// -----------------------------------------------------[ 数量展开 fixture ]

/** 数量展开的一张头（含头数量语义与发生项）。 */
export interface QuantityFixtureHeader {
  item: BomItem;
  defaultPhantom?: boolean;
  baseUom?: string;
  baseQty?: string;
  assemblyScrap?: string;
  assemblyScrapConvention?: 'additive' | 'yield';
  occurrences: {
    child: BomItem;
    qty?: string | null;
    qtyFormula?: string | null;
    isFixedQty?: boolean;
    uom?: string;
    componentScrap?: string;
    componentScrapConvention?: 'additive' | 'yield';
    componentScrapFixed?: string;
    uomConversion?: string | null;
    phantomOverride?: boolean | null;
    tierGroupNo?: string | null;
    lotsizeFrom?: string | null;
    lotsizeTo?: string | null;
  }[];
}

/**
 * 经 loadHistory 一次事务装载一层数量结构（全部已发布修订与头）。
 * 同一子件可出现在多条边里，修订按去重后的物料建。
 */
export const buildQuantityFixture = async (
  adapter: BomTestAdapter,
  headers: QuantityFixtureHeader[],
  options: { bomType?: 'ebom' | 'mbom' | 'sales'; orgId?: string; asOf?: string } = {}
): Promise<void> => {
  const day = (iso: string): Date => new Date(`${iso}T00:00:00.000Z`);
  const allItems = [
    ...new Set(headers.flatMap(header => [header.item, ...header.occurrences.map(occurrence => occurrence.child)]))
  ];
  await loadHistory(adapter, {
    batchNo: `batch-${Math.random().toString(36).slice(2, 10)}`,
    revisions: allItems.map(item => ({
      itemId: item.id,
      revisionNo: 'A',
      effectiveFrom: day(options.asOf ?? '2020-01-01'),
      defaultPhantom: headers.find(header => header.item === item)?.defaultPhantom ?? false
    })),
    headers: headers.map(header => ({
      revisionIndex: allItems.indexOf(header.item),
      bomType: options.bomType ?? 'ebom',
      orgId: options.orgId ?? 'org-x',
      baseUom: header.baseUom,
      baseQty: header.baseQty,
      assemblyScrap: header.assemblyScrap,
      assemblyScrapConvention: header.assemblyScrapConvention,
      lines: header.occurrences.map((occurrence, index) => ({
        lineNo: 10 + index,
        occurrences: [
          {
            childItemId: occurrence.child.id,
            qty: occurrence.qtyFormula ? null : (occurrence.qty ?? '1'),
            qtyFormula: occurrence.qtyFormula ?? null,
            formulaGrammarVersion: occurrence.qtyFormula ? '1' : null,
            isFixedQty: occurrence.isFixedQty ?? false,
            uom: occurrence.uom ?? 'pcs',
            componentScrap: occurrence.componentScrap ?? '0',
            componentScrapConvention: occurrence.componentScrapConvention ?? 'additive',
            componentScrapFixed: occurrence.componentScrapFixed ?? '0',
            uomConversion: occurrence.uomConversion ?? null,
            phantomOverride: occurrence.phantomOverride ?? null,
            tierGroupNo: occurrence.tierGroupNo ?? null,
            lotsizeFrom: occurrence.lotsizeFrom ?? null,
            lotsizeTo: occurrence.lotsizeTo ?? null,
            effectiveFrom: day(options.asOf ?? '2020-01-01')
          }
        ]
      }))
    }))
  });
};

// -----------------------------------------------------[ 引入 BOM 之前的旧库 ]

/** 建一个不装 BOM 插件、不含任何 BOM 实体的持久库并关闭，模拟引入 BOM 之前的应用版本。 */
export const createPlainPersistentDatabase = async (backend: BomTestBackend, dbName: string): Promise<void> => {
  const rx = new AiaoRx({ dbName, entities: [], sync: { local: { adapter: backend }, type: SyncType.None } });
  rx.adapter(backend, db =>
    backend === 'wa-sqlite' ?
      new AiaoRxAdapterWaSqlite(db, {
        vfs: 'IDBBatchAtomicVFS',
        async: true,
        worker: false,
        wasmPath: asyncWasmPath,
        batchTimeout: 1
      })
    : new AiaoRxAdapterPGlite(db, { store: 'idb' })
  );
  try {
    await rx.connect(backend);
  } finally {
    await rx.disconnectAll();
  }
};
