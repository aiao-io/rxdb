# Admin 应用模板孵化

`rxdb-admin-template-react` 在当前 Nx 仓库内孵化为可复用的 Admin 应用模板。它同时承担后台框架的贯穿验证：默认资产样例提供分类、资产和维护记录，保留录入、编辑、筛选、搜索、持久化与备份恢复闭环。

当前交付范围以[产品需求](../../requirements/README.md)为准。独立仓库模板是长期目标；当前启动和验证均使用本仓库，不提供复制或导出流程。

产品根目录见 [rxdb-admin-template](../../README.md)。同功能版本：[Angular](../angular/README.md)（端口 4207）与 [Vue](../vue/README.md)（端口 4208）。三端共用浏览器验收场景，默认数据库与偏好存储分别隔离。

本机数据（未同步）在 `/local/…` 子树（ADMIN-US-237：工作台占用站点根下的业务路由，本机数据的入口在账号菜单，页面顶部常驻横幅）。`/local/dashboard` 展示资产样例与 planning 夹具的统计、最近 5 个操作单元和快捷入口。最近活动按事务合并，读取当前分支里这些实体的日志，刷新后保留；操作、实体名称和日期随中英文切换。本机数据的开始页 `/local` 继续保留连接前恢复备份的入口。统计入口见 [dashboard-model.ts](src/app/pages/dashboard-model.ts)，活动查询见 [dashboard-activity-source.ts](src/app/pages/dashboard-activity-source.ts)；接入新业务时在统计卡清单里补卡片，见[产品 README](../../README.md#接入一组新业务)。

三端优化进度与剩余事项见 [实施清单](../../requirements/plans/nexus-template-optimization-tasks.md)，已执行结果见 [Dashboard 验收记录](../../requirements/plans/nexus-dashboard-verification.md)。

## 启动与验证

在仓库根目录执行，环境要求沿用根 [package.json](../../../package.json) 的 `engines` 与 `packageManager`。

```bash
pnpm install
pnpm nx serve rxdb-admin-template-react
pnpm nx run rxdb-admin-template:requirements-check
pnpm nx run rxdb-admin-template:requirements-test
pnpm nx run rxdb-admin-template-react:lint --max-warnings=0
pnpm nx run rxdb-admin-template-react:typecheck
pnpm nx run rxdb-admin-template-react:test
pnpm nx run rxdb-admin-template-react:build
pnpm nx run rxdb-admin-template-react-e2e:e2e --workers=2
```

开发服务地址为 `http://127.0.0.1:4206`，配置见 [Vite 配置](vite.config.mts)。浏览器数据保存在本机；恢复备份必须先进入「从备份恢复」，不能先打开实体页面初始化目标库；别的账号导出的备份会被拒绝，恢复不进当前账号的库（ADMIN-US-222）。

`serve` / `dev` 自动构建 HTML 配置使用的后台公共包，首次启动无需手工准备其产物。三端应用 `test` 共用产品需求结构门禁及门禁测试。

Dashboard 的页面、懒加载路由、菜单、页签、面包屑、命令面板与搜索分页偏好扩展步骤见 [三端页面扩展指南](../../requirements/plans/custom-pages-navigation.md)。

## 定制入口

| 要改什么                                               | 入口                                                                                                        | 约束                                                                                                                                            |
| ------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| 页面标题、描述、品牌、数据库名、偏好前缀、可见命名空间 | [app.config.json](app.config.json)                                                                          | 现有应用的数据库名和存储前缀承载用户数据，变更须另定迁移方案                                                                                    |
| 样例实体与注册列表                                     | [workbench-entities.ts](src/app/entities/workbench-entities.ts) 的 `ENTITIES`                               | 资产样例在 `asset-entities.ts`、planning 夹具在 `planning-entities.ts`；新业务按产品 README「接入一组新业务」                                   |
| 可见实体与实体查找                                     | [entity-registry.ts](src/app/entities/entity-registry.ts) 的 `visibleEntityEntries` / `findWorkbenchEntity` | 同一份元数据驱动导航与实体页                                                                                                                    |
| 自定义页面与路由                                       | [router.tsx](src/app/router.tsx) 的 `routes`                                                                | 页面置于 `src/app/pages/`，沿用懒加载入口                                                                                                       |
| 菜单及样例图标                                         | [workbench-menu.tsx](src/app/shell/workbench-menu.tsx) 的 `buildWorkbenchMenu`                              | 实体列表仍从注册表派生                                                                                                                          |
| 偏好扩展、主题与旧键迁移                               | [workbench-shell.ts](src/app/shell/workbench-shell.ts) 的 `workbenchShell` / `readLegacyPreferences`        | 主题列表与 [styles.css](src/styles.css) 中 daisyUI 主题保持一致                                                                                 |
| 本地数据库与插件                                       | [setup_rxdb.ts](src/app/rxdb/setup_rxdb.ts)                                                                 | 当前使用 sqlite-wasm 主线程 + IndexedDB，搜索和备份依赖此组合                                                                                   |
| 本机匿名身份                                           | [setup_rxdb.ts](src/app/rxdb/setup_rxdb.ts) 的 `ANONYMOUS_LOCAL_USER_ID`                                    | 审计字段的取值，保持 `'userId'`；库按账号分开（ADMIN-US-222）；工作台的云端身份来自全局登录会话（站点根下的工作台路由），接入真实身份时不得复用 |

接入新业务的完整路径见[产品 README](../../README.md#接入一组新业务)，验收见 [ADMIN-US-101](../../requirements/stories/domain/ADMIN-US-101-replace-sample-domain.md)；Dashboard 页面扩展验收见 [ADMIN-US-102](../../requirements/stories/domain/ADMIN-US-102-custom-pages-navigation.md)。只改 `ENTITIES` 不够：可见命名空间、中英文显示名、图标与 Dashboard 统计卡都要跟着补。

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

全栈用例服务的是用例构建（`pnpm nx run rxdb-admin-template-react:build-e2e`，`vite build --mode e2e`）：它把 `space-pages.ts` 与 `app-config.ts` 换成 [src/e2e-fixture/](src/e2e-fixture/) 下的同名夹具，由用例按需打开一个登记的页面与一份声明来验收上面两步；正式构建（`build`）不含这份夹具。改了登记口或声明的读法时，夹具跟着改。

**这不是数据隔离。** 声明只作用于工作台的菜单与路由，既不隔离读取，也不阻止写入：这个实体的数据仍会随拉取进入本机，并在其他实体的关联选择里列出；有编辑权的成员仍可经关联选择与「我的修改」页的推送改动它的记录；声明不在服务端生效。工作台内没有读隔离，需要隔离数据的组织各自部署一套。

## 国际化

应用通过一个 `@aiao/rxdb-i18n` 运行时与 `@aiao/rxdb-i18n-react` provider 共享中英文状态。目录包含 `rxdb-admin` 外壳、`rxdb-model` 模型组件及应用的 `workbench` 命名空间；自有目录集中在 `src/app/i18n/`。偏好里的语言设置（语言按钮默认不在顶栏，可在偏好里打开，D-26）更新外壳 `app.locale`，既有偏好存储负责刷新恢复与同源跨 Tab 通知。

标题、描述、品牌、导航、已打开页签、搜索、备份恢复、无障碍文案和实体显示名随语言更新。模型组件默认中文目录来自 `modelMessages`，英文显式注册 `modelEnMessages`；扩展实体时，应一并补齐实体、属性及关系的中英文显示名。用户输入与已存记录保持原值，包括资产默认状态「在用」。

应用标识的英文版本配置在 `app.config.json` 的 `locales.en`。实体显示目录位于 `domain-messages.ts`，使用 `rxdb-model` 命名空间：实体名为 `entity.<namespace>.<entity>.displayName`，字段为 `entity.<namespace>.<entity>.property.<field>`，关系为 `entity.<namespace>.<entity>.relation.<relation>`。这些 key 只控制显示，原始 schema 仍声明默认显示名。

这里使用静态目录运行时，语言偏好不写入业务数据库，也不调用持久化 i18n 的 `init()`。因此在本机数据开始页或「从备份恢复」页切换语言、刷新、跨 Tab 更新，均不会提前初始化空工作台，备份恢复仍遵守先恢复再连接的约束。远端目录与业务内容多语言翻译不属于当前接入范围。

验收范围见 [ADMIN-US-003](../../requirements/stories/platform/ADMIN-US-003-client-i18n.md)，真实浏览器用例见 [i18n.spec.ts](../react-e2e/src/i18n.spec.ts)。

## 能力边界

这是单人、本地优先的 Web 应用。本机工作台每个登录账号一个本机库（ADMIN-US-222），审计字段的 `userId` 仍是 `ANONYMOUS_LOCAL_USER_ID`，不代表真实账号，工作台使用 [ADMIN-US-201](../../requirements/stories/collaboration/ADMIN-US-201-supabase-email-otp-session.md) 的真实会话身份；锁屏属于本机交互；账号认证、服务端授权、多用户隔离和跨设备协作需要独立设计与验收。公共包继续遵守 Angular / React / Vue API 对称要求，本需求目录以 React 为孵化源，Angular / React / Vue 三端使用共享浏览器契约分别验收。

平台后台能力由根 [epic-010](../../../requirements/epics/epic-010-model-driven-admin-framework.md) 管理；应用产品范围、定制体验与验收在本应用独立管理。
