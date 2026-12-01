import { Window } from 'happy-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ChangeSet, Records } from '../model.js';
import { assetSchema } from '../schema.testing.js';
import { changeTable, diffTable } from './diff-table.js';

beforeEach(() => {
  vi.stubGlobal('document', new Window().document);
});
afterEach(() => {
  vi.unstubAllGlobals();
});
/** 每一行的「变更类型」与「记录」两列。 */
const heads = (table: HTMLElement) =>
  [...table.querySelectorAll('tbody tr')].map(row => [...row.children].slice(0, 2).map(cell => cell.textContent));
const category = (name: string) => ({ entity: 'AssetCategory', fields: { name } });

describe('差异表与提交变更表：记录标识是原型成员名', () => {
  it('提交变更表：被删记录不在整份记录里时，按变更自身取名称，不会读到原型上的函数', () => {
    const removed: ChangeSet = {
      namespace: 'assets',
      entity: 'AssetCategory',
      entityId: 'toString',
      operation: 'delete',
      patch: null,
      inversePatch: { name: '办公设备' }
    };
    expect(heads(changeTable([removed], assetSchema, {}))).toEqual([['删除', '办公设备']]);
  });
  it('差异表：只在一边出现的 toString、valueOf 记录照常判为新增或删除', () => {
    const before: Records = { valueOf: category('旧分类') };
    const after: Records = { toString: category('新分类') };
    expect(heads(diffTable(before, after, assetSchema))).toEqual([
      ['新增', '新分类'],
      ['删除', '旧分类']
    ]);
  });
});
