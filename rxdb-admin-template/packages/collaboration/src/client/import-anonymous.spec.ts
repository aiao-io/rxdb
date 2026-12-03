import type { EntityType, RxDB } from '@aiao/rxdb';
import { of } from 'rxjs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { SchemaManifest } from '../model.js';
import { assetSchema } from '../schema.testing.js';
import { importLimit, importOrder, readAnonymousRecords } from './import-anonymous.js';
import { useTranslation } from './translate.js';
// 只替换实体元数据的读取（测试用的空类没有装饰器），清单解析仍用平台的真实实现
vi.mock('@aiao/rxdb', async importOriginal => ({
  ...(await importOriginal<typeof import('@aiao/rxdb')>()),
  getEntityMetadata: (entity: { name: string }) => ({ name: entity.name })
}));
class AssetCategory {}
class Asset {}
class Unrelated {}
/** 假的匿名库：每个实体的行，行数默认就是行的条数，`counts` 可以单独给（模拟一张很大的表）。 */
function database(rows: Map<unknown, Record<string, unknown>[]>, counts = new Map<unknown, number>()) {
  const findAll = vi.fn((entity: unknown) => of(rows.get(entity) ?? []));
  const getRepository = vi.fn(entity => ({
    findAll: () => findAll(entity),
    count: () => of(counts.get(entity) ?? rows.get(entity)?.length ?? 0)
  }));
  return { database: { entityManager: { getRepository } } as unknown as RxDB, getRepository, findAll };
}
/** 资产清单里给 `entity` 加一条指向 `target` 的单值关联（外键字段 `<name>Id`），关联描述照抄资产的「分类」。 */
function withRelation(schema: SchemaManifest, entity: string, name: string, target: string): SchemaManifest {
  const copy = structuredClone(schema) as unknown as {
    entities: { entity: string; fields: Record<string, unknown>[] }[];
  };
  const template = copy.entities
    .find(item => item.entity === 'Asset')!
    .fields.find(field => field['field'] === 'category')!;
  copy.entities
    .find(item => item.entity === entity)!
    .fields.push({
      ...template,
      field: name,
      relation: { ...(template['relation'] as object), entity: target, writeField: `${name}Id` }
    });
  return copy as unknown as SchemaManifest;
}
const reverseManifest = (schema: SchemaManifest): SchemaManifest => ({
  ...schema,
  entities: [...schema.entities].reverse()
});
afterEach(() => {
  useTranslation(undefined);
});
describe('explicit anonymous import boundary', () => {
  it('copies only known fields and original identifiers without touching source rows or unrelated entities', async () => {
    const original = { id: 'category', name: 'Local', localOnly: 'keep' };
    const { database: source, getRepository } = database(new Map([[AssetCategory, [original]]]));
    const result = await readAnonymousRecords(source, [AssetCategory, Unrelated] as EntityType[], assetSchema);
    // 清单之外的实体没有记录：不列为被跳过
    expect(result).toEqual({
      records: { category: { entity: 'AssetCategory', fields: { name: 'Local' } } },
      skipped: []
    });
    expect(original).toEqual({ id: 'category', name: 'Local', localOnly: 'keep' });
    expect(getRepository).toHaveBeenCalledTimes(2);
  });
  it('rejects cross-entity identifier collisions instead of silently replacing a source record', async () => {
    const { database: source } = database(
      new Map<unknown, Record<string, unknown>[]>([
        [AssetCategory, [{ id: 'same', name: 'Category' }]],
        [Asset, [{ id: 'same', name: 'Asset', status: 'active' }]]
      ])
    );
    await expect(
      readAnonymousRecords(source, [AssetCategory, Asset] as EntityType[], assetSchema)
    ).rejects.toMatchObject({
      code: 'conflict'
    });
  });
  it('serializes runtime Date values in the stored form of sqlite-wasm: the toISOString() instant, even for date-only fields', async () => {
    const { database: source } = database(
      new Map([[Asset, [{ id: 'asset', name: 'Asset', purchaseDate: new Date('2026-11-16T12:34:56.000Z') }]]])
    );
    await expect(readAnonymousRecords(source, [Asset] as EntityType[], assetSchema)).resolves.toEqual({
      records: { asset: { entity: 'Asset', fields: { name: 'Asset', purchaseDate: '2026-11-16T12:34:56.000Z' } } },
      skipped: []
    });
  });
  it('reports an invalid runtime Date by field through the translation catalog', async () => {
    const { database: source } = database(
      new Map([[Asset, [{ id: 'asset', name: 'Asset', purchaseDate: new Date('not a date') }]]])
    );
    const read = () => readAnonymousRecords(source, [Asset] as EntityType[], assetSchema);
    await expect(read()).rejects.toMatchObject({ code: 'invalid', message: 'purchaseDate 日期格式错误' });
    useTranslation((key, values) => `${key}|${values['v0']}`);
    await expect(read()).rejects.toMatchObject({ message: 'collaboration.{v0} 日期格式错误|purchaseDate' });
  });
  it('rejects field values that are not JSON scalars instead of importing them', async () => {
    const { database: source } = database(new Map([[Asset, [{ id: 'asset', name: { nested: true } }]]]));
    await expect(readAnonymousRecords(source, [Asset] as EntityType[], assetSchema)).rejects.toMatchObject({
      code: 'invalid',
      message: '字段值格式错误'
    });
  });
  it('rejects non-finite numbers instead of importing them', async () => {
    for (const purchasePrice of [Number.NaN, Number.POSITIVE_INFINITY]) {
      const { database: source } = database(new Map([[Asset, [{ id: 'asset', name: 'Asset', purchasePrice }]]]));
      await expect(readAnonymousRecords(source, [Asset] as EntityType[], assetSchema)).rejects.toMatchObject({
        code: 'invalid',
        message: '数字必须有限'
      });
    }
  });
  it('超过单个版本上限的不再拒绝（ADMIN-US-239）：照常读出，交给导入分批写入；工作台里没有的实体只数条数、不读记录，列为被跳过', async () => {
    const many = Array.from({ length: 3 }, (_, index) => ({ id: `c${index}`, name: `分类 ${index}` }));
    const { database: source, findAll } = database(
      new Map<unknown, Record<string, unknown>[]>([[AssetCategory, many]]),
      new Map<unknown, number>([
        [AssetCategory, importLimit + 1],
        [Unrelated, 7]
      ])
    );
    const result = await readAnonymousRecords(source, [AssetCategory, Unrelated] as EntityType[], assetSchema);
    expect(Object.keys(result.records)).toEqual(['c0', 'c1', 'c2']);
    expect(result.skipped).toEqual([{ entity: 'Unrelated', count: 7 }]);
    expect(findAll).toHaveBeenCalledTimes(1);
  });
});

describe('导入团队库的写入顺序与上限（ADMIN-US-221）', () => {
  it('被单值关联引用的实体排在引用方前面：资产清单是分类、资产、维护记录，与清单里的顺序无关', () => {
    expect(importOrder(assetSchema)).toEqual(['AssetCategory', 'Asset', 'AssetEvent']);
    const reversed = { ...assetSchema, entities: [...assetSchema.entities].reverse() };
    expect(importOrder(reversed)).toEqual(['AssetCategory', 'Asset', 'AssetEvent']);
  });
  it('自引用不算先后依赖：分类引用自己（上级分类）时仍在第一批，排序与没有自引用时相同', () => {
    const nested = withRelation(assetSchema, 'AssetCategory', 'parent', 'AssetCategory');
    expect(importOrder(nested)).toEqual(['AssetCategory', 'Asset', 'AssetEvent']);
    expect(importOrder(reverseManifest(nested))).toEqual(['AssetCategory', 'Asset', 'AssetEvent']);
  });
  it('互相引用成环的实体排不出先后：排在不成环的实体之后，按清单顺序', () => {
    const cyclic = withRelation(assetSchema, 'Asset', 'lastEvent', 'AssetEvent');
    expect(importOrder(cyclic)).toEqual(['AssetCategory', 'Asset', 'AssetEvent']);
    expect(importOrder(reverseManifest(cyclic))).toEqual(['AssetCategory', 'AssetEvent', 'Asset']);
  });
  it('单个版本的上限是单个提交的变更上限：超过的导入照常写进工作树，推送时超出的部分分批上传（ADMIN-US-229）', () => {
    expect(importLimit).toBe(10000);
  });
});
