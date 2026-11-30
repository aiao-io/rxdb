---
id: ADMIN-US-247
title: 团队空间的搜索、概览与命令面板
status: Backlog
priority: Medium
epic: ADMIN-EPIC-007
created: 2026-11-29
updated: 2026-11-30
tags: [admin, space, search, dashboard, command-palette, collaboration]
dependsOn:
  [ADMIN-US-226, ADMIN-US-227, ADMIN-US-231, ADMIN-US-238, ADMIN-US-242, ADMIN-US-250, ADMIN-US-256, ADMIN-US-265]
capabilities: [rxdb:US-306, rxdb:US-702]
---

# 用户故事：团队空间的搜索、概览与命令面板

## 作为/我想要/以便

**作为** 团队空间的成员（含只读成员）
**我想要** 在团队空间里搜索记录、看一页概览、用命令面板跳转，范围就是我正在看的这个空间和这条分支
**以便** 团队数据和本机数据一样好找，不会搜到别的空间、本机数据或上一条分支的内容

## 解锁条件

价值待证（根 [CONVENTIONS「价值待证」](../../../../requirements/CONVENTIONS.md#价值待证)）：产品尚未上线，团队空间还没有真实用户，写不出今天踩得到的症状；留在 Backlog，阶段 2 之后的试用验证点之前不排期（[计划](../../plans/sync-workbench-redesign-tasks.md#阶段-2同步中心与出错路径)）。出现以下任一信号即可提请解锁：

- 试用中团队空间的用户反馈找不到记录、需要概览或命令面板跳转；
- 决定执行 [ADMIN-US-267](ADMIN-US-267-migrate-local-data-into-personal-space.md) 的步骤二（工作台库下线以本故事交付为开工条件）。

解锁之后仍以 ADMIN-US-226 的 V8 通过为开工前提。

## 背景

- 交付阶段：阶段 7，顺序与出口见[计划](../../plans/sync-workbench-redesign-tasks.md#分阶段交付)；归属 [ADMIN-EPIC-007](../../epics/ADMIN-EPIC-007.md)。承接的旧验收：无。本故事受一项平台缺口阻塞：[ADMIN-US-226](ADMIN-US-226-tech-validation-platform-gap-stories.md) 的第 8 项验证（V8，含 AC#6 所依赖的补充观测）给出通过结论之前不开工，团队空间侧栏不出现「概览」与「搜索」。[ADMIN-US-267](ADMIN-US-267-migrate-local-data-into-personal-space.md) 的步骤二（工作台库下线）以本故事与 [ADMIN-US-246](ADMIN-US-246-entity-space-declaration-schema-rollout.md) 都已交付为开工条件；本故事长期 Blocked 时不执行下线（D-17），个人数据不会因此失去搜索与概览。个人空间（[ADMIN-US-266](ADMIN-US-266-personal-space.md)）用同一套页面，与团队空间同时出现或同时不出现。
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
- 空间概览里的操作级「最近活动」：不提供，个人空间的概览同一口径。主干的变化在历史页（[ADMIN-US-258](ADMIN-US-258-version-history-compare-restore.md)），本机推拉记录在同步中心（[ADMIN-US-231](ADMIN-US-231-sync-center.md)）。阶段 8 工作台库下线之后，旧验收里断言概览最近活动的用例在旧验收对照表里登记去向（计划阶段 8 出口）。
- 搜索结果行直接打开某条记录：不在本轮；搜索页的结果今天不可点，团队空间里保持一致。
- 命令面板里的拉取、推送等同步命令：不在本故事，入口在顶栏（[ADMIN-US-227](ADMIN-US-227-sync-workbench-kernel-bindings-header.md)）。
- 空间路由、空间切换与实体页本身：[ADMIN-US-237](ADMIN-US-237-space-switcher-routes-restore.md)、[ADMIN-US-238](ADMIN-US-238-team-space-entity-pages.md)。
- 哪些实体进空间：[ADMIN-US-246](ADMIN-US-246-entity-space-declaration-schema-rollout.md)；搜索与统计卡随声明自动派生。
- 空间的备份恢复：[ADMIN-US-268](ADMIN-US-268-backup-restore-cloud-reconcile.md)。本故事交付时空间概览不出现备份快捷入口；268 交付空间内的备份页 `/s/:空间/backup` 后，快捷入口按路由前缀指向它，归 268。
- 工作树页面本身：[ADMIN-US-260](ADMIN-US-260-worktree-parallel-editing-management.md)。工作树子树里的搜索与概览随本故事的路由段一起出现，行为见技术笔记。
- 本机数据的搜索、概览与命令面板：行为不变。

### 前置的平台能力

- 已有，直接使用：全文搜索插件与三端同名的 `useSearch`（[US-702](../../../../requirements/stories/future/US-702-full-text-search.md)），装到已有库时对存量数据回填；后台外壳的命令面板来源注册 `palette.registerSource()` 与菜单来源；工作树与版本操作（[US-306](../../../../requirements/stories/collaboration/US-306-working-tree-commits.md)）。
- 没有：启用了版本能力的库同时装搜索，切分支、导入、放弃修改之后索引与查询是否跟随的验收。由 ADMIN-US-226 在根需求立项并在 V8 验证，结论为不通过时本故事标为 Blocked；结论出来之前保持 Backlog。
- 与 AC#6 有出入：搜索插件的安装与存量回填在 `connect()` 之内完成（`RxDB.connect()` 等待 `#await_plugin_installs()`），回填期间空间库连不上，安装失败时这次连接回滚。AC#6 要求的「建立失败时实体页照常可用」平台不提供，做法见技术笔记；这条做法的前提由 ADMIN-US-226 随 V8 的补充观测验证，不通过时本故事同样标为 Blocked。

## 验收标准

| #   | 前置条件                                                                                                                                               | 操作                                                                                                                                              | 预期结果                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | 状态 |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| 1   | 空间甲的主干有 1 条含某个关键词的记录；编辑者在空间甲的一条分支上另新建了 1 条含该关键词、尚未推送的记录；空间乙与本机数据里各有一条含同一关键词的记录 | 在空间甲的搜索页输入该关键词                                                                                                                      | 结果是空间甲的这 2 条记录，每条写明实体与命中字段；不含空间乙与本机数据的记录                                                                                                                                                                                                                                                                                                                                                                                                                           | ⬜   |
| 2   | 搜索页保留着关键词与结果，当前在一条已推送、未送审的分支上；同一空间另开着一个标签页，停在同一搜索页                                                   | 依次：在实体页保存 1 条含该关键词的修改后回到搜索页，再放弃这条修改；拉取（主干新版本删除了一条命中记录并新增了一条）；更新分支；切换到另一条分支 | 每一步之后不重新输入，结果按当前分支此刻的数据重查：保存后那条修改出现在结果里，放弃后不再命中；拉取后分支尚未并入主干新版本，结果与实体页一样不变；更新分支后已删除的不再出现、新增的出现；切到另一条分支后不残留原分支的记录；另一个标签页不刷新得到同样的结果                                                                                                                                                                                                                                        | ⬜   |
| 3   | 合并者在需要审核的空间里，当前分支有 2 条未推送的修改（其中 1 条是新增的资产）；云端有 3 个待拉取的版本；另一名成员送审的 1 条变更请求等我审核         | 打开概览；逐个点统计卡与同步状态区的数字                                                                                                          | 每张统计卡是当前空间当前分支该实体的记录数（条），卡片区写明「当前分支」，数字与对应实体页的总数相等、含那条未推送的新增；同步状态区写明当前分支名（没有修改时为「主干」）、未推送 2 条（等于顶栏 ↑N）、待拉取 3 个版本（等于顶栏 ↓N，附上次检查时间）、待我审核 1 条（等于空间切换器上该空间的数字）；页面不出现「最近活动」。点统计卡进入当前空间该实体的页面，点未推送与待拉取分别打开同步中心的待推送与待拉取清单，点待我审核进入当前空间变更请求页的「待我审核」分组；所有跳转地址都在当前空间之下 | ⬜   |
| 4   | 在空间甲                                                                                                                                               | 打开命令面板输入关键词并选中一条记录；再回到本机数据重复一次                                                                                      | 在空间甲：菜单分组只有空间甲侧栏的条目，数据记录分组只有空间甲当前分支的记录，选中后进入空间甲该实体的页面；在本机数据：结果与跳转都回到本机数据，与交付前相同                                                                                                                                                                                                                                                                                                                                          | ⬜   |
| 5   | 在空间甲的搜索页与命令面板里各输入了关键词，结果尚未返回                                                                                               | 立即切换到空间乙                                                                                                                                  | 空间乙的搜索页与命令面板不出现空间甲的任何结果；空间甲的查询被中止，页面不报错                                                                                                                                                                                                                                                                                                                                                                                                                          | ⬜   |
| 6   | 升级前已进入过该空间的设备，本机副本有 1 万条记录、没有搜索索引，有 2 条未推送的修改                                                                   | 升级后首次进入该空间并打开搜索；另一次让索引建立失败，进入空间后打开实体页，再在搜索页点重试                                                      | 建立索引期间页面写明正在为搜索建立索引，不出现空白页；完成后实体页、概览与搜索都可用，可搜到既有记录。建立失败时实体页、概览、推送与拉取照常可用，2 条修改仍在，搜索页写明搜索暂不可用的原因并给出重试；重试成功后可搜到既有记录                                                                                                                                                                                                                                                                        | ⬜   |
| 7   | 此设备完成过该空间的首次载入，当前分支有未推送的修改；已断网                                                                                           | 在搜索页搜索；打开概览；打开命令面板选中一条记录                                                                                                  | 搜索与命令面板照常返回本机结果，选中后进入当前空间的实体页；统计卡与未推送条数照常；待拉取与待我审核显示上次检查到的值与时间，并标明离线；全程不发云端请求                                                                                                                                                                                                                                                                                                                                              | ⬜   |
| 8   | 只读成员已进入空间；另一个实体的菜单在功能权限表里声明了只读成员没有的权限；另有一个非成员的有效会话                                                   | 只读成员搜索、打开概览与命令面板；非成员绕过界面，直接调用概览所读的待拉取计数与待我审核两个读取函数                                              | 只读成员可以搜索、看概览、经命令面板跳转，跳转后的实体页只读并写明原因；被隐藏实体的记录与统计卡不出现在搜索结果、命令面板与概览里；非成员的两次调用都不返回该空间的任何版本、数字或分支头                                                                                                                                                                                                                                                                                                              | ⬜   |
| 9   | 三端                                                                                                                                                   | 以 Angular、React、Vue 三个应用为目标运行同一份用例                                                                                               | 搜索页、概览与命令面板的范围、文案、testid 与结果一致，任一端缺入口即失败                                                                                                                                                                                                                                                                                                                                                                                                                               | ⬜   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据：尚未实现。交付时按 AC 编号补测试文件与复验命令，三端各有同层证据。

## 技术笔记

**前提与阻塞**

- 开工前提是 ADMIN-US-226 V8 的搜索部分通过。不通过或还没有结论时，除背景所写的侧栏不出现两项之外：对应的两条空间路由不注册（由 ADMIN-US-237 的路由表保证），命令面板在空间内不出现数据记录分组。
- V8 的补充观测同样是开工前提：部分实体已建好全文索引时，不装搜索插件打开空间库、再带插件重开，两次都不报错（做法见下文「空间库装搜索」）。不通过时 AC#6 的失败分支没有出路，本故事标为 Blocked，侧栏、路由与命令面板同上一条，[ADMIN-US-267](ADMIN-US-267-migrate-local-data-into-personal-space.md) 的步骤二随之不执行（计划「待产品负责人确认的决策 · 实施口径」里 V8 补充观测的一行）。同一组补充观测里的回填耗时与索引体积按下文处理。
- V8 同时验证活动索引。本故事不给空间库装 `workbenchActivityIndex`，V8 的活动索引部分不是本故事的前提。

**空间库装搜索**

- 三端 `rxdb/team-database.ts` 的 `createTeamDatabase()` 今天是 `new RxDB(teamDatabaseOptions(...)).use(rxDBPluginHistory).adapter(...)`。加上 `.use(rxDBPluginSearch, { debounce: 300, pageSize: 20, snippetLength: 64 })`，参数与 `setup_rxdb.ts` 相同。working-tree 仍由协作包在连接前装上（`openTeamDatabase()`）；插件的登记先后是否有要求，按搜索插件的 `install-order.spec.ts` 核对。
- 同步改两处约定：`packages/collaboration/src/client/team-database.ts` 里 `TeamDatabaseFactory` 的注释（现写「工厂自己要装上 history」），与三端 `team-database.spec.ts`。
- 已有本机副本：平台的能力守卫（`packages/rxdb/src/system/capability-watermark.ts` 的 `assertClaimedCapabilities()`）只拒绝「库里登记过、本次没装」的能力，给已有的库新增插件不受它限制；搜索插件也不写能力水位行。搜索插件对已有表做存量回填，但回填在 `install()` 里、而 `RxDB.connect()` 要等全部插件装完（`packages/rxdb/src/RxDB.ts` 的 `#await_plugin_installs()`）：回填期间空间库连不上，实体页与搜索一起等；安装失败时连接回滚并抛出原始错误。`RxDBPluginSearch.ready` 只是可选的等待点，不改变这一点。
- 因此 AC#6 分两半落：建立期间由空间的进入页（ADMIN-US-237 的载入状态）写明正在为搜索建立索引，不出现空白页；建立失败时，产品捕获这次由搜索安装引起的连接失败，改为不装搜索插件重新打开空间库，实体页、概览与同步照常，搜索页写明搜索暂不可用并给出重试（重试即带搜索插件重开）。这条做法的前提（部分实体已建好全文索引时，不装插件打开、再带插件重开都不报错）与 1 万条记录的回填耗时、索引占用的本机体积，都由 ADMIN-US-226 随 V8 的补充观测给出结论。前提不成立时 AC#6 的失败分支没有出路，本故事标为 Blocked；耗时不可接受时按计划缺口表的「搜索存量回填阻塞连接」（ADMIN-US-226 立项表的第 22 行，条件立项）在根需求立平台故事，平台交付后改为后台建立。
- 存储组合不变：sqlite-wasm 主线程加 IndexedDB（`vfs: 'idb'`），与本机数据库相同，FTS5 可用（D-03）。
- 插件集合变了，两处要跟上：可写检出位的表集指纹并入了各插件建表集钩子的指纹（`packages/rxdb/src/RxDB.ts` 的 `worktreeTableSetFingerprint()`，搜索插件有这个钩子），已有工作树在升级后下次挂上时按新结构整套重建并补建索引，分支上的修改从变更日志重放回来；[ADMIN-US-268](ADMIN-US-268-backup-restore-cloud-reconcile.md) 的恢复目标要装同一组插件，全文索引的影子表是否随归档恢复由 V9 的补充项核对。本故事的集成用例覆盖第一处：升级前已有一个带未推送修改的工作树，升级后挂上成功、修改不丢、可搜到。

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
- 「待我审核」一项随功能权限表的「浏览变更请求」行（只适用团队空间，C08）：个人空间没有变更请求（ADMIN-US-266），同步状态区只列前三项。

**工作树子树**

- ADMIN-US-260 的工作树地址 `/s/:空间/w/:工作树/…` 由 237 的路由清单生成同一组段，概览与搜索随之出现，不另写页面。工作树标签页里，搜索与统计卡读所挂分支的检出位：搜索插件按当前表集取影子表建索引与查询（`packages/rxdb-plugin-search/src/plugin.ts` 读 `rxdb.worktreeTableSet`，平台用例 `worktree-search.suite.ts`）。
- 同步状态区取该标签页内核的同一组值，与它的顶栏一致；待拉取一项附上停用原因表里 `worktree` 的同一句（ADMIN-US-227 的表，ADMIN-US-260 登记），不另写提示。

**命令面板**

- 来源标识不能重复：`PaletteController.registerSource()` 对已注册的 `id` 抛错。数据记录来源 `records` 今天在外壳根部用本机数据库注册；ADMIN-US-237 起团队空间路由下不登记它。本故事在空间布局里登记空间的来源，离开或切换空间时注销；注销会中止进行中的查询并清掉它的结果，AC#5 依赖这一点。
- 外壳根部与侧栏在空间布局的 Provider 之外，`useRxDB()` 在那里取到的是本机数据库（ADMIN-US-238 的记录数徽标因此在空间里停用）。空间的来源必须在空间布局之内登记，或从内核取当前空间库，不能在外壳根部用 `useRxDB()`。
- `createRecordSearchSource(rxdb, navigate, translate)`（三端 `shell/record-search.ts`）的跳转写死 `/entities/...`，改用 ADMIN-US-238 抽出的「实体页基地址」。
- 菜单来源 `menuSource(shell)` 读外壳当前菜单。空间侧栏由 ADMIN-US-237 换成空间菜单后，它自动只含当前空间的条目，本故事不改它。
- 路由与侧栏：ADMIN-US-237 的空间子树由协作包导出的一份路由清单（`client/space-directory.ts`）生成，每项有段名、所属菜单分组，ADMIN-US-242 再加上功能键。本故事往清单里加 `dashboard` 与 `search` 两段，三端路由表各补对应的页面组件。两段所需权限是 read，适用全部空间（契约 C08 功能权限表的「浏览概览、实体页、搜索」一行）；交付时在 ADMIN-US-242 的功能权限表（`space-features.ts`）登记这两项，契约测试随之覆盖。

**可见范围**

- 搜索结果、命令面板里的记录与统计卡都先过功能权限表（[ADMIN-US-242](ADMIN-US-242-role-based-visibility.md)，C08）：实体菜单对当前角色不可见时，同一实体的结果与卡片也不显示。这是界面层过滤，数据仍在本机，文档按 C08 写明不是数据隔离。
- 搜索与概览本身没有写操作；跳转后的实体页按授权快照只读（ADMIN-US-238）。AC#8 的服务端负例用 [ADMIN-US-225](ADMIN-US-225-fullstack-acceptance-base-evidence-continuity.md) 的绕过界面助手。

**三端对称**

- 搜索页、概览页是各端原生组件，沿用现有同名文件与 testid（`search-page`、`search-input`、`search-results`、`search-result`、`dashboard-metrics`、`dashboard-metric-card`）。状态来自内核的三端同名绑定。命令面板来源是三端同名的一个函数。同一份浏览器用例跑三端。
- 新增的 testid 三端同名，登记进 ADMIN-US-227 的契约：同步状态区 `dashboard-sync-status`，其中四项 `dashboard-sync-item` 带 `data-item`（`branch`、`pushable`、`pullable`、`pending-review`）；搜索页的 `search-indexing`（建立中）、`search-unavailable`（暂不可用，带原因）与 `search-retry`；统计卡区的「当前分支」说明 `dashboard-metrics-scope`。

## 实现文件

- `rxdb-admin-template/apps/react/src/app/rxdb/team-database.ts`、`rxdb-admin-template/apps/angular/src/app/rxdb/team-database.ts`、`rxdb-admin-template/apps/vue/src/app/rxdb/team-database.ts` —— 空间库装搜索插件；工厂可按参数不装搜索，供索引建立失败后的重开
- `rxdb-admin-template/apps/react/src/app/rxdb/team-database.spec.ts`（Angular、Vue 同名）—— 工厂约定的断言加上搜索插件
- `rxdb-admin-template/packages/collaboration/src/client/team-database.ts` —— `TeamDatabaseFactory` 的约定注释；`openTeamDatabase()` 在搜索安装失败时不带搜索重开，并把「搜索暂不可用」与建立中的状态交给内核
- `rxdb-admin-template/apps/react/src/app/pages/search-page.tsx`、`rxdb-admin-template/apps/angular/src/app/pages/search-page.ts`、`rxdb-admin-template/apps/vue/src/app/pages/search-page.vue` —— 挂到空间路由；数据换了之后重查；搜索暂不可用的说明与重试
- `rxdb-admin-template/apps/react/src/app/pages/dashboard-page.tsx`、`rxdb-admin-template/apps/angular/src/app/pages/dashboard-page.ts`、`rxdb-admin-template/apps/vue/src/app/pages/dashboard-content.vue` —— 按库里注册的实体计数；空间下不渲染最近活动；加同步状态区
- `rxdb-admin-template/apps/react/src/app/pages/dashboard-model.ts`（Angular、Vue 同名）—— 统计卡按注册实体过滤，路由带前缀
- `rxdb-admin-template/apps/react/src/app/shell/record-search.ts`（Angular、Vue 同名）—— 跳转改用实体页基地址
- `rxdb-admin-template/apps/react/src/app/shell/`、`rxdb-admin-template/apps/angular/src/app/shell/`、`rxdb-admin-template/apps/vue/src/app/shell/` —— 在 ADMIN-US-237 新增的空间布局里登记与注销空间的数据记录来源
- `rxdb-admin-template/packages/collaboration/src/client/space-directory.ts`（由 ADMIN-US-237 新增）—— 路由清单加概览与搜索两段
- `rxdb-admin-template/apps/react/src/app/router.tsx`、`rxdb-admin-template/apps/angular/src/app/app.routes.ts`、`rxdb-admin-template/apps/vue/src/app/router.ts` —— 空间子树下两段各接上页面组件；搜索路由连接空间库
- `rxdb-admin-template/apps/react/src/app/i18n/`、`rxdb-admin-template/apps/angular/src/app/i18n/`、`rxdb-admin-template/apps/vue/src/app/i18n/` —— 同步状态区、建立索引与搜索暂不可用的文案，中英文
- `rxdb-admin-template/packages/collaboration/e2e/shell/`（由 ADMIN-US-225 新增的目录）—— 三端共用用例
- `rxdb-admin-template/README.md` —— 「接入一组新业务」第 6 步：统计卡按注册实体查类计数，空间里随实体声明派生，不再逐端补 `useCount`；最近活动只在本机数据下（与 ADMIN-US-246 改第 7 步同批核对）

## References

- [同步、空间与分支体验重做：方案与实施计划](../../plans/sync-workbench-redesign-tasks.md)（平台缺口「working-tree 库与搜索、活动索引的组合验收」、可裁剪项）
- [协作共享契约](../../collaboration-contract.md#下一版规则)：C07、C08
- [决策记录](../../decisions.md)：D-03、D-17、D-18
- [ADMIN-EPIC-007](../../epics/ADMIN-EPIC-007.md)
- 前置：[ADMIN-US-238 团队空间的实体页](ADMIN-US-238-team-space-entity-pages.md)、[ADMIN-US-227 同步工作台内核、三端同名绑定与顶栏同步组](ADMIN-US-227-sync-workbench-kernel-bindings-header.md)（同步状态四项的来源）、[ADMIN-US-242 按角色显隐](ADMIN-US-242-role-based-visibility.md)（功能权限表）、[ADMIN-US-250 本机一致性保护](ADMIN-US-250-local-consistency-multi-tab-undo-boundary.md)（AC#2 的另一个标签页）、[ADMIN-US-256 更新分支：把主干新版本并进仅在此设备或未送审的分支](ADMIN-US-256-update-branch-local-or-unreviewed.md)（AC#2 的更新分支）、[ADMIN-US-265 变更请求收件箱、通知与在线成员进入外壳](ADMIN-US-265-review-inbox-notifications-presence-in-shell.md)（待我审核数）
- 前提验证：[ADMIN-US-226 阶段 0 技术验证与平台缺口立项](ADMIN-US-226-tech-validation-platform-gap-stories.md)（V1、V8，缺口 6 与缺口 22）
- 以本故事为开工条件：[ADMIN-US-267 旧本机数据搬入个人空间与工作台库下线](ADMIN-US-267-migrate-local-data-into-personal-space.md)（步骤二）
- 前置：[ADMIN-US-231 同步中心](ADMIN-US-231-sync-center.md)（AC#3 点开的待推送与待拉取清单）
- 相关：[ADMIN-US-237 空间切换器、空间路由与上下文恢复](ADMIN-US-237-space-switcher-routes-restore.md)、[ADMIN-US-246 实体接入空间](ADMIN-US-246-entity-space-declaration-schema-rollout.md)、[ADMIN-US-258 版本历史、对比与恢复](ADMIN-US-258-version-history-compare-restore.md)、[ADMIN-US-260 工作树：为另一条分支开独立编辑位并集中管理](ADMIN-US-260-worktree-parallel-editing-management.md)、[ADMIN-US-266 个人空间：每个账号自带、推送即上云](ADMIN-US-266-personal-space.md)、[ADMIN-US-268 备份恢复与云端对账](ADMIN-US-268-backup-restore-cloud-reconcile.md)
- 本机数据的同类能力：[ADMIN-US-101 示例实体替换与元数据贯通](../domain/ADMIN-US-101-replace-sample-domain.md)（搜索与命令面板从实体元数据派生）
- 平台能力：[US-306 工作树与提交操作](../../../../requirements/stories/collaboration/US-306-working-tree-commits.md)、[US-702 全文搜索](../../../../requirements/stories/future/US-702-full-text-search.md)
