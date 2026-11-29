import type { RawQueryResult } from '@aiao/rxdb';
import {
  DASHBOARD_ACTIVITY_LIMIT,
  DASHBOARD_METRICS,
  type DashboardActivity,
  type DashboardActivityType
} from './dashboard-model';

/** 统计卡对应的（命名空间, 实体）对：最近活动只读这些实体的日志。 */
const entityPairs = DASHBOARD_METRICS.map(() => '(?, ?)').join(', ');

/**
 * {@link dashboardActivitySql} 的参数，按占位符顺序：分支，再两遍统计卡的（命名空间, 实体）对。
 * @param branchId - 当前分支
 */
export function dashboardActivityParameters(branchId: string): string[] {
  const pairs = DASHBOARD_METRICS.flatMap(metric => [metric.namespace, metric.entityName]);
  return [branchId, ...pairs, ...pairs];
}

/** 先按 ID 连续性划分事务，再对完整操作单元排序；不读取业务 patch。参数见 {@link dashboardActivityParameters}。 */
export function dashboardActivitySql(tableName: string): string {
  const table = `"${tableName.replaceAll('"', '""')}"`;
  return `WITH ordered AS (
    SELECT id, createdAt, transactionId,
      LAG(transactionId) OVER (ORDER BY id DESC) AS previousTransaction
    FROM ${table}
    WHERE branchId = ? AND (namespace, entity) IN (VALUES ${entityPairs})
  ), boundaries AS (
    SELECT id AS changeId, createdAt, LEAD(id) OVER (ORDER BY id DESC) AS lowerId
    FROM ordered
    WHERE CASE WHEN transactionId <> '' AND transactionId = previousTransaction THEN 0 ELSE 1 END = 1
  ), latest AS (
    SELECT * FROM boundaries ORDER BY JULIANDAY(createdAt) DESC, changeId DESC
    LIMIT ${DASHBOARD_ACTIVITY_LIMIT}
  )
  SELECT latest.changeId, first.namespace, first.entity,
    CASE WHEN first.transactionId IS NOT NULL AND first.transactionId <> '' THEN 'TRANSACTION' ELSE first.type END AS type,
    COUNT(*) AS count, first.createdAt,
    MAX(member.revertChangeId IS NOT NULL) AS reverted,
    MAX(member.redoInvalidatedAt IS NOT NULL) AS redoInvalidated,
    GROUP_CONCAT(member.id, ':' ORDER BY member.id DESC) AS ids
  FROM latest JOIN ${table} AS first ON first.id = latest.changeId
    JOIN ${table} AS member ON member.id BETWEEN COALESCE(latest.lowerId + 1, -9223372036854775808) AND latest.changeId
  WHERE member.branchId = first.branchId AND member.namespace = first.namespace
    AND (member.namespace, member.entity) IN (VALUES ${entityPairs})
  GROUP BY latest.changeId
  ORDER BY JULIANDAY(first.createdAt) DESC, latest.changeId DESC`;
}

/** SQLite 只返回五个完整操作单元，不把日志实例写入实体缓存。 */
export function decodeDashboardActivities(result: RawQueryResult): DashboardActivity[] {
  return result.rows.map(row => {
    const [changeId, namespace, entity, type, count, createdAt, reverted, redoInvalidated, ids] = row;
    return {
      changeId: changeId as number,
      namespace: namespace as string,
      entity: entity as string,
      type: type as DashboardActivityType,
      count: count as number,
      createdAt: new Date(createdAt as string),
      reverted: reverted === 1,
      redoInvalidated: redoInvalidated === 1,
      fingerprint: `${type}:${ids}`
    };
  });
}
