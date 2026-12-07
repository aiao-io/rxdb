/**
 * @fileoverview 超限拆分的排序与切段（US-324）。
 *
 * @remarks
 * 六个后端的落库用例在 `testing/commit-batches.suite.ts`；这里钉判据本身：
 *
 * - 排序：新建里被引用者在前（跨实体、指向自己的树、多对多中间表指向两端），修改居中，删除里引用者在前；
 *   没有依赖的条目保持捕获顺序。
 * - 切段：条数上限与估算字节上限都不越过；单条自己就超过字节上限时整次拒绝。
 * - 上限校验：条数必须是正整数，字节给了必须是正数。
 * - 签名只收上限（AC#4）：上限类型只有两个字段，没有任何条目过滤。
 */

import type { EntityMetadata } from '@aiao/rxdb';
import { describe, expect, expectTypeOf, it } from 'vitest';
import {
  assertCommitLimit,
  estimateChangeUnitBytes,
  orderEntriesForCommitBatches,
  takeFirstCommitBatch,
  type WorkingTreeCommitLimit
} from '../../working-tree/commit-batches.js';
import type { CommitOptions } from '../../working-tree/commit-command.js';
import type { WorkingTreeEntry } from '../../working-tree/working-tree-entry.entity.js';

/** 排序用的元数据替身 */
const metadata = (name: string, relations: { name: string; mappedEntity: string }[] = []): EntityMetadata =>
  ({
    namespace: 'app',
    name,
    foreignKeyRelations: relations,
    indexMap: new Map(),
    propertyMap: new Map()
  }) as unknown as EntityMetadata;

const SCHEMA = new Map<string, EntityMetadata>([
  ['Group', metadata('Group')],
  ['Task', metadata('Task', [{ name: 'group', mappedEntity: 'Group' }])],
  ['Node', metadata('Node', [{ name: 'parent', mappedEntity: 'Node' }])],
  [
    'Task_labels',
    metadata('Task_labels', [
      { name: 'task', mappedEntity: 'Task' },
      { name: 'label', mappedEntity: 'Label' }
    ])
  ],
  ['Label', metadata('Label')]
]);
const metadataOf = (_namespace: string, entity: string) => SCHEMA.get(entity);

const entry = (
  entity: string,
  entityId: string,
  operation: WorkingTreeEntry['operation'],
  values: Record<string, unknown> = {}
): WorkingTreeEntry =>
  ({
    id: `${entity}-${entityId}-${operation}`,
    namespace: 'app',
    entity,
    entityId,
    operation,
    patch: operation === 'delete' ? null : values,
    inversePatch: operation === 'delete' ? values : null
  }) as WorkingTreeEntry;

const idsOf = (entries: readonly WorkingTreeEntry[]) => entries.map(item => `${item.entity}#${item.entityId}`);

describe('orderEntriesForCommitBatches', () => {
  it('新建 → 修改 → 删除；没有依赖的条目保持捕获顺序', () => {
    const ordered = orderEntriesForCommitBatches(
      [
        entry('Label', 'd', 'delete'),
        entry('Label', 'u', 'update'),
        entry('Label', 'a', 'insert'),
        entry('Label', 'b', 'insert')
      ],
      metadataOf
    );
    expect(idsOf(ordered)).toEqual(['Label#a', 'Label#b', 'Label#u', 'Label#d']);
  });

  it('新建：被引用的行排在引用它的行前面（跨实体与多对多中间表）', () => {
    const ordered = orderEntriesForCommitBatches(
      [
        entry('Task_labels', 'j1', 'insert', { taskId: 't1', labelId: 'l1' }),
        entry('Task', 't1', 'insert', { groupId: 'g1' }),
        entry('Label', 'l1', 'insert'),
        entry('Group', 'g1', 'insert')
      ],
      metadataOf
    );
    const position = (id: string) => idsOf(ordered).indexOf(id);
    expect(position('Group#g1')).toBeLessThan(position('Task#t1'));
    expect(position('Task#t1')).toBeLessThan(position('Task_labels#j1'));
    expect(position('Label#l1')).toBeLessThan(position('Task_labels#j1'));
  });

  it('新建：指向自己的树，父行在子行前面；引用库里已有的行不算依赖', () => {
    const ordered = orderEntriesForCommitBatches(
      [
        entry('Node', 'leaf', 'insert', { parentId: 'mid' }),
        entry('Node', 'mid', 'insert', { parentId: 'root' }),
        entry('Node', 'root', 'insert', { parentId: 'already-stored' })
      ],
      metadataOf
    );
    expect(idsOf(ordered)).toEqual(['Node#root', 'Node#mid', 'Node#leaf']);
  });

  it('删除：引用者先删，被引用者后删（按删除前的旧值认外键）', () => {
    const ordered = orderEntriesForCommitBatches(
      [
        entry('Group', 'g1', 'delete'),
        entry('Task', 't1', 'delete', { groupId: 'g1' }),
        entry('Task_labels', 'j1', 'delete', { taskId: 't1', labelId: 'l9' })
      ],
      metadataOf
    );
    expect(idsOf(ordered)).toEqual(['Task_labels#j1', 'Task#t1', 'Group#g1']);
  });

  it('依赖成环时拒绝生成可能损坏引用的中间版本', () => {
    expect(() =>
      orderEntriesForCommitBatches(
        [
          entry('Node', 'a', 'insert', { parentId: 'b' }),
          entry('Node', 'b', 'insert', { parentId: 'a' }),
          entry('Node', 'c', 'insert')
        ],
        metadataOf
      )
    ).toThrow(/循环引用/);
  });

  it('本库没注册的实体：按没有外键处理', () => {
    const ordered = orderEntriesForCommitBatches([entry('Ghost', 'x', 'insert', { ownerId: 'y' })], metadataOf);
    expect(idsOf(ordered)).toEqual(['Ghost#x']);
  });
});

describe('takeFirstCommitBatch', () => {
  const unitOf = (item: WorkingTreeEntry) =>
    ({ entity: item.entity, entityId: item.entityId, patch: item.patch }) as never;
  const rows = Array.from({ length: 5 }, (_, index) => entry('Label', `l${index}`, 'insert', { name: 'x'.repeat(10) }));

  it('只给条数：取前 maxEntries 条', () => {
    expect(idsOf(takeFirstCommitBatch(rows, { maxEntries: 2 }, unitOf))).toEqual(['Label#l0', 'Label#l1']);
    expect(takeFirstCommitBatch(rows, { maxEntries: 9 }, unitOf)).toHaveLength(5);
    expect(takeFirstCommitBatch([], { maxEntries: 9 }, unitOf)).toEqual([]);
  });

  it('同时给字节：两条上限都不越过', () => {
    const size = estimateChangeUnitBytes(unitOf(rows[0]));
    expect(takeFirstCommitBatch(rows, { maxEntries: 4, maxBytes: size * 3 }, unitOf)).toHaveLength(3);
    expect(takeFirstCommitBatch(rows, { maxEntries: 2, maxBytes: size * 3 }, unitOf)).toHaveLength(2);
    expect(takeFirstCommitBatch(rows, { maxEntries: 4, maxBytes: size * 3 - 1 }, unitOf)).toHaveLength(2);
  });

  it('单条自己就超过字节上限：整次拒绝', () => {
    expect(() => takeFirstCommitBatch(rows, { maxEntries: 4, maxBytes: 1 }, unitOf)).toThrow(/Label#l0 自己就超过/);
  });

  it('字节按 UTF-8 计：中文一个字三个字节', () => {
    expect(estimateChangeUnitBytes({ title: '中' } as never)).toBe(JSON.stringify({ title: '' }).length + 3);
  });
});

describe('assertCommitLimit', () => {
  it.each([0, -1, 1.5, Number.NaN])('条数 %s 被拒', maxEntries => {
    expect(() => assertCommitLimit({ maxEntries })).toThrow(/条数上限必须是正整数/);
  });

  it.each([0, -3, Number.NaN])('字节 %s 被拒', maxBytes => {
    expect(() => assertCommitLimit({ maxEntries: 1, maxBytes })).toThrow(/字节上限必须是正数/);
  });

  it('合法上限放行', () => {
    expect(() => assertCommitLimit({ maxEntries: 1 })).not.toThrow();
    expect(() => assertCommitLimit({ maxEntries: 10000, maxBytes: 4 * 1024 * 1024 })).not.toThrow();
  });
});

describe('AC#4 拆分入口只收上限', () => {
  it('上限只有条数与可选的估算字节数，提交选项只多一个可选的 limit', () => {
    expectTypeOf<WorkingTreeCommitLimit>().toEqualTypeOf<{
      readonly maxEntries: number;
      readonly maxBytes?: number;
    }>();
    expectTypeOf<CommitOptions['limit']>().toEqualTypeOf<WorkingTreeCommitLimit | undefined>();
  });
});
