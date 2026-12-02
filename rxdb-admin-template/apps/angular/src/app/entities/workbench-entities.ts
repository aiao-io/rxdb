import { validateSpaceAccess, validateWorkbenchPages } from '@rxdb-admin-template/collaboration/auth';
import { appConfig } from '../app-config';
import { SPACE_PAGES } from '../space-pages';
import { ASSET_ENTITIES } from './asset-entities';
import { visibleEntityEntries } from './entity-registry';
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

validateWorkbenchPages(SPACE_PAGES);

/** 所需权限声明可以指向的东西：工作台实体（`<命名空间>/<实体名>`）与登记进工作台的自定义页面的菜单标识。 */
export const WORKBENCH_ACCESS_TARGETS = {
  entities: visibleEntityEntries(COLLABORATION_ENTITIES).map(entry => `${entry.namespace}/${entry.name}`),
  pages: SPACE_PAGES.map(page => page.menu.key)
};

/**
 * 工作台菜单与路由的所需权限声明（ADMIN-US-242 AC#6）：`app.config.json` 的 `spaceAccess` 与 `space-pages.ts` 的登记在这里校验——
 * 派生工作台实体清单处、任何库建库之前（与 ADMIN-US-246 的声明校验同一处）。键指向不存在的实体或登记的页面、权限名不在六项之内、
 * 自定义页面的段名或菜单标识与工作台重名时应用启动即报错并指出是哪一项。
 */
export const SPACE_ACCESS = validateSpaceAccess(appConfig.spaceAccess, WORKBENCH_ACCESS_TARGETS);
