# RxDB Admin Angular 应用模板

`rxdb-admin-template-angular` 是模型驱动本地数据工作台的 Angular 版本，与 React 模板使用同一套功能和浏览器验收场景：资产、分类、维护记录，模型驱动录入 / 编辑 / 筛选，全文搜索，备份恢复，以及后台外壳的主题、页签、命令面板、锁屏与中英文。

本机数据（未同步）在 `/local/…` 子树（ADMIN-US-237：工作台占用站点根下的业务路由，本机数据的入口在账号菜单，页面顶部常驻横幅）。`/local/dashboard` 展示资产样例与 planning 夹具的统计、最近 5 个操作单元和快捷入口。最近活动按事务合并，读取当前分支里这些实体的日志，刷新后保留；操作、实体名称和日期随中英文切换。本机数据的开始页 `/local` 继续保留连接前恢复备份的入口。统计入口见 [dashboard-model.ts](src/app/pages/dashboard-model.ts)，活动查询见 [dashboard-activity-source.ts](src/app/pages/dashboard-activity-source.ts)；接入新业务时在统计卡清单里补卡片，见[产品 README](../../README.md#接入一组新业务)。

产品根目录见 [rxdb-admin-template](../../README.md)。三端优化进度与剩余事项见 [实施清单](../../requirements/plans/nexus-template-optimization-tasks.md)，已执行结果见 [Dashboard 验收记录](../../requirements/plans/nexus-dashboard-verification.md)。

在仓库根目录执行，环境要求沿用根 `package.json`：

```bash
pnpm install
pnpm nx serve rxdb-admin-template-angular
pnpm nx run rxdb-admin-template:requirements-check
pnpm nx run rxdb-admin-template:requirements-test
pnpm nx run rxdb-admin-template-angular:lint
pnpm nx run rxdb-admin-template-angular:typecheck
pnpm nx run rxdb-admin-template-angular:test
pnpm nx run rxdb-admin-template-angular:build
pnpm nx run rxdb-admin-template-angular-e2e:e2e --workers=2
```

开发地址为 `http://127.0.0.1:4207`。默认数据库的基础名为 `admin-workbench-ng`，实际库名按登录账号的身份派生（每个账号一个本机库，ADMIN-US-222），偏好前缀为 `aiao.workbench.angular`，三端数据互不覆盖。恢复备份必须先进入本机数据开始页（`/local`）的「从备份恢复」，不能先打开实体列表或搜索页初始化目标库；清理失败后可继续重试。别的账号导出的备份会被拒绝，恢复不进当前账号的库。

Dashboard 的页面、懒加载路由、菜单、页签、面包屑、命令面板与搜索分页偏好扩展步骤见 [三端页面扩展指南](../../requirements/plans/custom-pages-navigation.md)。

| 定制内容                                           | 入口                                                            |
| -------------------------------------------------- | --------------------------------------------------------------- |
| 品牌、中英文标题、数据库名、偏好前缀、可见命名空间 | [app.config.json](app.config.json)                              |
| 样例实体与注册列表                                 | [workbench-entities.ts](src/app/entities/workbench-entities.ts) |
| 可见实体与实体查找                                 | [entity-registry.ts](src/app/entities/entity-registry.ts)       |
| 懒加载页面与路由                                   | [app.routes.ts](src/app/app.routes.ts)                          |
| 导航与图标                                         | [workbench-menu.ts](src/app/shell/workbench-menu.ts)            |
| 外壳偏好、主题与旧键迁移                           | [workbench-shell.ts](src/app/shell/workbench-shell.ts)          |
| 中英文目录与模型字段文案                           | [i18n](src/app/i18n/)                                           |
| 本地数据库、历史与搜索插件                         | [setup_rxdb.ts](src/app/rxdb/setup_rxdb.ts)                     |
| 本机匿名身份 `ANONYMOUS_LOCAL_USER_ID`             | [setup_rxdb.ts](src/app/rxdb/setup_rxdb.ts)                     |
| 备份恢复互斥、错误与清理状态                       | [backup-controller.ts](src/app/backup/backup-controller.ts)     |

## 工作台里的自定义页面与所需权限

工作台的侧栏、路由、顶栏与页面内的入口都按协作包的功能权限表显隐（ADMIN-US-242）：没有成员管理权的成员看不到「设置」组，直达这些地址时内容区是无权访问页，写明需要的角色与当前角色。二次开发者另有两步可做：

1. **把自定义页面登记进工作台**：在 [space-pages.ts](src/app/space-pages.ts) 的 `SPACE_PAGES` 里加一项——段名、菜单标识、显示名、所在分组（「协作」或「设置」），页面以懒加载函数给出。页面出现在站点根下的 `/<段名>`，侧栏把它接在分组末尾；段名或菜单标识与工作台已有的重名时应用启动即报错。没有登记的自定义页面在本机工作台库下线之前只在本机数据子树（`/local/…`）里出现。
2. **声明所需权限**：在 [app.config.json](app.config.json) 里加 `spaceAccess`，键是「`<命名空间>/<实体名>`」（工作台「数据」组里的实体）或登记进工作台的自定义页面的菜单标识，值是对象，目前只有 `requires`（所需权限的数组，六项之内）：

```json
"spaceAccess": {
  "assets/AssetCategory": { "requires": ["merge"] },
  "space-report": { "requires": ["merge"] }
}
```

有该权限的角色看到菜单、能打开页面；其余角色看不到菜单，直达地址时显示无权访问页并写明需要的角色。键指向不存在的实体或页面、权限名不在六项之内时，应用在派生工作台实体清单处（任何库建库之前）启动即报错并指出是哪一项。三端的 `spaceAccess` 必须逐项相同，协作包的契约测试会指出哪一端的哪一项不同。本机数据子树（`/local/…`）不读这份声明，照常显示。

**这不是数据隔离。** 声明只作用于工作台的菜单与路由，既不隔离读取，也不阻止写入：这个实体的数据仍会随拉取进入本机，并在其他实体的关联选择里列出；有编辑权的成员仍可经「从本机数据导入…」、关联选择与「我的修改」页的推送改动它的记录；声明不在服务端生效。工作台内没有读隔离，需要隔离数据的组织各自部署一套。

`ANONYMOUS_LOCAL_USER_ID` 是本机工作台审计字段的取值，保持 `'userId'`；库已按账号分开，归属由库本身的身份表达（ADMIN-US-222）；工作台的云端身份来自全局登录会话（站点根下的工作台路由），接入真实身份时不得复用。修改已有应用的数据库名和偏好前缀需要数据迁移方案。接入新业务按[产品 README](../../README.md#接入一组新业务)的步骤，一并检查关系、可搜索字段、中英文目录、图标与 Dashboard 统计卡；主题清单与 `src/styles.css` 保持一致。

数据库沿用 sqlite-wasm 主线程 + IndexedDB，满足浏览器备份恢复和 FTS5 搜索。外壳在连接数据库之前初始化，导航计数只在数据库连接后挂载，保留空库恢复入口。

三端共用 [浏览器验收](../react-e2e/src/)，每端的 Nx e2e 目标负责构建并启动自己的生产产物。产品级需求与边界参见 [模板需求](../../requirements/README.md)；当前仍在本仓库内孵化，不提供独立仓库导出流程。

Angular 使用独立组件、signals、懒加载路由与 `@angular/build:application`。`prepare-html` 从应用配置生成 `.generated/index.html` 和首屏主题恢复脚本，`serve` / `build` 自动执行；请修改根 `index.html` 模板。

开发服务器会把 `node_modules` 依赖交给 Vite 预打包，并从仓库根目录解析；产品私有包只链接在本应用的 `node_modules` 中，因此 `serve` 的 `prebundle.exclude` 列出了 `@rxdb-admin-template/collaboration`，让它随应用代码直接打包。新增产品私有包时一并加入该列表，否则开发服务器会报 `Failed to resolve import`；生产构建不受影响。
