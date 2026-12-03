import { describe, expect, it } from 'vitest';
import type { Records } from '../model.js';
import { assetSchema } from '../schema.testing.js';
import { importBatches, importChanges, importCounts, planImport, type ImportChoices } from './import-plan.js';

/** 当前分支上已有的两条记录：「办公」与「电脑」（引用「办公」）。 */
const current: Records = {
  office: { entity: 'AssetCategory', fields: { name: '办公', description: null } },
  laptop: { entity: 'Asset', fields: { name: '电脑', categoryId: 'office', purchasePrice: 100 } }
};

/** 本机数据：一条新分类、一条与当前分支完全相同的「办公」、一条同标识而内容不同的「电脑」，另有一条新资产引用分支上的「办公」。 */
const local = {
  records: {
    spare: { entity: 'AssetCategory', fields: { name: '备件' } },
    office: { entity: 'AssetCategory', fields: { name: '办公' } },
    laptop: { entity: 'Asset', fields: { name: '旧电脑', categoryId: 'office', purchasePrice: 100 } },
    phone: { entity: 'Asset', fields: { name: '手机', categoryId: 'office' } }
  } satisfies Records,
  skipped: [{ entity: 'Note', count: 3 }]
};

describe('从本机数据导入的预览（ADMIN-US-239 步骤三）', () => {
  it('比对当前分支：没有的是新记录，同标识而内容不同的是同标识记录（要选覆盖或跳过），内容完全相同的不列出、不写入；被跳过的实体原样带上', () => {
    const plan = planImport(local, current, assetSchema);
    expect(plan.fresh).toEqual(['spare', 'phone']);
    expect(plan.duplicates).toEqual(['laptop']);
    expect(plan.identical).toBe(1);
    expect(plan.skipped).toEqual([{ entity: 'Note', count: 3 }]);
  });

  it('完整性检查合并当前分支的全部记录再查：引用分支上已有的记录不算缺失；本机数据里引用不存在的记录列为冲突', () => {
    expect(planImport(local, current, assetSchema).checks).toEqual([]);
    const broken = {
      records: { ...local.records, tablet: { entity: 'Asset', fields: { name: '平板', categoryId: 'missing' } } },
      skipped: []
    };
    const checks = planImport(broken, current, assetSchema).checks;
    expect(checks.map(check => [check.recordId, check.field])).toEqual([['tablet', 'categoryId']]);
  });

  it('按实体的条数：新记录加上选了覆盖的同标识记录，按清单里的实体顺序；跳过的不算', () => {
    const plan = planImport(local, current, assetSchema);
    const none: ImportChoices = {};
    expect(importCounts(plan, local.records, assetSchema, none)).toEqual([
      { entity: 'AssetCategory', count: 1 },
      { entity: 'Asset', count: 1 }
    ]);
    expect(importCounts(plan, local.records, assetSchema, { laptop: 'overwrite' })).toEqual([
      { entity: 'AssetCategory', count: 1 },
      { entity: 'Asset', count: 2 }
    ]);
    expect(importCounts(plan, local.records, assetSchema, { laptop: 'skip' })).toEqual([
      { entity: 'AssetCategory', count: 1 },
      { entity: 'Asset', count: 1 }
    ]);
  });

  it('要写的变更：新记录整条新增，选了覆盖的同标识记录只改不同的字段，跳过的不写', () => {
    const plan = planImport(local, current, assetSchema);
    expect(importChanges(plan, local.records, current, { laptop: 'overwrite' })).toEqual([
      { operation: 'insert', entity: 'AssetCategory', id: 'spare', fields: { name: '备件' } },
      { operation: 'insert', entity: 'Asset', id: 'phone', fields: { name: '手机', categoryId: 'office' } },
      { operation: 'update', entity: 'Asset', id: 'laptop', fields: { name: '旧电脑' } }
    ]);
    expect(importChanges(plan, local.records, current, { laptop: 'skip' }).map(change => change.id)).toEqual([
      'spare',
      'phone'
    ]);
  });

  it('按记录数切批（纯函数）：每批至多 size 条，保持原顺序；没有记录时没有批', () => {
    expect(importBatches([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
    expect(importBatches([], 2)).toEqual([]);
  });
});
