// @vitest-environment node
import { DatabaseSync } from 'node:sqlite';
import { afterEach, describe, expect, it } from 'vitest';
import {
  dashboardActivityParameters,
  dashboardActivitySql,
  decodeDashboardActivities
} from './dashboard-activity-query';
import { normalizeDashboardChanges, type DashboardChange } from './dashboard-model';

const databases: DatabaseSync[] = [];
type Change = DashboardChange & { branchId: string };

function change(id: number, extra: Partial<Change> = {}): Change {
  return {
    id,
    namespace: 'assets',
    entity: 'AssetCategory',
    type: 'INSERT',
    createdAt: new Date(1_700_000_000_000 + id),
    branchId: 'branch-a',
    ...extra
  };
}

function query(changes: readonly Change[], branchId = 'branch-a') {
  const db = new DatabaseSync(':memory:');
  databases.push(db);
  db.exec(`CREATE TABLE changes (id INTEGER PRIMARY KEY, namespace TEXT, entity TEXT, type TEXT,
    transactionId TEXT, createdAt TEXT, revertChangeId INTEGER, redoInvalidatedAt TEXT, branchId TEXT)`);
  const insert = db.prepare('INSERT INTO changes VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
  for (const row of changes) {
    insert.run(
      row.id,
      row.namespace,
      row.entity,
      row.type,
      row.transactionId ?? null,
      row.createdAt.toISOString(),
      row.revertChangeId ?? null,
      row.redoInvalidatedAt?.toISOString() ?? null,
      row.branchId
    );
  }
  const statement = db.prepare(dashboardActivitySql('changes'));
  const columns = [
    'changeId',
    'namespace',
    'entity',
    'type',
    'count',
    'createdAt',
    'reverted',
    'redoInvalidated',
    'ids'
  ];
  return decodeDashboardActivities({
    columns,
    rows: statement.all(...dashboardActivityParameters(branchId)).map(row => columns.map(column => row[column])),
    rowsAffected: 0
  });
}

afterEach(() => databases.splice(0).forEach(db => db.close()));

describe('Dashboard SQLite 操作单元聚合', () => {
  it('空库返回空活动', () => expect(query([])).toEqual([]));

  it('统计卡覆盖的两组业务都进最近活动，别的命名空间与实体不进（ADMIN-US-101）', () => {
    const rows = [
      change(1),
      change(2, { namespace: 'planning', entity: 'Project' }),
      change(3, { namespace: 'planning', entity: 'Milestone', type: 'UPDATE' }),
      change(4, { namespace: 'planning', entity: 'Asset' }),
      change(5, { namespace: 'assets', entity: 'Project' }),
      change(6, { namespace: 'rxdb', entity: 'RxDBBranch' })
    ];
    expect(query(rows).map(row => [row.changeId, row.namespace, row.entity, row.type])).toEqual([
      [3, 'planning', 'Milestone', 'UPDATE'],
      [2, 'planning', 'Project', 'INSERT'],
      [1, 'assets', 'AssetCategory', 'INSERT']
    ]);
  });

  it('参数按占位符顺序给出分支与两遍（命名空间, 实体）对', () => {
    expect(dashboardActivityParameters('branch-a')).toEqual([
      'branch-a',
      ...[
        'assets',
        'AssetCategory',
        'assets',
        'Asset',
        'assets',
        'AssetEvent',
        'planning',
        'Project',
        'planning',
        'Milestone'
      ],
      ...[
        'assets',
        'AssetCategory',
        'assets',
        'Asset',
        'assets',
        'AssetEvent',
        'planning',
        'Project',
        'planning',
        'Milestone'
      ]
    ]);
  });

  it('完整保留超过五条、跨常规分页边界的事务及其撤销和失效状态', () => {
    const rows = Array.from({ length: 513 }, (_, index) => change(index + 1, { transactionId: 'large-transaction' }));
    rows[0] = change(1, { transactionId: 'large-transaction', revertChangeId: 999, redoInvalidatedAt: new Date() });
    rows.push(...Array.from({ length: 6 }, (_, index) => change(514 + index)));
    const expected = normalizeDashboardChanges(rows);
    expect(query(rows)).toEqual(expected);
    const transaction = query(rows.slice(0, 517)).find(row => row.type === 'TRANSACTION');
    expect(transaction).toMatchObject({ changeId: 513, count: 513, reverted: true, redoInvalidated: true });
    expect(transaction?.fingerprint.split(':')).toHaveLength(514);
  });

  it('只聚合过滤后连续的相同非空事务，保留首条实体与时间', () => {
    const rows = [
      change(1, { transactionId: 'reused', createdAt: new Date('2030-01-01') }),
      change(2, { transactionId: 'reused', entity: 'Asset' }),
      change(3, { transactionId: '' }),
      change(4),
      change(5, { transactionId: 'reused' }),
      change(6, { transactionId: 'reused', namespace: 'other' }),
      change(7, { transactionId: 'reused', entity: 'AssetEvent' })
    ];
    expect(query(rows)).toEqual(normalizeDashboardChanges(rows.filter(row => row.namespace === 'assets')));
    expect(query(rows).find(row => row.changeId === 7)).toMatchObject({ count: 2, entity: 'AssetEvent' });
    expect(query(rows).find(row => row.changeId === 2)?.createdAt).toEqual(rows[1]?.createdAt);
  });

  it('跨命名空间的同一事务合成一个操作单元，计数包含所有命名空间的成员', () => {
    const rows = [
      change(1, { transactionId: 'cross', entity: 'Asset' }),
      change(2, { transactionId: 'cross', namespace: 'planning', entity: 'Project' }),
      change(3, { transactionId: 'cross' }),
      change(4, { transactionId: 'cross', namespace: 'planning', entity: 'Milestone' }),
      change(5)
    ];
    expect(query(rows)).toEqual(normalizeDashboardChanges(rows));
    expect(query(rows).find(row => row.changeId === 4)).toMatchObject({
      type: 'TRANSACTION',
      namespace: 'planning',
      entity: 'Milestone',
      count: 4
    });
  });

  it('按时间再按 ID 排序，不能按日志 ID 提前停止；隔离分支和实体', () => {
    const rows = Array.from({ length: 20 }, (_, index) => change(index + 1));
    rows.push(
      change(21, { createdAt: new Date('2000-01-01') }),
      change(22, { branchId: 'branch-b' }),
      change(23, { entity: 'Other' })
    );
    rows[0] = change(1, { createdAt: new Date('2030-01-01') });
    rows[1] = change(2, { createdAt: new Date('2030-01-01') });
    expect(query(rows).map(row => row.changeId)).toEqual([2, 1, 20, 19, 18]);
    expect(query(rows, 'branch-b').map(row => row.changeId)).toEqual([22]);
  });

  it('混合日志语料与既有 JS 归一化结果逐字段一致', () => {
    const rows = Array.from({ length: 2000 }, (_, index) =>
      change(index + 1, {
        branchId: index % 19 === 0 ? 'branch-b' : 'branch-a',
        namespace: index % 5 < 3 ? 'assets' : 'planning',
        entity:
          index % 11 === 0 ? 'Other' : ['Asset', 'AssetCategory', 'AssetEvent', 'Project', 'Milestone'][index % 5]!,
        transactionId: index % 8 < 6 ? `transaction-${Math.floor(index / 8)}` : null,
        createdAt: new Date(1_700_000_000_000 + ((index * 37) % 211)),
        type: ['INSERT', 'UPDATE', 'DELETE'][index % 3] as Change['type'],
        revertChangeId: index % 13 === 0 ? 3000 + index : null,
        redoInvalidatedAt: index % 17 === 0 ? new Date() : null
      })
    );
    const expected = normalizeDashboardChanges(
      rows.filter(row => row.branchId === 'branch-a' && row.entity !== 'Other')
    );
    expect(query(rows)).toEqual(expected);
  });
});
