import { EntityType, getEntityMetadata } from '@aiao/rxdb';

import { SchemaProbe } from './schema-version';
import { SystemPreference } from './system-preference.entity';

/** 探测库需要的最小只读面；真实现包着 sqlite 适配器（`desktop-sqlite.ts` 的 `adapterInspector`），单测里换成假的。 */
export interface SchemaInspector {
  /** 实体对应的物理表名。 */
  tableName(entity: EntityType): string;
  /** 批量读取存在的物理表及其列。 */
  columnsByTable(tables: readonly string[]): Promise<ReadonlyMap<string, ReadonlySet<string>>>;
  /** 读版本记录那一行的值；没有这一行时为 `undefined`。 */
  readRecord(): Promise<unknown>;
}

/** 实体声明里会落成物理列的名字。 */
export function expectedColumns(entity: EntityType): string[] {
  return [...getEntityMetadata(entity).propertyMap.values()].map(property => property.columnName);
}

/**
 * 探测库的现状：系统偏好表在不在、版本记录是什么、实体的表与列缺了哪些。**只读**，
 * 在 `RxDB.connect()` 之前跑——连接会静默补建缺失的表，等它补完就分不出「新增实体」和「缺表损坏」了。
 *
 * @param inspector 只读探测面
 * @param entities 要核对的实体（桌面自己登记的那些）
 */
export async function probeSchema(inspector: SchemaInspector, entities: readonly EntityType[]): Promise<SchemaProbe> {
  const preference = inspector.tableName(SystemPreference);
  const tables = entities.map(entity => ({ entity, name: inspector.tableName(entity) }));
  const names = [...new Set([preference, ...tables.map(({ name }) => name)])];
  const catalog = await inspector.columnsByTable(names);
  if (!catalog.has(preference)) return { hasPreferenceTable: false, recordValue: undefined, missing: [] };
  const recordValue = await inspector.readRecord();
  const missing = tables.flatMap(({ entity, name }) => missingColumns(entity, name, catalog.get(name)));
  return { hasPreferenceTable: true, recordValue, missing };
}

function missingColumns(entity: EntityType, table: string, present?: ReadonlySet<string>): string[] {
  if (!present) return [table];
  return expectedColumns(entity)
    .filter(column => !present.has(column))
    .map(column => `${table}.${column}`);
}
