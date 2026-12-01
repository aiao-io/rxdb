import type { CommitExchangeRecord } from '@aiao/rxdb-plugin-working-tree/exchange';
import { describe, expect, it } from 'vitest';
import { summarizePull, updatesPath } from './pull-summary.js';
import { recordListOf } from './record-filter.js';
import { spacePath } from './space-directory.js';

type Unit = CommitExchangeRecord['units'][number];

const unit = (entity: string, entityId: string, operation: Unit['operation']): Unit =>
  ({
    unitId: `${entity}-${entityId}-${operation}`,
    transactionId: null,
    namespace: 'assets',
    entity,
    entityId,
    operation,
    patch: operation === 'delete' ? null : { name: entityId },
    inversePatch: operation === 'insert' ? null : { name: 'old' },
    origin: 'local'
  }) as Unit;

const commit = (
  commitId: string,
  parentIds: string[],
  units: Unit[],
  overrides: Partial<CommitExchangeRecord> = {}
): CommitExchangeRecord => ({
  commitId,
  parentIds,
  kind: parentIds.length > 1 ? 'merge' : 'normal',
  message: parentIds.length > 1 ? `Merge 调价 ${commitId}` : `说明 ${commitId}`,
  authorId: `user-${commitId}`,
  createdAt: new Date(Date.UTC(2026, 11, 1, 10, Number(commitId.slice(1)))),
  contentFingerprint: '0'.repeat(64),
  units,
  ...overrides
});

describe('拉取结果摘要（ADMIN-US-230 AC#2、AC#11）', () => {
  it('只列第一父链上的主干版本（新的在前），分支上被合并进来的版本不单列；记录按实体与标识去重后分新增、修改、删除', () => {
    const commits = [
      commit('b1', ['m0'], [unit('AssetCategory', 'x', 'insert')]),
      commit('m1', ['m0', 'b1'], [unit('AssetCategory', 'x', 'insert'), unit('Asset', 'a', 'update')]),
      commit(
        'm2',
        ['m1', 'b2'],
        [unit('AssetCategory', 'x', 'update'), unit('AssetCategory', 'y', 'insert'), unit('Asset', 'gone', 'delete')]
      ),
      commit('b2', ['m1'], [unit('AssetCategory', 'y', 'insert')])
    ];
    const summary = summarizePull(commits, 'm2', 'm0');
    expect(summary.versions.map(version => version.id)).toEqual(['m2', 'm1']);
    expect(summary.versions[0]).toMatchObject({
      parentId: 'm1',
      kind: 'merge',
      message: 'Merge 调价 m2',
      authorId: 'user-m2'
    });
    expect(summary).toMatchObject({ added: 2, modified: 1, removed: 1 });
    expect(Object.fromEntries(summary.updated)).toEqual({
      'assets/AssetCategory': ['x', 'y'],
      'assets/Asset': ['a']
    });
  });

  it('先新增后删除的记录不计入；本机主干头就是云端头时什么都没有', () => {
    const commits = [
      commit('m1', ['m0', 'b1'], [unit('Asset', 'tmp', 'insert')]),
      commit('m2', ['m1', 'b2'], [unit('Asset', 'tmp', 'delete')])
    ];
    expect(summarizePull(commits, 'm2', 'm0')).toMatchObject({ added: 0, modified: 0, removed: 0 });
    expect(summarizePull(commits, 'm2', 'm2').versions).toEqual([]);
  });
});

describe('「查看本次更新」去哪（ADMIN-US-230 AC#2）', () => {
  const space = { teamId: 'team-a', appId: 'app-a' };
  const updated = new Map([
    ['assets/AssetCategory', ['x', 'y']],
    ['assets/Asset', ['a']]
  ]);

  it('停在实体页时就是这一页，只看本次新增或修改的这类记录', () => {
    const page = `${spacePath(space, 'entities')}/assets/Asset`;
    const path = updatesPath(page, updated)!;
    expect(path.startsWith(`${page}?`)).toBe(true);
    const search = path.slice(page.length);
    const filter = new URLSearchParams(search).get('filter');
    expect(JSON.parse(filter!)).toEqual({
      combinator: 'and',
      rules: [{ field: 'id', operator: 'in', value: ['a'] }]
    });
    expect(recordListOf(search)).toEqual({ kind: 'none' });
  });

  it('不在实体页时去本次动过的第一个实体；不在空间里时没有去处', () => {
    const path = updatesPath(spacePath(space, 'history'), updated)!;
    expect(path.startsWith(`${spacePath(space, 'entities')}/assets/AssetCategory?filter=`)).toBe(true);
    expect(updatesPath('/settings', updated)).toBeNull();
    expect(updatesPath(spacePath(space, 'history'), new Map())).toBeNull();
  });
});
