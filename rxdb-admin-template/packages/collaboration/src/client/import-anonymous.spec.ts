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
    expect(result).toEqual({ category: { entity: 'AssetCategory', fields: { name: 'Local' } } });
    expect(original).toEqual({ id: 'category', name: 'Local', localOnly: 'keep' });
    expect(getRepository).toHaveBeenCalledTimes(1);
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
      asset: { entity: 'Asset', fields: { name: 'Asset', purchaseDate: '2026-11-16T12:34:56.000Z' } }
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
  it('counts the rows first and refuses an import over the single-commit limit before reading any record', async () => {
    const { database: source, findAll } = database(
      new Map(),
      new Map<unknown, number>([
        [AssetCategory, importLimit],
        [Asset, 1],
        [Unrelated, importLimit]
      ])
    );
    await expect(
      readAnonymousRecords(source, [AssetCategory, Asset, Unrelated] as EntityType[], assetSchema)
    ).rejects.toMatchObject({
      code: 'limit',
      message: `本次 ${importLimit + 1} 条，超过单个版本的上限 ${importLimit} 条：请先在本机数据里分批整理后再导入`
    });
    expect(findAll).not.toHaveBeenCalled();
    // 清单之外的实体不计数：只差一条到上限时照常读取
    const { database: fits, findAll: read } = database(
      new Map(),
      new Map<unknown, number>([
        [AssetCategory, importLimit],
        [Unrelated, importLimit]
      ])
    );
    await expect(readAnonymousRecords(fits, [AssetCategory, Unrelated] as EntityType[], assetSchema)).resolves.toEqual(
      {}
    );
    expect(read).toHaveBeenCalledTimes(1);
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
  it('一次导入的记录数不超过单个提交的变更上限：工作树的一次提交装下全部导入，超过的在预览时拒绝', () => {
    expect(importLimit).toBe(10000);
  });
});
