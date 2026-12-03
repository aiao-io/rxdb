import { Window } from 'happy-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ChangeSet, Records } from '../model.js';
import { assetLabels, assetSchema } from '../schema.testing.js';
import { changeTable, diffTable } from './diff-table.js';
import { useLabels } from './labels.js';

beforeEach(() => {
  vi.stubGlobal('document', new Window().document);
  useLabels(assetLabels);
});
afterEach(() => {
  useLabels(undefined);
  vi.unstubAllGlobals();
});

const category = (name: string, extra: Records[string]['fields'] = {}) => ({
  entity: 'AssetCategory',
  fields: { name, ...extra }
});
const asset = (name: string, fields: Records[string]['fields'] = {}) => ({
  entity: 'Asset',
  fields: { name, ...fields }
});

/** 差异表里的分组：实体、组标题、每条记录（标识、变更类型、首行文字）与它的字段行（字段、标签、两侧取值）。 */
function groups(table: HTMLElement) {
  return [...table.querySelectorAll<HTMLElement>('[data-testid="diff-entity"]')].map(group => ({
    entity: group.dataset['entity'],
    heading: group.querySelector('h3')?.textContent,
    records: [...group.querySelectorAll<HTMLElement>('[data-testid="diff-record"]')].map(record => ({
      id: record.dataset['recordId'],
      kind: record.dataset['changeKind'],
      title: record.querySelector('[data-testid="diff-record-title"]')?.textContent,
      fields: [...record.querySelectorAll<HTMLElement>('[data-testid="diff-field"]')].map(row => [
        row.dataset['field'],
        ...[...row.children].map(cell => cell.textContent)
      ])
    }))
  }));
}
const summary = (table: HTMLElement) => table.querySelector<HTMLElement>('[data-testid="diff-summary"]')!;

describe('差异表（ADMIN-US-255 AC#1）', () => {
  const before: Records = {
    office: category('办公'),
    old: category('旧分类'),
    pc: asset('工作站', { purchasePrice: 100, categoryId: 'office', updatedAt: '2026-01-01T00:00:00.000Z' })
  };
  const after: Records = {
    office: category('办公'),
    fresh: category('新分类'),
    pc: asset('工作站', { purchasePrice: 120, categoryId: 'office', updatedAt: '2026-02-01T00:00:00.000Z' })
  };

  it('按实体分组（清单顺序），组标题是实体显示名与条数；每条记录以记录标题呈现并标明新增、修改或删除；字段用字段标签；系统字段不算修改', () => {
    const table = diffTable(before, after, assetSchema);
    expect(table.dataset['testid']).toBe('diff-table');
    expect(groups(table)).toEqual([
      {
        entity: 'AssetCategory',
        heading: '分类2',
        records: [
          { id: 'old', kind: 'delete', title: '旧分类', fields: [['name', '名称', '旧分类', '（不存在）']] },
          { id: 'fresh', kind: 'insert', title: '新分类', fields: [['name', '名称', '（不存在）', '新分类']] }
        ]
      },
      {
        entity: 'Asset',
        heading: '资产1',
        records: [{ id: 'pc', kind: 'update', title: '工作站', fields: [['purchasePrice', '购入价', '100', '120']] }]
      }
    ]);
  });

  it('顶部写明新增、修改、删除各几条，与各组之和相等；只有系统字段变化的记录不列出、不计数', () => {
    const touched: Records = { ...after, office: category('办公', { updatedAt: '2026-03-01T00:00:00.000Z' }) };
    const table = diffTable(before, touched, assetSchema);
    expect(summary(table).textContent).toBe('新增 1 条 · 修改 1 条 · 删除 1 条');
    expect(summary(table).dataset).toMatchObject({ inserts: '1', updates: '1', deletes: '1' });
    expect(table.querySelector('[data-record-id="office"]')).toBeNull();
  });

  it('表内不出现记录标识、字段的内部名与 JSON；记录标识在默认折叠的技术详情里，展开后才写进页面', () => {
    const table = diffTable(before, after, assetSchema);
    expect(table.textContent).not.toMatch(/fresh|purchasePrice|categoryId|[{}"]/);
    const details = table.querySelector<HTMLDetailsElement>('[data-record-id="pc"] details')!;
    expect(details.open).toBe(false);
    details.open = true;
    details.dispatchEvent(new (details.ownerDocument.defaultView as unknown as typeof globalThis).Event('toggle'));
    expect(details.textContent).toContain('pc');
  });

  it('组内按记录标题排序（数字按大小）；同一实体里标题相同的几条按标识排序加序号', () => {
    const quotes: Records = {
      b: category('报价'),
      a: category('报价'),
      c: category('采购'),
      d: category('采购10'),
      e: category('采购9')
    };
    const titles = groups(diffTable({}, quotes, assetSchema))[0]!.records.map(record => [record.id, record.title]);
    expect(titles).toEqual([
      ['a', '报价（1）'],
      ['b', '报价（2）'],
      ['c', '采购'],
      ['e', '采购9'],
      ['d', '采购10']
    ]);
  });

  it('关联字段显示对方的记录标题；对方不在两份内容里时交调用方的查找函数，仍找不到写「（已删除的记录）」', () => {
    const moved: Records = { ...after, pc: asset('工作站', { categoryId: 'elsewhere' }) };
    const lookup = (id: string) => (id === 'elsewhere' ? category('主干上的分类') : undefined);
    const rows = groups(diffTable(before, moved, assetSchema, { lookup }))[1]!.records[0]!.fields;
    expect(rows.find(row => row[0] === 'categoryId')).toEqual(['categoryId', '分类', '办公', '主干上的分类']);
    const lost = groups(diffTable(before, moved, assetSchema))[1]!.records[0]!.fields;
    expect(lost.find(row => row[0] === 'categoryId')).toEqual(['categoryId', '分类', '办公', '（已删除的记录）']);
  });

  it('超过 500 条记录时分页：每页 500 条，写明当前范围与总数，条数按全部计；同一个键重绘时停在同一页', () => {
    const many: Records = Object.fromEntries(
      Array.from({ length: 600 }, (_, index) => [`r${String(index).padStart(3, '0')}`, category(`分类${index}`)])
    );
    const records = (table: HTMLElement) => table.querySelectorAll('[data-testid="diff-record"]').length;
    const table = diffTable({}, many, assetSchema, { key: 'pr-1' });
    expect(records(table)).toBe(500);
    expect(summary(table).textContent).toBe('新增 600 条 · 修改 0 条 · 删除 0 条');
    expect(table.querySelector('h3')?.textContent).toBe('分类600');
    const pager = table.querySelector<HTMLElement>('[data-testid="diff-page"]')!;
    expect(pager.textContent).toContain('第 1–500 条，共 600 条');
    [...pager.querySelectorAll('button')].find(button => button.textContent?.includes('下一页'))!.click();
    expect(records(table)).toBe(100);
    expect(table.querySelector('[data-testid="diff-page"]')!.textContent).toContain('第 501–600 条，共 600 条');
    expect(records(diffTable({}, many, assetSchema, { key: 'pr-1' }))).toBe(100);
    expect(records(diffTable({}, many, assetSchema, { key: 'pr-2' }))).toBe(500);
    expect(diffTable({}, { a: category('一') }, assetSchema).querySelector('[data-testid="diff-page"]')).toBeNull();
  });

  it('检查定位：被定位的记录字段带 data-highlighted，所在的页随之翻到；行级标注写在字段行里', () => {
    const many: Records = Object.fromEntries(
      Array.from({ length: 501 }, (_, index) => [`r${String(index).padStart(3, '0')}`, category(`分类${index}`)])
    );
    // 标题按数字自然排序：「分类500」排在最后，落在第二页
    const last = 'r500';
    const table = diffTable({}, many, assetSchema, {
      highlight: { recordId: last, field: 'name' },
      annotate: (id, field) => (id === last && field === 'name' ? '覆盖了主干的更新' : undefined)
    });
    const row = table.querySelector<HTMLElement>(`[data-record-id="${last}"] [data-field="name"]`)!;
    expect(row.dataset['highlighted']).toBe('true');
    expect(row.textContent).toContain('覆盖了主干的更新');
  });

  it('检查定位到没有改动的记录（如关联对方被删的维护记录）：这条记录照样列出、标「未改动」并高亮那个字段，不计入条数', () => {
    const base: Records = { ...before, ev: { entity: 'AssetEvent', fields: { summary: '安装系统', assetId: 'pc' } } };
    const next: Records = { ...after, ev: base['ev']!, pc: undefined! };
    delete next['pc'];
    const table = diffTable(base, next, assetSchema, { highlight: { recordId: 'ev', field: 'assetId' } });
    const record = table.querySelector<HTMLElement>('[data-record-id="ev"]')!;
    expect(record.dataset['changeKind']).toBe('unchanged');
    expect(record.textContent).toContain('未改动');
    const row = record.querySelector<HTMLElement>('[data-field="assetId"]')!;
    expect(row.dataset['highlighted']).toBe('true');
    expect([...row.children].map(cell => cell.textContent)).toEqual(['所属资产', '工作站', '（已删除的记录）']);
    expect(summary(table).textContent).toBe('新增 1 条 · 修改 0 条 · 删除 2 条');
  });

  it('没有任何业务字段变化时写明没有数据变化', () => {
    const empty = diffTable(before, before, assetSchema);
    expect(empty.textContent).toBe('没有数据变化');
    expect(empty.dataset['empty']).toBe('true');
  });
});

describe('提交变更表（ADMIN-US-255）：与差异表同一种呈现', () => {
  it('按实体分组，一条记录一组：删除写改前的取值，新增写改后的；同一条记录的多个单元合成一组；系统字段不列', () => {
    const changes: ChangeSet[] = [
      {
        namespace: 'assets',
        entity: 'Asset',
        entityId: 'pc',
        operation: 'update',
        patch: { purchasePrice: 120, updatedAt: '2026-02-01T00:00:00.000Z' },
        inversePatch: { purchasePrice: 100, updatedAt: '2026-01-01T00:00:00.000Z' }
      },
      {
        namespace: 'assets',
        entity: 'Asset',
        entityId: 'pc',
        operation: 'update',
        patch: { status: '在用' },
        inversePatch: { status: null }
      },
      {
        namespace: 'assets',
        entity: 'AssetCategory',
        entityId: 'old',
        operation: 'delete',
        patch: null,
        inversePatch: { name: '旧分类' }
      }
    ];
    const records: Records = { pc: asset('工作站', { purchasePrice: 120, status: '在用' }) };
    const table = changeTable(changes, assetSchema, records);
    expect(groups(table)).toEqual([
      {
        entity: 'AssetCategory',
        heading: '分类1',
        records: [{ id: 'old', kind: 'delete', title: '旧分类', fields: [['name', '名称', '旧分类', '（不存在）']] }]
      },
      {
        entity: 'Asset',
        heading: '资产1',
        records: [
          {
            id: 'pc',
            kind: 'update',
            title: '工作站',
            fields: [
              ['status', '状态', '—', '在用'],
              ['purchasePrice', '购入价', '100', '120']
            ]
          }
        ]
      }
    ]);
    expect(summary(table).textContent).toBe('新增 0 条 · 修改 1 条 · 删除 1 条');
  });

  it('表头可以换成改前、改后', () => {
    const changes: ChangeSet[] = [
      {
        namespace: 'assets',
        entity: 'AssetCategory',
        entityId: 'x',
        operation: 'insert',
        patch: { name: '新' },
        inversePatch: null
      }
    ];
    const heads = [...changeTable(changes, assetSchema, {}, { columns: ['改前', '改后'] }).querySelectorAll('th')];
    expect(heads.map(cell => cell.textContent)).toEqual(['字段', '改前', '改后']);
  });
});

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
    const [group] = groups(changeTable([removed], assetSchema, {}));
    expect(group!.records.map(record => [record.kind, record.title])).toEqual([['delete', '办公设备']]);
  });
  it('差异表：只在一边出现的 toString、valueOf 记录照常判为新增或删除', () => {
    const before: Records = { valueOf: category('旧分类') };
    const after: Records = { toString: category('新分类') };
    const [group] = groups(diffTable(before, after, assetSchema));
    expect(group!.records.map(record => [record.kind, record.title])).toEqual([
      ['delete', '旧分类'],
      ['insert', '新分类']
    ]);
  });
});
