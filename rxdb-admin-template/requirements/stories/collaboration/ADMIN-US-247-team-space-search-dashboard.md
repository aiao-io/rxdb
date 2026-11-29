---
id: ADMIN-US-247
title: 团队空间的搜索、概览与命令面板
status: Backlog
priority: Medium
epic: ADMIN-EPIC-007
created: 2026-11-29
updated: 2026-11-29
tags: [admin, space, search, dashboard, command-palette, collaboration]
dependsOn: [ADMIN-US-238]
capabilities: [rxdb:US-306]
---

# 用户故事：团队空间的搜索、概览与命令面板

## 作为/我想要/以便

**作为** 团队空间的成员（含只读成员）
**我想要** 在团队空间里搜索记录、看一页概览、用命令面板跳转，范围就是我正在看的这个空间和这条分支
**以便** 团队数据和本机数据一样好找，不会搜到别的空间、本机数据或上一条分支的内容

## 背景

- 交付阶段：阶段 7，顺序与出口见[计划](../../plans/sync-workbench-redesign-tasks.md#分阶段交付)；归属 [ADMIN-EPIC-007](../../epics/ADMIN-EPIC-007.md)。承接的旧验收：无。本故事受一项平台缺口阻塞：[ADMIN-US-226](ADMIN-US-226-tech-validation-platform-gap-stories.md) 的第 8 项验证（V8）给出通过结论之前不开工，团队空间侧栏不出现「概览」与「搜索」。
- 现状：搜索、概览、命令面板的数据记录来源都只接本机数据库。本机数据库在 history 之外还装了全文搜索与活动索引（三端 `apps/*/src/app/rxdb/setup_rxdb.ts`）；空间库只装 history，注释写明「搜索与活动索引是匿名工作台自己的功能，团队库不装」（三端 `rxdb/team-database.ts`）。命令面板的数据记录来源在外壳根部用本机数据库注册一次（React `app.tsx`、Angular `app.ts`、Vue `app-layout.vue`），跳转目标写死 `/entities/命名空间/实体`。概览页三端都直接导入原实体类计数，统计卡清单 `DASHBOARD_METRICS` 的路由同样写死；空间库里注册的是克隆出来的实体类。
- 为什么被阻塞：空间库启用了版本能力，切换分支、拉取、放弃修改都会整体改写业务表。平台的搜索插件对「可写检出位的影子表」有按表集建索引的用例（`packages/rxdb-plugin-search/src/__tests__/worktree-search.suite.ts`），对「主检出位上切分支、导入、放弃之后索引是否跟随」没有任何用例；搜索句柄只在本地实体事件与表集变化时静默重查。这是计划登记的平台缺口「working-tree 库与搜索、活动索引的组合验收」。
- 空间概览不显示操作级的「最近活动」。本机数据的概览读变更日志里当前分支的操作（`pages/dashboard-activity-source.ts`）。在空间里，工作分支每次拉取后随主干重建，未推送的修改会被重放一遍，这张操作列表没有稳定含义，也与同步中心的「最近活动」（本机最近 20 轮推拉）同名不同义。主干发生了什么看历史页，本机推拉记录看同步中心。空间库因此不需要活动索引。
- 相关规则：契约 C07（↑N、↓N 的口径，徽标数等于清单行数）、C08（切换空间就是换库；功能权限表；界面层不是安全边界）；D-17（空间成为外壳的数据面）。

## 范围边界

### In Scope

- 空间库装上全文搜索；升级前已有的本机副本首次进入时补建索引。
- 空间路由下的搜索页：范围是当前空间、当前分支的本机数据，含未推送的修改。
- 空间路由下的概览页：按实体的记录数统计卡，加同步状态四项（当前分支、未推送、待拉取、待我审核）。
- 命令面板在团队空间内只给当前空间的菜单与记录，跳转目标限定在当前空间；回到本机数据后恢复原样。
- 切换分支、拉取、更新分支、放弃修改、切换空间之后，搜索结果与统计跟随当前数据。
- 搜索、命令面板与统计卡里实体的可见范围与侧栏同一口径。
- 团队空间侧栏的「概览」「搜索」菜单项与对应路由随本故事出现。

### Out of Scope

- 跨空间或跨分支搜索：不在本轮。
- 搜索云端尚未拉取的内容或同事的分支：不做，搜索只读本机。
- 空间概览里的操作级「最近活动」：不提供。主干的变化在历史页（[ADMIN-US-258](ADMIN-US-258-version-history-compare-restore.md)），本机推拉记录在同步中心（[ADMIN-US-231](ADMIN-US-231-sync-center.md)）。
- 搜索结果行直接打开某条记录：不在本轮；搜索页的结果今天不可点，团队空间里保持一致。
- 命令面板里的拉取、推送等同步命令：不在本故事，入口在顶栏（[ADMIN-US-227](ADMIN-US-227-sync-workbench-kernel-bindings-header.md)）。
- 空间路由、空间切换与实体页本身：[ADMIN-US-237](ADMIN-US-237-space-switcher-routes-restore.md)、[ADMIN-US-238](ADMIN-US-238-team-space-entity-pages.md)。
- 哪些实体进空间：[ADMIN-US-246](ADMIN-US-246-entity-space-declaration-schema-rollout.md)；搜索与统计卡随声明自动派生。
- 团队空间的备份恢复：[ADMIN-US-268](ADMIN-US-268-backup-restore-cloud-reconcile.md)；空间概览不出现备份入口。
- 本机数据的搜索、概览与命令面板：行为不变。

### 前置的平台能力

- 已有，直接使用：全文搜索插件与三端同名的 `useSearch`（[US-702](../../../../requirements/stories/future/US-702-full-text-search.md)），装到已有库时对存量数据回填；后台外壳的命令面板来源注册 `palette.registerSource()` 与菜单来源；工作树与版本操作（[US-306](../../../../requirements/stories/collaboration/US-306-working-tree-commits.md)）。
- 没有：启用了版本能力的库同时装搜索，切分支、导入、放弃修改之后索引与查询是否跟随的验收。由 ADMIN-US-226 在根需求立项并在 V8 验证，结论为不通过时本故事保持 Blocked。

## 验收标准

| #   | 前置条件                                                                                        | 操作                                                                                                                   | 预期结果                                                                                                                                                                                                                                                                 | 状态 |
| --- | ----------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---- |
| 1   | 编辑者在空间甲的一条分支上，有 1 条未推送的新记录；空间乙与本机数据里各有一条含同一关键词的记录 | 在空间甲的搜索页输入该关键词                                                                                           | 结果含主干已有的匹配记录与那条未推送的记录，每条写明实体与命中字段；不含空间乙与本机数据的记录                                                                                                                                                                           | ⬜   |
| 2   | 搜索页保留着关键词与结果；同一空间另开着一个标签页，停在同一搜索页                              | 依次：切换到另一条分支；拉取（主干新版本删除了一条命中记录并新增了一条）；放弃一条未推送的修改                         | 每一步之后不重新输入，结果按当前数据重查：不残留上一条分支的记录，已删除的不再出现，新增的出现，被放弃的修改不再命中；另一个标签页不刷新得到同样的结果                                                                                                                   | ⬜   |
| 3   | 已进入团队空间，有未推送的修改与待拉取的版本                                                    | 打开概览                                                                                                               | 统计卡是当前空间当前分支各实体的记录数，与对应实体页的总数相等，含未推送的新增；另显示当前分支名（没有修改时为「主干」）、未推送条数（等于顶栏 ↑N）、待拉取版本数（等于顶栏 ↓N，附上次检查时间）、待我审核数（等于空间切换器里该空间的数字）；页面不出现「最近活动」一栏 | ⬜   |
| 4   | 同上                                                                                            | 点统计卡与同步状态的每个数字                                                                                           | 统计卡进入当前空间该实体的页面；未推送与待拉取打开同步中心的对应清单；待我审核进入当前空间的变更请求页；所有跳转的地址都在当前空间之下                                                                                                                                   | ⬜   |
| 5   | 在空间甲                                                                                        | 打开命令面板输入关键词并选中一条记录；再回到本机数据重复一次                                                           | 在空间甲：菜单分组只有空间甲侧栏的条目，数据记录分组只有空间甲当前分支的记录，选中后进入空间甲该实体的页面；在本机数据：结果与跳转都回到本机数据，与交付前相同                                                                                                           | ⬜   |
| 6   | 在空间甲的搜索页与命令面板里各输入了关键词，结果尚未返回                                        | 立即切换到空间乙                                                                                                       | 空间乙的搜索页与命令面板不出现空间甲的任何结果；空间甲的查询被中止，页面不报错                                                                                                                                                                                           | ⬜   |
| 7   | 升级前已进入过该空间的设备，本机副本有 1 万条记录、没有搜索索引                                 | 升级后首次进入该空间并打开搜索；另让索引建立失败一次                                                                   | 建立索引期间搜索页写明正在建立索引，不白屏，实体页照常可用；完成后可搜到既有记录；失败时显示可读原因与重试入口，重试成功后可搜                                                                                                                                           | ⬜   |
| 8   | 此设备进入过该空间；只读成员；另有一个实体的菜单声明了该成员没有的权限                          | 断网后搜索、打开概览与命令面板；恢复联网后直达被隐藏实体在当前空间的地址；再以非成员的有效会话直接读取该空间的成员投影 | 离线时搜索、统计卡与未推送条数照常，待拉取与待我审核显示上次检查到的值与时间并标明离线，不发请求；只读成员可以搜索与看概览；被隐藏的实体不出现在搜索结果、命令面板与统计卡里，直达地址显示无权访问页；非成员的读取得不到任何内容                                         | ⬜   |
| 9   | 三端                                                                                            | 以 Angular、React、Vue 三个应用为目标运行同一份用例                                                                    | 搜索页、概览与命令面板的范围、文案、testid 与结果一致，任一端缺入口即失败                                                                                                                                                                                                | ⬜   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据：尚未实现。交付时按 AC 编号补测试文件与复验命令，三端各有同层证据。

## 技术笔记

**前提与阻塞**

- 开工前提是 ADMIN-US-226 V8 的搜索部分通过。不通过或还没有结论：本故事保持 Blocked，团队空间侧栏不出现「概览」「搜索」，对应的两条空间路由不注册（由 ADMIN-US-237 的路由表保证），命令面板在空间内不出现数据记录分组。
- V8 同时验证活动索引。本故事不给空间库装 `workbenchActivityIndex`，V8 的活动索引部分不是本故事的前提。

**空间库装搜索**

- 三端 `rxdb/team-database.ts` 的 `createTeamDatabase()` 今天是 `new RxDB(teamDatabaseOptions(...)).use(rxDBPluginHistory).adapter(...)`。加上 `.use(rxDBPluginSearch, { debounce: 300, pageSize: 20, snippetLength: 64 })`，参数与 `setup_rxdb.ts` 相同。working-tree 仍由协作包在连接前装上（`openTeamDatabase()`）；插件的登记先后是否有要求，按搜索插件的 `install-order.spec.ts` 核对。
- 同步改两处约定：`packages/collaboration/src/client/team-database.ts` 里 `TeamDatabaseFactory` 的注释（现写「工厂自己要装上 history」），与三端 `team-database.spec.ts`。
- 已有本机副本：平台的能力守卫（`packages/rxdb/src/system/capability-watermark.ts` 的 `assertClaimedCapabilities()`）只拒绝「库里登记过、本次没装」的能力，给已有的库新增插件不受它限制；搜索插件对已有表做存量回填，`RxDBPluginSearch.ready` 可以等待。1 万条记录的回填耗时与索引占用的本机体积没有数据，实现时测量并据此决定 AC#7 的进度呈现。
- 存储组合不变：sqlite-wasm 主线程加 IndexedDB（`vfs: 'idb'`），与本机数据库相同，FTS5 可用（D-03）。

**搜索页**

- 复用三端现有的 `pages/search-page.*`。它经 `useRxDB()` 取库、经 `visibleEntityEntries(rxdb.config.entities)` 取实体标签，挂在空间路由子树下读到的就是空间库。子树换库的做法由 ADMIN-US-237、ADMIN-US-238 定，ADMIN-US-226 的 V1 验证。
- React 的搜索路由 `loader`（`router.tsx`）写死连接 `setup_rxdb()`；空间路由下要连接空间库。每页条数偏好 `SEARCH_PAGE_SIZE_KEY` 沿用。
- 跟随当前数据：搜索句柄在本地实体事件（`ENTITY_LOCAL_*`）与表集变化时静默重查（`packages/rxdb-plugin-search/src/plugin.ts`）。切分支、导入、放弃是否发这些事件以 V8 的实测为准。不发时，页面订阅内核状态（ADMIN-US-227 的 `branch` 与 `round`），变化后销毁并重建句柄、重发同一关键词；句柄没有公开的刷新方法。
- 另一个标签页靠 [ADMIN-US-250](ADMIN-US-250-local-consistency-multi-tab-undo-boundary.md) 的跨标签页通知触发同一段重查。

**概览页**

- 复用三端 `pages/dashboard-page.*` 的统计卡，改四处：
  1. 计数今天直接导入原实体类（`Asset`、`Project` 等）。空间库里是克隆类，改为按（命名空间, 实体名）从 `rxdb.config.entities` 查类；外壳的计数徽标已经这样做（React `app.tsx` 的 `CountValue` 用 `findWorkbenchEntity()`）。
  2. `DASHBOARD_METRICS` 的 `route` 与快捷入口写死 `/entities/...`、`/search`、`/backup`，改为由当前路由前缀拼出；空间里不给备份入口。
  3. 空间里只列空间库注册的实体：今天五张卡含 planning 两张，planning 没进空间时不显示。
  4. 「最近活动」一栏在空间路由下不渲染，`observeDashboardActivities()` 不订阅；本机数据下不变。
- 同步状态四项不自己发请求、不另算口径：当前分支、未推送、待拉取与上次检查时间取 `useSyncWorkbench()` 的 `branch`、`pushable`、`pullable`、`checkedAt`；待我审核数取空间切换器上那个数字的同一来源（[ADMIN-US-265](ADMIN-US-265-review-inbox-notifications-presence-in-shell.md)，在线读取并缓存，C08）。
- 统计卡是当前分支工作树的记录数，与主干不同是预期，卡片区写明「当前分支」。

**命令面板**

- 来源标识不能重复：`PaletteController.registerSource()` 对已注册的 `id` 抛错。数据记录来源 `records` 今天在外壳根部用本机数据库注册；ADMIN-US-237 起团队空间路由下不登记它。本故事在空间布局里登记空间的来源，离开或切换空间时注销；注销会中止进行中的查询并清掉它的结果，AC#6 依赖这一点。
- 外壳根部与侧栏在空间布局的 Provider 之外，`useRxDB()` 在那里取到的是本机数据库（ADMIN-US-238 的记录数徽标因此在空间里停用）。空间的来源必须在空间布局之内登记，或从内核取当前空间库，不能在外壳根部用 `useRxDB()`。
- `createRecordSearchSource(rxdb, navigate, translate)`（三端 `shell/record-search.ts`）的跳转写死 `/entities/...`，改用 ADMIN-US-238 抽出的「实体页基地址」。
- 菜单来源 `menuSource(shell)` 读外壳当前菜单。空间侧栏由 ADMIN-US-237 换成空间菜单后，它自动只含当前空间的条目，本故事不改它。
- 路由与侧栏：ADMIN-US-237 的空间子树由协作包导出的一份路由清单生成（段名、所属菜单分组、所需权限）。本故事往清单里加 `dashboard` 与 `search` 两段，三端路由表各补对应的页面组件。

**可见范围**

- 搜索结果、命令面板里的记录与统计卡都先过功能权限表（[ADMIN-US-242](ADMIN-US-242-role-based-visibility.md)，C08）：实体菜单对当前角色不可见时，同一实体的结果与卡片也不显示。这是界面层过滤，数据仍在本机，文档按 C08 写明不是数据隔离。
- 搜索与概览本身没有写操作；跳转后的实体页按授权快照只读（ADMIN-US-238）。AC#8 的服务端负例用 [ADMIN-US-225](ADMIN-US-225-fullstack-acceptance-base-evidence-continuity.md) 的绕过界面助手。

**三端对称**

- 搜索页、概览页是各端原生组件，沿用现有同名文件与 testid（`search-page`、`search-input`、`search-results`、`search-result`、`dashboard-metrics`、`dashboard-metric-card`）；同步状态区新增的 testid 三端同名。状态来自内核的三端同名绑定。命令面板来源是三端同名的一个函数。同一份浏览器用例跑三端。

## 实现文件

- `rxdb-admin-template/apps/react/src/app/rxdb/team-database.ts`、`rxdb-admin-template/apps/angular/src/app/rxdb/team-database.ts`、`rxdb-admin-template/apps/vue/src/app/rxdb/team-database.ts` —— 空间库装搜索插件
- `rxdb-admin-template/apps/react/src/app/rxdb/team-database.spec.ts`（Angular、Vue 同名）—— 工厂约定的断言加上搜索插件
- `rxdb-admin-template/packages/collaboration/src/client/team-database.ts` —— `TeamDatabaseFactory` 的约定注释
- `rxdb-admin-template/apps/react/src/app/pages/search-page.tsx`、`rxdb-admin-template/apps/angular/src/app/pages/search-page.ts`、`rxdb-admin-template/apps/vue/src/app/pages/search-page.vue` —— 挂到空间路由；数据换了之后重查；建立索引中的状态
- `rxdb-admin-template/apps/react/src/app/pages/dashboard-page.tsx`、`rxdb-admin-template/apps/angular/src/app/pages/dashboard-page.ts`、`rxdb-admin-template/apps/vue/src/app/pages/dashboard-content.vue` —— 按库里注册的实体计数；空间下不渲染最近活动；加同步状态区
- `rxdb-admin-template/apps/react/src/app/pages/dashboard-model.ts`（Angular、Vue 同名）—— 统计卡按注册实体过滤，路由带前缀
- `rxdb-admin-template/apps/react/src/app/shell/record-search.ts`（Angular、Vue 同名）—— 跳转改用实体页基地址
- `rxdb-admin-template/apps/react/src/app/shell/`、`rxdb-admin-template/apps/angular/src/app/shell/`、`rxdb-admin-template/apps/vue/src/app/shell/` —— 在 ADMIN-US-237 新增的空间布局里登记与注销空间的数据记录来源
- `rxdb-admin-template/packages/collaboration/src/client/space-directory.ts`（由 ADMIN-US-237 新增）—— 路由清单加概览与搜索两段
- `rxdb-admin-template/apps/react/src/app/router.tsx`、`rxdb-admin-template/apps/angular/src/app/app.routes.ts`、`rxdb-admin-template/apps/vue/src/app/router.ts` —— 空间子树下两段各接上页面组件；搜索路由连接空间库
- `rxdb-admin-template/apps/react/src/app/i18n/`、`rxdb-admin-template/apps/angular/src/app/i18n/`、`rxdb-admin-template/apps/vue/src/app/i18n/` —— 同步状态区与建立索引的文案，中英文
- `rxdb-admin-template/packages/collaboration/e2e/shell/`（由 ADMIN-US-225 新增的目录）—— 三端共用用例

## References

- [同步、空间与分支体验重做：方案与实施计划](../../plans/sync-workbench-redesign-tasks.md)（平台缺口「working-tree 库与搜索、活动索引的组合验收」、可裁剪项）
- [协作共享契约](../../collaboration-contract.md#下一版规则)：C07、C08
- [决策记录](../../decisions.md)：D-03、D-17、D-18
- [ADMIN-EPIC-007](../../epics/ADMIN-EPIC-007.md)
- 前置：[ADMIN-US-238 团队空间的实体页](ADMIN-US-238-team-space-entity-pages.md)
- 前提验证：[ADMIN-US-226 阶段 0 技术验证与平台缺口立项](ADMIN-US-226-tech-validation-platform-gap-stories.md)（V1、V8）
- 相关：[ADMIN-US-227 同步工作台内核、三端同名绑定与顶栏同步组](ADMIN-US-227-sync-workbench-kernel-bindings-header.md)、[ADMIN-US-231 同步中心](ADMIN-US-231-sync-center.md)、[ADMIN-US-237 空间切换器、空间路由与上下文恢复](ADMIN-US-237-space-switcher-routes-restore.md)、[ADMIN-US-242 按角色显隐](ADMIN-US-242-role-based-visibility.md)、[ADMIN-US-246 实体接入空间](ADMIN-US-246-entity-space-declaration-schema-rollout.md)、[ADMIN-US-250 本机一致性保护](ADMIN-US-250-local-consistency-multi-tab-undo-boundary.md)、[ADMIN-US-258 版本历史、对比与恢复](ADMIN-US-258-version-history-compare-restore.md)、[ADMIN-US-268 备份恢复与云端对账](ADMIN-US-268-backup-restore-cloud-reconcile.md)
- 本机数据的同类能力：[ADMIN-US-101 示例实体替换与元数据贯通](../domain/ADMIN-US-101-replace-sample-domain.md)（搜索与命令面板从实体元数据派生）
- 平台能力：[US-306 工作树与提交操作](../../../../requirements/stories/collaboration/US-306-working-tree-commits.md)、[US-702 全文搜索](../../../../requirements/stories/future/US-702-full-text-search.md)
