import {
  ENTITY_LOCAL_CREATE_EVENT,
  ENTITY_LOCAL_REMOVE_EVENT,
  ENTITY_LOCAL_UPDATE_EVENT,
  RxDBBranch,
  RxDBChange,
  getEntityMetadata,
  type EntityLocalCreatedEvent,
  type EntityLocalRemovedEvent,
  type EntityLocalUpdatedEvent,
  type IRxDBAdapter,
  type RxDB,
  type WorktreeHeldBranchWhere
} from '@aiao/rxdb';
import { Observable, auditTime, catchError, concat, defer, map, of, startWith, switchMap, take } from 'rxjs';
import {
  dashboardActivityParameters,
  dashboardActivitySql,
  decodeDashboardActivities
} from './dashboard-activity-query';
import type { DashboardActivity } from './dashboard-model';

export interface DashboardActivityState {
  readonly activities: readonly DashboardActivity[];
  readonly loading: boolean;
  readonly error: string | null;
}

export const DASHBOARD_ACTIVITY_LOADING: DashboardActivityState = {
  activities: [],
  loading: true,
  error: null
};

const CHANGE_EVENTS = [ENTITY_LOCAL_CREATE_EVENT, ENTITY_LOCAL_UPDATE_EVENT, ENTITY_LOCAL_REMOVE_EVENT] as const;

function dashboardChangeEvents(db: RxDB): Observable<void> {
  return new Observable(subscriber => {
    const notify = (event: EntityLocalCreatedEvent | EntityLocalUpdatedEvent | EntityLocalRemovedEvent) => {
      if (event.entities.some(entry => entry.namespace === 'rxdb' && entry.entity === 'RxDBChange')) subscriber.next();
    };
    for (const type of CHANGE_EVENTS) db.addEventListener(type, notify);
    return () => {
      for (const type of CHANGE_EVENTS) db.removeEventListener(type, notify);
    };
  });
}

async function readDashboardActivities(
  db: RxDB,
  adapter: IRxDBAdapter,
  branchId: string
): Promise<DashboardActivity[]> {
  if (!adapter.rawQuery) throw new Error('Dashboard requires a SQLite raw query adapter');
  const { sqliteGetTableNameByMetadata } = await import('@aiao/rxdb-adapter-sqlite-wasm');
  const table = sqliteGetTableNameByMetadata(getEntityMetadata(RxDBChange), db.worktreeTableSet);
  const result = await adapter.rawQuery(dashboardActivitySql(table), dashboardActivityParameters(branchId));
  return decodeDashboardActivities(result);
}

function activityError(cause: unknown): DashboardActivityState {
  return { activities: [], loading: false, error: cause instanceof Error ? cause.message : String(cause) };
}

function observeBranchActivities(db: RxDB, branchId: string): Observable<DashboardActivityState> {
  return db.localAdapter$.pipe(
    switchMap(adapter =>
      dashboardChangeEvents(db).pipe(
        startWith(undefined),
        auditTime(0),
        switchMap(() =>
          defer(() => readDashboardActivities(db, adapter, branchId)).pipe(
            map(activities => ({ activities, loading: false, error: null })),
            catchError((cause: unknown) => of(activityError(cause)))
          )
        )
      )
    )
  );
}

/**
 * 读取工作树持有的分支并跟随它的活动；分支读取或适配器出错时先显示错误，
 * 保留日志写入监听，下一次写入时重新读取分支——一次瞬时失败不能让最近活动永久停在错误态。
 */
function observeHeldBranchActivities(db: RxDB, where: WorktreeHeldBranchWhere): Observable<DashboardActivityState> {
  return defer(() => db.entityManager.getRepository(RxDBBranch).findOne({ where })).pipe(
    switchMap(branch =>
      branch ? observeBranchActivities(db, branch.id) : of({ activities: [], loading: false, error: null })
    ),
    catchError((cause: unknown, caught) =>
      concat(
        of(activityError(cause)),
        dashboardChangeEvents(db).pipe(
          take(1),
          switchMap(() => caught)
        )
      )
    )
  );
}

/** 在 SQLite 中聚合当前分支持久化日志，只把五个完整操作单元交给页面。 */
export function observeDashboardActivities(db: RxDB): Observable<DashboardActivityState> {
  return defer(() =>
    db.worktreeTableSet$.pipe(switchMap(tableSet => observeHeldBranchActivities(db, tableSet.heldBranchWhere)))
  ).pipe(
    startWith(DASHBOARD_ACTIVITY_LOADING),
    catchError((cause: unknown) => of(activityError(cause)))
  );
}
