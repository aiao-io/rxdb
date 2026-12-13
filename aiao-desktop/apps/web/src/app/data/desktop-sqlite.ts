import { AiaoRx, EntityType, WorktreeTableSet, getEntityMetadata } from '@aiao/rx';
import { AiaoRxAdapterSqliteBase } from '@aiao/rx-adapter-sqlite-core';
import { AiaoRxAdapterSqlite, SqliteOptions, sqliteGetTableNameByMetadata } from '@aiao/rx-adapter-sqlite-wasm';

import type { DesktopLocationGuard } from './desktop-location-guard';
import type { SchemaGuard } from './schema-guard';
import type { SchemaInspector } from './schema-probe';
import { SCHEMA_RECORD_KEY } from './schema-version';
import { SystemPreference } from './system-preference.entity';

/*
 * sqlite-wasm 适配器的边界（ADESK-US-132 AC15）：适配器连同 sqlite-core 有数百 KB，桌面只经这个模块取用它们。
 * 调用方一律 `await import('./desktop-sqlite')`，不静态导入——这样适配器代码不进首屏静态闭包，
 * 开机画面期间第一次连库时才下载。别的模块要用适配器的值（类、函数），加在这里，不要直接从包里静态导入。
 */

export { AiaoRxAdapterSqlite };

/** 适配器事务的回调类型（取自基类的签名，免得再依赖 sqlite-core 包）。 */
type SqliteTransactionFun = Parameters<AiaoRxAdapterSqlite['transaction']>[0];

/**
 * 桌面的 sqlite-wasm 适配器：每次写库（事务）之前先过 {@link SchemaGuard}。另一个标签页把库升到比本构建更新的
 * schema 之后，这里拒绝写入（ADESK-US-106）；读不受影响。
 */
export class DesktopSqliteAdapter extends AiaoRxAdapterSqlite {
  constructor(
    rx: AiaoRx,
    options: SqliteOptions,
    private readonly guard: SchemaGuard,
    private readonly location: DesktopLocationGuard
  ) {
    super(rx, options);
  }

  override async transaction<T extends SqliteTransactionFun>(
    transactionFun: T,
    transactionLog = true
  ): Promise<Awaited<ReturnType<T>>> {
    return await this.location.write(async () => {
      await this.guard.assertWritable();
      return super.transaction(transactionFun, transactionLog);
    });
  }
}

/**
 * 确认拿到的是 SQLite 适配器（备份、探测与 `PRAGMA` 读取走共有入口）。
 *
 * @param adapter `rx.getAdapter(…)` 的结果
 * @param message 不是 SQLite 适配器时抛出的错误文案（面向用户的由调用方先翻译好）
 */
export function requireSqliteAdapter(adapter: unknown, message: string): AiaoRxAdapterSqliteBase {
  if (!(adapter instanceof AiaoRxAdapterSqliteBase)) throw new Error(message);
  return adapter;
}

const quote = (identifier: string): string => `"${identifier.replaceAll('"', '""')}"`;

/** SQLite 的真探测面：只用适配器的只读入口，不写库。 */
export function adapterInspector(adapter: Pick<AiaoRxAdapterSqliteBase, 'internalQuery'>): SchemaInspector {
  const rows = async (sql: string, bindings: (string | number)[] = []): Promise<unknown[][]> =>
    (await adapter.internalQuery(sql, bindings)).results.flatMap(result => result.rows as unknown[][]);
  const tableName = (entity: EntityType): string =>
    sqliteGetTableNameByMetadata(getEntityMetadata(entity), WorktreeTableSet.MAIN);
  const columnOf = (name: string): string => {
    const property = getEntityMetadata(SystemPreference).propertyMap.get(name);
    if (!property) throw new Error(`SystemPreference 缺少属性 ${name}`);
    return property.columnName;
  };
  return {
    tableName,
    columnsByTable: async tables => {
      if (tables.length === 0) return new Map();
      const catalog = await rows(
        `SELECT entry.name AS table_name, info.name AS column_name FROM main.sqlite_schema AS entry
        LEFT JOIN pragma_table_info(entry.name, 'main') AS info ON 1
        WHERE entry.type = 'table' AND entry.name IN (${tables.map(() => '?').join(', ')})`,
        [...tables]
      );
      const byTable = new Map<string, Set<string>>();
      for (const [name, column] of catalog) {
        const table = String(name);
        const columns = byTable.get(table) ?? new Set<string>();
        if (column !== null) columns.add(String(column));
        byTable.set(table, columns);
      }
      return byTable;
    },
    readRecord: async () => {
      const found = await rows(
        `SELECT ${quote(columnOf('value'))} FROM ${quote(tableName(SystemPreference))} WHERE ${quote(columnOf('key'))} = ? LIMIT 1`,
        [SCHEMA_RECORD_KEY]
      );
      if (found.length === 0) return undefined;
      const raw = found[0][0];
      if (typeof raw !== 'string') return raw;
      /* 值列是 JSON 文本：解析失败的文本原样交给判定，由它归为「无法解析的版本记录」。 */
      const parsed = parseJson(raw);
      return parsed.ok ? parsed.value : raw;
    }
  };
}

function parseJson(text: string): { readonly ok: true; readonly value: unknown } | { readonly ok: false } {
  try {
    return { ok: true, value: JSON.parse(text) as unknown };
  } catch {
    return { ok: false };
  }
}
