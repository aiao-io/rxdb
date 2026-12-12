import type { RxDB } from '@aiao/rxdb';
import type { RxDBAdapterSqliteBase } from '@aiao/rxdb-adapter-sqlite-core';

import { SCHEMA_RECORD_KEY, runUpgrade } from './schema-version';
import { SystemPreference } from './system-preference.entity';

/** 只取某个键的那一行。 */
export const keyIs = (key: string) => ({
  combinator: 'and' as const,
  rules: [{ field: 'key' as const, operator: '=' as const, value: key }]
});

/** 版本记录与已有实体的迁移在同一个事务里提交。 */
export async function migrateDesktopSchema(rxdb: RxDB, adapter: RxDBAdapterSqliteBase, from: number): Promise<void> {
  await adapter.transaction(async executor => {
    const repository = executor.getRepository(SystemPreference);
    await runUpgrade(from, {
      execute: (sql, bindings) => executor.query(sql, bindings),
      getRepository: entity => executor.getRepository(entity),
      writeRecord: async record => {
        const existing = (await repository.find({ where: keyIs(SCHEMA_RECORD_KEY), limit: 1 }))[0];
        if (existing) await repository.update(existing, { value: record });
        else
          await repository.create(
            rxdb.entityManager.instantiate(SystemPreference, { key: SCHEMA_RECORD_KEY, value: record })
          );
      }
    });
  });
}
