/**
 * 工作台的概览、搜索与命令面板共用的口径（ADMIN-US-247）：哪些实体出现（与侧栏同一口径）、实体页的地址与「待我审核」的条数。
 *
 * @remarks
 * 实体先过侧栏的命名空间（`app.config.json` 的 `visibleNamespaces`），再过功能权限表与所需权限的声明（ADMIN-US-242，C08）：实体菜单对
 * 当前角色不可见时，同一实体的搜索结果、命令面板里的记录与统计卡都不出现。这是界面层过滤，数据仍在本机，不是数据隔离。
 */
import { getEntityMetadata, type EntityType } from '@aiao/rxdb';
import type { PullRequest } from '../model.js';
import type { SpaceAccessDeclarations, SpaceGrants } from '../space-features.js';
import { spaceEntityMenuPrefix, spaceMenuVisible, workbenchPath } from './space-directory.js';

/** 工作台里出现的一个实体：命名空间、实体名、实体定义里的显示名与工作台副本里注册的实体类（克隆体）。 */
export interface WorkbenchEntity {
  readonly namespace: string;
  readonly name: string;
  readonly displayName: string;
  readonly type: EntityType;
}

/** 宿主应用交给协作界面的实体可见范围：侧栏列出的命名空间与所需权限的声明（三端的 `app.config.json`）。 */
export interface WorkbenchEntityVisibility {
  /** 侧栏列出的命名空间（`visibleNamespaces`） */
  readonly namespaces: readonly string[];
  /** 所需权限的声明（`spaceAccess`，ADMIN-US-242 AC#6） */
  readonly access: SpaceAccessDeclarations;
}

/**
 * 工作台副本里注册的实体中，侧栏会列出的那些：命名空间在可见范围里、实体菜单对当前授权可见；按命名空间与名称排序（与侧栏相同）。
 *
 * @param entities - 工作台副本注册的实体类（`rxdb.config.entities`）
 * @param visibility - 可见范围
 * @param grants - 我在工作台的授权
 * @returns 出现的实体
 */
export function visibleWorkbenchEntities(
  entities: readonly EntityType[],
  visibility: WorkbenchEntityVisibility,
  grants: SpaceGrants
): WorkbenchEntity[] {
  return entities
    .map(type => ({ type, meta: getEntityMetadata(type) }))
    .filter(({ meta }) => visibility.namespaces.includes(meta.namespace))
    .filter(({ meta }) =>
      spaceMenuVisible(`${spaceEntityMenuPrefix}${meta.namespace}/${meta.name}`, grants, visibility.access)
    )
    .map(({ type, meta }) => ({
      namespace: meta.namespace,
      name: meta.name,
      displayName: meta.displayName ?? meta.name,
      type
    }))
    .sort((a, b) => a.namespace.localeCompare(b.namespace) || a.name.localeCompare(b.name));
}

/**
 * 实体在工作台里的页面地址（站点根下）。
 *
 * @param entity - 实体
 * @returns 站点根下的地址，如 `/entities/<命名空间>/<实体名>`
 */
export function entityPagePath(entity: Pick<WorkbenchEntity, 'namespace' | 'name'>): string {
  return workbenchPath(`entities/${entity.namespace}/${entity.name}`);
}

/**
 * 待我审核的变更请求条数：审核中、作者不是我；我没有审核权时为 0。变更请求收件箱（ADMIN-US-265）交付之前从已读到的变更请求清单
 * （工作台元数据里的窗口）推导，审批阶段的审核人范围不在其内。
 *
 * @param prs - 已读到的变更请求
 * @param userId - 我的用户标识
 * @param canReview - 我持有审核权（功能权限表的 `review` 行）
 * @returns 条数
 */
export function pendingReviewCount(prs: readonly PullRequest[], userId: string, canReview: boolean): number {
  if (!canReview) return 0;
  return prs.filter(pr => pr.status === 'review' && pr.authorId !== userId).length;
}
