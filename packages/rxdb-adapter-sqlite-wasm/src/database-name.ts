/**
 * @fileoverview 库名在各 VFS 下的长度上限（US-237；根 roadmap「零散收尾项」第 6 条）。
 */
import { RxDBAdapterSqliteError } from '@aiao/rxdb-adapter-sqlite-core';
import type { SupportVFS } from './sqlite.interface.js';

/**
 * idb VFS 下库名（`rxdb.config.dbName`，含 `@0_1` 后缀）的 UTF-8 字节上限。
 *
 * @remarks
 * idb VFS 把库存成 `<库名>.sqlite.db`；SQLite 打开时要给回滚日志的 `-journal` 后缀留位置，连同它不能超过 VFS 的 64 字节路径上限，
 * 所以库名至多 46 字节（在真实浏览器里量过：46 字节能打开，47 字节 `sqlite3_open_v2` 只报打不开）。
 * 按身份派生库名时把它交给 `getRxDBIdentityDatabaseName` 的 `maxBytes`，在算名字时就报清楚。
 */
export const SQLITE_WASM_IDB_MAX_DATABASE_NAME_BYTES = 46;

/**
 * 连接之前按 VFS 校验库名长度：超限时报明确的错误，而不是让 `sqlite3_open_v2` 报不透明的失败。
 *
 * @param dbName - 适配器的库名（`rxdb.config.dbName`）
 * @param vfs - 选用的 VFS；只有量过上限的 idb 校验
 * @throws {@link RxDBAdapterSqliteError} idb VFS 下 UTF-8 字节数超过 {@link SQLITE_WASM_IDB_MAX_DATABASE_NAME_BYTES}
 */
export const assertSqliteWasmDatabaseName = (dbName: string, vfs: SupportVFS): void => {
  if (vfs !== 'idb') return;
  const byteLength = new TextEncoder().encode(dbName).byteLength;
  if (byteLength <= SQLITE_WASM_IDB_MAX_DATABASE_NAME_BYTES) return;
  throw new RxDBAdapterSqliteError(
    `sqlite-wasm database name exceeds the idb VFS path limit: actual=${byteLength} bytes, ` +
      `maximum=${SQLITE_WASM_IDB_MAX_DATABASE_NAME_BYTES} bytes, dbName=${JSON.stringify(dbName)}. ` +
      'The idb VFS stores the database as <dbName>.sqlite.db and SQLite reserves room for the -journal suffix.'
  );
};
