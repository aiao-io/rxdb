import { EncryptedConfigurationError, type KeyringRow } from '@aiao/rx-adapter-encrypted';
import { afterEach, describe, expect, it } from 'vitest';
import type { AiaoRxAdapterSqliteBase } from '../../AiaoRxAdapterSqliteBase.js';
import { SqliteCoreKeyringStorage } from '../../keyring/sqlite-core-keyring-storage.js';
import type { SQLiteCompatibleType, SqliteSuccessResult } from '../../sqlite-core.interface.js';
import { createRealSqliteDatabase, type RealSqliteDatabase } from '../fixtures/real-sqlite.js';

interface RecordedQuery {
  sql: string;
  params?: SQLiteCompatibleType[];
}

type QueryHandler = (sql: string, params?: SQLiteCompatibleType[]) => Promise<SqliteSuccessResult>;

const okResult = (sql: string, rows: SQLiteCompatibleType[][] = []): SqliteSuccessResult => ({
  sql,
  rowsAffected: 0,
  elapsed: 0,
  results: [{ columns: [], rows }]
});

const createAdapter = (calls: RecordedQuery[], handler: QueryHandler): AiaoRxAdapterSqliteBase => {
  const query: QueryHandler = (sql, params) => {
    calls.push({ sql, params });
    return handler(sql, params);
  };
  // 建表与旧名护栏在同一个事务里跑：事务执行器的 execute 与裸查询记在同一份调用清单里
  const transaction = (work: (executor: { execute: QueryHandler }) => Promise<unknown>) => work({ execute: query });
  return { internalQuery: query, writeQuery: query, transaction } as unknown as AiaoRxAdapterSqliteBase;
};

/** 真实 SQLite 上的最小适配器替身：读、写、事务都落在同一个库上，事务用 BEGIN / COMMIT 包起来。 */
const createRealAdapter = (db: RealSqliteDatabase): AiaoRxAdapterSqliteBase => {
  const query: QueryHandler = async (sql, params = []) => okResult(sql, db.all(sql, params) as SQLiteCompatibleType[][]);
  const transaction = async (work: (executor: { execute: QueryHandler }) => Promise<unknown>) => {
    db.exec('BEGIN;');
    try {
      const result = await work({ execute: query });
      db.exec('COMMIT;');
      return result;
    } catch (error) {
      db.exec('ROLLBACK;');
      throw error;
    }
  };
  return { internalQuery: query, writeQuery: query, transaction } as unknown as AiaoRxAdapterSqliteBase;
};

const KEYRING_DDL = (table: string) =>
  `CREATE TABLE ${table} (id TEXT PRIMARY KEY, createdAt INTEGER NOT NULL, kdf TEXT NOT NULL, salt TEXT NOT NULL, kid TEXT NOT NULL, verifier TEXT NOT NULL);`;

const tableNames = (db: RealSqliteDatabase): string[] =>
  db.all(`SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name`).map(row => String(row[0]));

const singletonRow: KeyringRow = {
  id: 'singleton',
  createdAt: 1735689600000,
  kdf: 'pbkdf2-sha256-600000',
  salt: 'salt-b64',
  kid: 'kid-b64',
  verifier: 'verifier-envelope'
};

describe('SqliteCoreKeyringStorage', () => {
  it('readSingleton 首次访问先建表，空表返回 null', async () => {
    const calls: RecordedQuery[] = [];
    const storage = new SqliteCoreKeyringStorage(createAdapter(calls, async sql => okResult(sql)));

    const row = await storage.readSingleton();

    expect(row).toBeNull();
    expect(calls).toHaveLength(3);
    // 建表之前先问目录：改名之前的旧名密钥环在不在（在就先收拢，永不在它还在的时候建现名表）
    expect(calls[0].sql).toContain('sqlite_master');
    expect(calls[0].params).toEqual(['rxdb_db_keyring', 'rx_db_keyring']);
    expect(calls[1].sql).toContain('CREATE TABLE IF NOT EXISTS rx_db_keyring');
    expect(calls[2].sql).toContain(`SELECT id, createdAt, kdf, salt, kid, verifier FROM rx_db_keyring`);
  });

  it('readSingleton 在结果集缺失时回退为空行并返回 null', async () => {
    const calls: RecordedQuery[] = [];
    const storage = new SqliteCoreKeyringStorage(
      createAdapter(calls, async sql => ({ sql, rowsAffected: 0, elapsed: 0, results: [] }))
    );

    await expect(storage.readSingleton()).resolves.toBeNull();
  });

  it('readSingleton 将行数据映射为 KeyringRow 并做类型规范化', async () => {
    const calls: RecordedQuery[] = [];
    const storage = new SqliteCoreKeyringStorage(
      createAdapter(calls, async sql => {
        if (sql.startsWith('SELECT')) {
          return okResult(sql, [
            ['singleton', '1735689600000', 'pbkdf2-sha256-600000', 'salt-b64', 'kid-b64', 'verifier-envelope']
          ]);
        }
        return okResult(sql);
      })
    );

    const row = await storage.readSingleton();

    expect(row).toEqual(singletonRow);
    expect(row?.createdAt).toBeTypeOf('number');
  });

  it('建表只执行一次，后续调用直接复用', async () => {
    const calls: RecordedQuery[] = [];
    const storage = new SqliteCoreKeyringStorage(createAdapter(calls, async sql => okResult(sql)));

    await storage.readSingleton();
    await storage.readSingleton();

    const createCalls = calls.filter(call => call.sql.includes('CREATE TABLE IF NOT EXISTS rx_db_keyring'));
    expect(createCalls).toHaveLength(1);
  });

  it('writeSingleton 以参数化 INSERT 落盘单例行', async () => {
    const calls: RecordedQuery[] = [];
    const storage = new SqliteCoreKeyringStorage(createAdapter(calls, async sql => okResult(sql)));

    await storage.writeSingleton(singletonRow);

    const insertCall = calls.find(call => call.sql.startsWith('INSERT OR FAIL INTO rx_db_keyring'));
    expect(insertCall).toBeDefined();
    expect(insertCall?.params).toEqual([
      'singleton',
      1735689600000,
      'pbkdf2-sha256-600000',
      'salt-b64',
      'kid-b64',
      'verifier-envelope'
    ]);
  });

  it('writeSingleton 冲突时包装为 keyring_singleton_conflict 错误并保留 cause', async () => {
    const calls: RecordedQuery[] = [];
    const conflict = new Error('UNIQUE constraint failed');
    const storage = new SqliteCoreKeyringStorage(
      createAdapter(calls, async sql => {
        if (sql.startsWith('INSERT OR FAIL')) throw conflict;
        return okResult(sql);
      })
    );

    const error = await storage.writeSingleton(singletonRow).catch((err: unknown) => err);

    expect(error).toBeInstanceOf(EncryptedConfigurationError);
    expect(error).toMatchObject({ code: 'keyring_singleton_conflict', cause: conflict });
  });

  // 改名之前的库里密钥环叫旧名（夹具里的旧名是迁移输入，故意写成字面量）。读空即被当成「还没有密钥环」，
  // 解锁时会用新盐另起一个、旧密文从此解不开：读路径必须先把旧表收拢过来再读。
  describe('旧名密钥环护栏（真实 SQLite）', () => {
    const databases: RealSqliteDatabase[] = [];

    afterEach(() => {
      for (const db of databases.splice(0)) db.close();
    });

    const open = async (sql: string): Promise<RealSqliteDatabase> => {
      const db = await createRealSqliteDatabase();
      databases.push(db);
      db.exec(sql);
      return db;
    };

    it('只有旧名表：先改名再读，读出旧单例行，永不另建现名空表', async () => {
      const db = await open(
        `${KEYRING_DDL('rxdb_db_keyring')} INSERT INTO rxdb_db_keyring VALUES ('singleton', 1735689600000, 'pbkdf2-sha256-600000', 'salt-b64', 'kid-b64', 'verifier-envelope');`
      );
      const storage = new SqliteCoreKeyringStorage(createRealAdapter(db));

      await expect(storage.readSingleton()).resolves.toEqual(singletonRow);
      expect(tableNames(db)).toEqual(['rx_db_keyring']);
    });

    it('新旧两张都有单例行：报 keyring_singleton_conflict，不替人挑，两张都不动', async () => {
      const row = `('singleton', 1, 'pbkdf2-sha256-600000', 'salt', 'kid', 'verifier')`;
      const db = await open(
        `${KEYRING_DDL('rxdb_db_keyring')} INSERT INTO rxdb_db_keyring VALUES ${row}; ` +
          `${KEYRING_DDL('rx_db_keyring')} INSERT INTO rx_db_keyring VALUES ${row};`
      );
      const storage = new SqliteCoreKeyringStorage(createRealAdapter(db));

      const error = await storage.readSingleton().catch((err: unknown) => err);

      expect(error).toBeInstanceOf(EncryptedConfigurationError);
      expect(error).toMatchObject({ code: 'keyring_singleton_conflict' });
      expect(tableNames(db)).toEqual(['rx_db_keyring', 'rxdb_db_keyring']);
    });

    it('没有旧名表：照常建现名表', async () => {
      const db = await open('SELECT 1;');
      const storage = new SqliteCoreKeyringStorage(createRealAdapter(db));

      await expect(storage.readSingleton()).resolves.toBeNull();
      expect(tableNames(db)).toEqual(['rx_db_keyring']);
    });
  });
});
