import { getEntityMetadata, type EntityType, type RxDB } from '@aiao/rxdb';
import { firstValueFrom } from 'rxjs';
import { demand, type Records, type SchemaManifest, type Value } from '../model.js';
import { maxChanges } from '../records.js';
import { assertRecordsFit, schemaModel, type RecordField } from '../schema.js';
import { tx } from './translate.js';

/** 本机数据里读出的、可以导入工作台的记录（ADMIN-US-239）。 */
export interface LocalRecords {
  /** 属于工作台数据模式清单的实体的记录（原记录标识） */
  readonly records: Records;
  /** 本机数据里有记录、工作台里没有因而不导入的实体与条数，按实体名排序 */
  readonly skipped: readonly { readonly entity: string; readonly count: number }[];
}

/**
 * 仅在用户明确预览导入时连接匿名库，读取属于工作区数据模式清单的实体，保留原记录标识与关系，不写入原库。
 * 每条记录只取清单里的记录字段（普通属性与单值关联的外键），清单之外的字段不读；日期写成 ISO 时刻文本。清单之外的实体只数条数、
 * 不读记录，列为被跳过的实体。超过单个版本上限（{@link importLimit}）的不拒绝：导入按批写进工作树，推送时超出的部分分批上传。
 * @param entities 匿名库注册的实体类；不在清单里的只数条数。
 * @param schema 当前工作区的数据模式清单。
 */
export async function readAnonymousRecords(
  database: RxDB,
  entities: readonly EntityType[],
  schema: SchemaManifest
): Promise<LocalRecords> {
  const model = schemaModel(schema);
  const everything = { where: { combinator: 'and' as const, rules: [] } };
  const sources: { found: NonNullable<ReturnType<typeof model.entity>>; repository: Repository }[] = [];
  const skipped: { entity: string; count: number }[] = [];
  for (const entity of entities) {
    const repository = database.entityManager.getRepository(entity);
    const found = model.entity(getEntityMetadata(entity).name);
    if (found) sources.push({ found, repository });
    else {
      const count = await firstValueFrom(repository.count(everything));
      if (count) skipped.push({ entity: getEntityMetadata(entity).name, count });
    }
  }
  const records: Records = {};
  for (const { found, repository } of sources) {
    const rows = await firstValueFrom(repository.findAll(everything));
    for (const row of rows) {
      const values = row as unknown as Record<string, unknown>;
      const data = Object.fromEntries(
        found.fields
          .filter(field => values[field.name] !== undefined)
          .map(field => [field.name, serializeValue(field, values[field.name])])
      );
      const id = String(values['id']);
      demand(!Object.hasOwn(records, id), 'conflict', '匿名记录 ID 跨实体重复，无法安全导入');
      records[id] = { entity: found.entity, fields: data };
    }
  }
  assertRecordsFit(schema, records);
  return { records, skipped: skipped.sort((a, b) => a.entity.localeCompare(b.entity)) };
}

/** 匿名库的一个仓储里用到的部分。 */
type Repository = ReturnType<RxDB['entityManager']['getRepository']>;

/**
 * 运行时取值换成记录取值：`Date` 写成 `toISOString()` 的 ISO 时刻文本，其余只接受 JSON 原生类型。
 * 与 sqlite-wasm 的落库形态一致：适配器把 `Date` 按 `toISOString()` 存进 TEXT 列，working-tree 捕获的单元里就是这一串，
 * 只显示日期的字段也不截成 `YYYY-MM-DD`（界面显示时再取日期部分）。
 */
function serializeValue(field: RecordField, value: unknown): Value {
  if (value instanceof Date) {
    demand(!Number.isNaN(value.getTime()), 'invalid', tx('{v0} 日期格式错误', { v0: field.name }));
    return value.toISOString();
  }
  demand(
    value === null || typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean',
    'invalid',
    '字段值格式错误'
  );
  demand(typeof value !== 'number' || Number.isFinite(value), 'invalid', '数字必须有限');
  return value;
}

/**
 * 单个版本的记录数上限（单个提交的变更上限，C02 修订第 ④ 项）：导入不存版本，超过的照常按批写进工作树，预览写明推送时超出的部分
 * 会分批上传（ADMIN-US-229）。
 */
export const importLimit = maxChanges;

/**
 * 匿名记录写进团队库的实体顺序：被单值关联引用的实体排在引用方前面（外键指向的记录先写），同一层按清单顺序。
 * 自引用不算先后依赖（同一实体内的记录按读取顺序写入），自引用的实体按它的其他关联排序，没有其他关联时在第一批；
 * 互相引用成环的实体排不出先后，连同依赖它们的实体一起按清单顺序排在最后。
 */
export function importOrder(schema: SchemaManifest): string[] {
  const entities = schemaModel(schema).entities;
  const placed: string[] = [];
  const targets = (entity: (typeof entities)[number]) =>
    entity.fields.flatMap(field =>
      field.target === undefined || field.target === entity.entity ? [] : [field.target]
    );
  for (let round = 0; round < entities.length; round++) {
    const ready = entities.filter(
      entity => !placed.includes(entity.entity) && targets(entity).every(target => placed.includes(target))
    );
    if (!ready.length) break;
    placed.push(...ready.map(entity => entity.entity));
  }
  return [...placed, ...entities.map(entity => entity.entity).filter(entity => !placed.includes(entity))];
}
