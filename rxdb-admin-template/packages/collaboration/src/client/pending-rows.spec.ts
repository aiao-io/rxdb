import { describe, expect, it } from 'vitest';
import { foldPending, type PendingUnit } from './pending-rows.js';

const unit = (
  entityId: string,
  operation: PendingUnit['operation'],
  patch: Record<string, unknown> | null,
  inversePatch: Record<string, unknown> | null,
  entity = 'Asset'
): PendingUnit => ({ namespace: 'public', entity, entityId, operation, patch, inversePatch });

describe('待推送清单的折叠（ADMIN-US-229、C07）', () => {
  it('一条记录一行，按实体与记录标识排序；新增、修改、删除各自带改前与改后', () => {
    const rows = foldPending([
      unit('b', 'update', { price: 2 }, { price: 1 }),
      unit('a', 'insert', { name: '新的', price: 3 }, null),
      unit('c', 'delete', null, { name: '旧的', price: 4 }, 'AssetCategory')
    ]);
    expect(rows.map(row => [row.entity, row.recordId, row.operation])).toEqual([
      ['Asset', 'a', 'insert'],
      ['Asset', 'b', 'update'],
      ['AssetCategory', 'c', 'delete']
    ]);
    expect(rows[0]).toMatchObject({ before: null, after: { name: '新的', price: 3 }, fields: ['name', 'price'] });
    expect(rows[1]).toMatchObject({ before: { price: 1 }, after: { price: 2 }, fields: ['price'], unchanged: false });
    expect(rows[2]).toMatchObject({ before: { name: '旧的', price: 4 }, after: null });
  });

  it('同一条记录的多处变更合成一行：改前取最早的值，改后取最新的值', () => {
    const [row] = foldPending([
      unit('a', 'update', { price: 2 }, { price: 1 }),
      unit('a', 'update', { price: 3, name: '新名' }, { price: 2, name: '旧名' })
    ]);
    expect(row).toMatchObject({
      operation: 'update',
      before: { price: 1, name: '旧名' },
      after: { price: 3, name: '新名' }
    });
  });

  it('字段改回原值：仍占一行，标明没有字段差异', () => {
    const [row] = foldPending([
      unit('a', 'update', { price: 2 }, { price: 1 }),
      unit('a', 'update', { price: 1 }, { price: 2 })
    ]);
    expect(row).toMatchObject({ operation: 'update', fields: [], unchanged: true });
  });

  it('版本里新增、工作树里又删除：一行「新增后删除」，改前改后都为空', () => {
    const [row] = foldPending([unit('a', 'insert', { name: 'x' }, null), unit('a', 'delete', null, { name: 'x' })]);
    expect(row).toMatchObject({ operation: 'insert-delete', before: null, after: null });
  });

  it('版本里删除、工作树里又以同一标识新增：一行「修改」，改前取删除前的值、改后取新值', () => {
    const [row] = foldPending([
      unit('a', 'delete', null, { name: '删除前', price: 1 }),
      unit('a', 'insert', { name: '新增后', price: 1 }, null)
    ]);
    expect(row).toMatchObject({
      operation: 'update',
      before: { name: '删除前', price: 1 },
      after: { name: '新增后', price: 1 },
      fields: ['name']
    });
  });
});
