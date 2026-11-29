import { ASSET_ENTITIES } from './asset-entities';
import { PLANNING_ENTITIES } from './planning-entities';

/**
 * 本机工作台注册的全部实体：资产样例与 planning 夹具（ADMIN-US-101）。
 *
 * @remarks 导航、实体页、搜索、命令面板、Dashboard 与备份恢复都从这份清单与实体元数据派生；
 * 导航只给出 `app.config.json` 的 `visibleNamespaces` 里的命名空间，按命名空间与名称排序（见 `entity-registry.ts`）。
 */
export const ENTITIES = [...ASSET_ENTITIES, ...PLANNING_ENTITIES] as const;

/**
 * 参与团队协作的实体：团队库（`rxdb/team-database.ts`）注册它们的克隆，产品的数据模式清单
 * `schema/collaboration-schema.json` 就是它们的 `describeEntityFields()` 输出（`schema-manifest.spec.ts` 核对）。
 *
 * @remarks 目前只有资产样例。要让一组新业务进团队协作：把它加进这里，重新生成清单并把 `schemaVersion` 加一，
 * 已有工作区由成员管理者以 `schema` 命令登记新版本（登记前共享数据要能通过新清单的检查）。
 */
export const COLLABORATION_ENTITIES = ASSET_ENTITIES;
