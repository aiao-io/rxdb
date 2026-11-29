---
id: ADMIN-US-225
title: 三端全栈验收基座、角色预置账号与旧验收证据连续性
status: Backlog
priority: High
epic: ADMIN-EPIC-006
created: 2026-11-29
updated: 2026-11-29
tags: [admin, collaboration, e2e, acceptance, tooling, tri-framework]
dependsOn: [ADMIN-US-217, ADMIN-US-220]
capabilities: []
---

# 用户故事：三端全栈验收基座、角色预置账号与旧验收证据连续性

## 作为/我想要/以便

**作为** 模板维护者，要给后续每条故事写三端浏览器用例，并在每个阶段出口复验旧承诺
**我想要** 一条命令起一个带真实协作后端的一次性栈，栈上备好五个角色账号与两种主干保护的空间，三端跑同一份外壳用例；并有一张逐行对照表和一份用例清单，写明每条旧 AC 的去向与证据入口
**以便** 新故事从阶段 1 起就有三端浏览器证据，保留的旧 AC 不会在界面重做时悄悄失去可运行的用例

## 背景

- 交付阶段：阶段 0，顺序与出口见[计划](../../plans/sync-workbench-redesign-tasks.md#分阶段交付)；归属 [ADMIN-EPIC-006](../../epics/ADMIN-EPIC-006.md)。承接的旧验收：无。本故事不接替任何旧 AC，它产出的对照表决定其余故事各接替哪些（D-23）。
- 现状是两套浏览器用例，各缺一半。三端应用用例（`apps/react-e2e/src/` 的 11 个用例文件，`apps/angular-e2e/e2e.config.ts` 与 `apps/vue-e2e/e2e.config.ts` 把 `testDir` 指向同一目录）跑在模拟认证服务 `apps/react-e2e/auth/e2e-auth-server.mjs` 上：没有命令入口，只读投影一律返回空，进不了任何团队空间（D-10 第 5 条）。协作用例（`packages/collaboration/e2e/collaboration.spec.ts` 的 19 条）跑在 `scripts/e2e-own-stack.sh` 起的一次性栈上，三端各跑一遍（D-11 第 5 条），但只覆盖 /collaboration 页。团队空间进入外壳（D-17）之后，菜单、路由、顶栏与实体页的用例两套都接不住。
- 接线有缺口：只改某一端应用的外壳源码时，`nx affected` 选中的只有三个应用用例项目，不含 `admin-collaboration`；唯一带真实后端的入口 `admin-collaboration:e2e` 不会运行。
- 夹具不够用。`packages/collaboration/scripts/e2e-fixtures.mjs` 的 `/__fixture` 每次建管理员、审核者、第二审核者三个账号和一个默认策略（一个审核阶段）的工作区；本地开发种子 `scripts/dev/accounts.mjs` 有管理员、编辑者、审核者、只读成员四个账号和一个团队。两处都没有合并者，也没有零审批阶段的空间。现有用例靠管理员反复改同一个账号的权限来覆盖显隐，阶段 3 的五角色差异（[ADMIN-US-241](ADMIN-US-241-role-presets-member-management.md)、[ADMIN-US-242](ADMIN-US-242-role-based-visibility.md)）无从验收。
- 冲突没有浏览器证据。现有用例对合并只断言「未解决冲突：0 · 检查错误：0」，冲突选择一律是空数组；[ADMIN-US-211](ADMIN-US-211-three-way-conflict-preview.md) AC#3 的逐项选择只有引擎层证据。阶段 4 重做冲突界面（[ADMIN-US-255](ADMIN-US-255-readable-diff-conflict-resolution.md)）之前，要先留下现有界面上的非零冲突基线。
- 证据会断。30 条已交付故事保持 Done（D-23），共 219 行 AC，其中 ADMIN-US-201～224 占 194 行；计划的旧故事处置表只到故事级。[ADMIN-US-228](ADMIN-US-228-terminology-switch-e2e-migration.md) 迁移 19 条协作用例、D-17 解散 /collaboration 时，哪条旧 AC 由哪条用例承载没有登记，保留的旧 AC 可能无人察觉地失去用例。

## 范围边界

### In Scope

- 全栈基座：沿用 `admin-collaboration:e2e` 的一次性栈（只装产品迁移，跑完删除），栈上有真实的 Auth、PostgREST、Realtime、命令入口（Node 与 Edge 两种运行模式）与三端产物；改动任一端应用源码都会带上这个入口。
- 角色夹具：一次请求得到五个角色账号（管理员、合并者、编辑者、审核者、只读成员）与两个空间（需要审核：一个审核阶段；直接推送：零审批阶段），五个账号在两个空间都是有效成员。本地开发种子备同一组账号与空间。
- 三端共用的外壳用例目录：三个 Playwright 项目指向同一目录、跑同一份文件。
- 共享用例助手：登录与退出、双账号双上下文、同账号第二标签页、断网与恢复、以页面里的会话直接调用命令入口与只读投影（绕过界面）。
- 基线证据：三端各完成一次真实非零冲突的合并，各有一组绕过界面被拒的负例。
- 旧 AC → 新 AC 逐行对照表，覆盖全部 30 条已交付故事。
- 保留 AC 的用例清单与校验脚本，并入产品门禁。

### Out of Scope

- 把 19 条协作用例改写到新术语与新入口：[ADMIN-US-228](ADMIN-US-228-terminology-switch-e2e-migration.md)。
- 顶栏同步组、空间路由、实体页、按角色显隐等新界面的用例：由各自故事在本基座上新增（[ADMIN-US-227](ADMIN-US-227-sync-workbench-kernel-bindings-header.md)、[ADMIN-US-237](ADMIN-US-237-space-switcher-routes-restore.md)、[ADMIN-US-238](ADMIN-US-238-team-space-entity-pages.md)、[ADMIN-US-242](ADMIN-US-242-role-based-visibility.md) 等）。
- 本机数据用例（`apps/react-e2e/src/`）改跑真实后端：继续用模拟认证服务；在个人空间上复验归 [ADMIN-US-267](ADMIN-US-267-migrate-local-data-into-personal-space.md)。
- 种子与开发导航里职责说明的术语切换：[ADMIN-US-228](ADMIN-US-228-terminology-switch-e2e-migration.md)。本故事只新增合并者账号与第二个空间。
- 给旧故事加接替注记：在接替故事交付的同一个 PR 里加（D-23），本故事不改旧故事文件。
- 自助创建空间：夹具与种子仍经可信初始化建空间，自助路径归 [ADMIN-US-244](ADMIN-US-244-self-serve-team-space-lifecycle.md)。
- 技术验证与性能、规模基准：[ADMIN-US-226](ADMIN-US-226-tech-validation-platform-gap-stories.md)、[ADMIN-US-248](ADMIN-US-248-space-scale-quota-retention.md)。
- 云上托管项目复验：按 D-12 不是关闭条件，不在本轮。

## 验收标准

| #   | 前置条件                                                                                                                             | 操作                                                                                             | 预期结果                                                                                                                                                                                                                       | 状态 |
| --- | ------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---- |
| 1   | 干净环境：没有残留的一次性栈、测试账号与测试空间                                                                                     | 运行三端全栈用例入口，用例向夹具服务请求一组角色夹具                                             | 栈上只有产品迁移；得到管理员、合并者、编辑者、审核者、只读成员五个账号和两个空间（一个需要审核、一个直接推送），五个账号在两个空间都是有效成员、权限与角色一致，都能在登录页用验证码登录；运行结束后栈、账号与空间数据全部清除 | ⬜   |
| 2   | 干净的本地开发栈                                                                                                                     | 连续运行两次开发种子                                                                             | 第一次得到同样的五个角色账号与两个空间；第二次不新增账号、成员与空间，不重置已在界面上改过的成员权限与主干保护                                                                                                                 | ⬜   |
| 3   | 角色夹具已就绪                                                                                                                       | 用共享助手分别做三件事：两个账号各开一个浏览器上下文；同一账号再开一个标签页；让页面断网后再恢复 | 两个账号的会话互不串用；第二个标签页不用再登录即进入同一空间；断网期间命令入口收不到该页面的请求，恢复后不重新登录即可继续操作                                                                                                 | ⬜   |
| 4   | 需要审核的空间里，编辑者与合并者各自在自己的分支上改了同一条记录：同一字段改成不同的值，另各改一个不同的字段；合并者的修改已进入主干 | 编辑者打开自己的变更请求，逐项选择冲突的取值并生成合并预览；审核者批准，合并者合并               | 选择之前界面列出这处冲突，不能批准也不能合并；只有审核权的审核者不能改冲突的取值；合并后主干上该字段等于所选的值，双方各自改的其他字段都保留                                                                                   | ⬜   |
| 5   | 只读成员与编辑者各有一个有效会话                                                                                                     | 绕过界面直接调用命令：只读成员调用推送，编辑者调用合并到主干                                     | 服务端都以无权限拒绝；空间的分支、版本、主干与变更请求没有变化                                                                                                                                                                 | ⬜   |
| 6   | 全栈用例入口已接入 Nx                                                                                                                | 分别做两件事：让一条用例失败后运行入口；只改任一端应用的外壳源码后列出受影响的 e2e 目标          | 失败时入口以非零状态退出，留下失败用例的 trace 与截图，栈与测试账号仍被清除；受影响的目标里包含全栈用例入口                                                                                                                    | ⬜   |
| 7   | 30 条已交付故事（ADMIN-US-001～004、101、102、201～224）的全部旧 AC                                                                  | 运行对照表校验                                                                                   | 每条旧 AC 在对照表里恰有一行，处置是保留、由新 AC 接替、作废三者之一；接替写明新故事与 AC 编号且该 AC 存在，作废写明理由；缺行、多行、处置为空或指向不存在的 AC 时校验失败                                                     | ⬜   |
| 8   | 对照表里处置为保留的旧 AC，以及接替它的故事尚未交付的旧 AC                                                                           | 运行用例清单校验；在任一阶段出口运行清单登记的入口                                               | 每条都登记了至少一个证据入口：浏览器层登记三端共用用例的文件与标题，其余层登记测试文件或 Nx 目标；登记的文件或标题不存在、用例被跳过时校验失败；登记的入口全部通过，没有被删除或跳过的                                         | ⬜   |
| 9   | 同一份全栈用例目录                                                                                                                   | 分别以 Angular、React、Vue 应用为目标运行                                                        | 三端执行的用例文件与用例标题集合相同、结果一致；任一端缺被断言的入口即失败；某端独有的用例文件或按端跳过的用例使运行失败                                                                                                       | ⬜   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据：尚未实现。交付时按 AC 编号补测试文件与复验命令，三端各有同层证据。

## 技术笔记

**基座**

- 不新造第二套栈。`packages/collaboration/scripts/e2e-own-stack.sh` 今天以新的 `SUPABASE_CI_ID` 起隔离栈（`SUPABASE_CI_INIT=none`，不装平台参考 SQL），运行 Playwright，核对 `public` 里 `rxdb_` 开头的对象只有 `rxdb_caller_grants`，最后用 `docker/supabase-ci-down.sh` 整栈删除；没跑完就退出一律按失败处理。这些保持不变，AC#1 与 AC#6 的清理直接由它保证。
- `packages/collaboration/scripts/browser-server.mjs` 今天执行迁移、设专用角色口令、按 `ADMIN_E2E_COMMANDS` 起 Node 或 Edge 命令入口、起夹具服务（8309）并托管三端产物（React 8306、Angular 8307、Vue 8308，`/collaboration-api` 反代到命令入口）。拓扑不改，只接入新的夹具路由。
- `packages/collaboration/playwright.config.ts` 今天 `testDir: './e2e'`，三个项目各指一端。外壳用例放 `e2e/shell/`（新增），仍由这三个项目运行；已部署目标（`ADMIN_E2E_TARGET=deployed`，即 `rxdb-admin-template:e2e-local`）用同一份文件。
- affected 接线二选一，实现时定：三个应用用例项目的 `e2e` 目标在 `dependsOn` 里加上 `admin-collaboration:e2e`（同一次任务图里只跑一遍）；或新建一个隐式依赖三端应用的用例项目承载全栈入口，这时要同步更新产品成员约定（`rxdb-admin-template/AGENTS.md`、`scripts/check-requirements.mjs` 的 `PRODUCT_MEMBERS`）。

**角色夹具与种子**

- 在 `scripts/e2e-fixtures.mjs` 的 `fixtureService()` 增加一条角色夹具路由，返回五个账号（各带一次性验证码）与两个空间。`/__fixture` 原样保留，现有 19 条用例不动。`scripts/deployed-fixtures.mjs` 共用同一个 `fixtureService()`，两种目标都可用。
- 只用现有入口，不新增服务端命令与迁移：空间经 `CollaborationRepository.initialize()` 建，默认策略是一个审核阶段（`src/server/engine.ts` 的 `bootstrap()`）；直接推送空间由管理员再发一条 `policy` 命令把审批阶段清空（`stages: []`，`src/server/membership.ts` 接受零阶段）；成员经 `invite` 与 `accept_invite` 两条命令加入，与界面上邀请、接受是同一条写路径。
- 直接推送空间在本阶段只是「零审批阶段的空间」，合并仍走变更请求；推送即进入主干的命令由 [ADMIN-US-261](ADMIN-US-261-direct-push-to-main.md) 交付，届时夹具不变。
- 角色的权限组合取计划「角色与显隐」的五个预设：管理员 = 六项；合并者 = read、edit、comment、review、merge；编辑者 = read、edit、comment；审核者 = read、comment、review；只读成员 = read。现在放在 `scripts/dev/accounts.mjs`（`accounts.spec.mjs` 已对照 `packages/collaboration/src/model.ts` 的 `permissions`），夹具从它取；[ADMIN-US-241](ADMIN-US-241-role-presets-member-management.md) 把预设常量放进协作包后改为引用那一份。
- 种子：`scripts/dev/accounts.mjs` 的 `memberAccounts` 加合并者；`scripts/dev/prepare.mjs` 的 `prepareDevelopment()` 今天只初始化 `deployedWorkspace`（`deploy/scripts/lib/paths.mjs`），改为再初始化一个稳定键的直接推送空间。幂等靠现有机制：`initialize()` 对同一稳定键返回既有空间且不重置策略；清空审批阶段的 `policy` 命令带 `expectedVersion: 1`，策略被改过之后不再命中；`ensureMemberships()` 只给还不是有效成员的账号发邀请。
- 开发导航（`scripts/dev/dashboard.mjs`、`dashboard.html`）列出第五个账号与第二个空间。

**共享助手与负例**

- `e2e/collaboration.spec.ts` 文件内的私有函数 `login`、`logout`、`api`、`act`、`rest`、`rpc`、`state` 与编辑区操作（`createRecord`、`listRecords` 等）移到 `e2e/support/`（新增）并导出，原用例改为引用，断言不改。
- `api()` 就是绕过界面的入口：以页面里的会话向 `/collaboration-api/workspaces/:团队/:应用/commands` 发命令。负例助手断言两件事：响应是 403 与错误码 `forbidden`；命令前后经只读投影读到的空间状态（分支、版本、主干头、变更请求）相同。后续每条按角色隐藏入口的故事都用它写负例。
- 今天「推送」对应 `task`（建分支）与 `upload`（上传版本）两条命令，「合并到主干」对应 `merge`。[ADMIN-US-229](ADMIN-US-229-explicit-push.md)、[ADMIN-US-261](ADMIN-US-261-direct-push-to-main.md) 改命令形态时，负例换成新命令，助手不变。
- 断网用浏览器上下文的离线开关；第二标签页是同一上下文的新页面；双账号是两个上下文。现有用例里已有这三种写法，收成助手后供 [ADMIN-US-232](ADMIN-US-232-needs-attention-divergence-uncertain-session.md)、[ADMIN-US-250](ADMIN-US-250-local-consistency-multi-tab-undo-boundary.md)、[ADMIN-US-252](ADMIN-US-252-offline-start.md) 使用。

**非零冲突合并**

- AC#4 跑在需要审核的空间、用现有界面：编辑者的变更请求在「数据变更」里出现冲突（`src/client/pr-view.ts` 用 `mergeRecords()` 预览，并渲染取来源、取目标、自定义三种选择），选择后生成合并预览，审核者批准，合并者合并。
- 用例标题注明承载 ADMIN-US-211 AC#3。[ADMIN-US-228](ADMIN-US-228-terminology-switch-e2e-migration.md) 换术语、[ADMIN-US-255](ADMIN-US-255-readable-diff-conflict-resolution.md) 换界面时只改定位，不删用例。

**对照表与用例清单**

- 对照表放 `requirements/plans/sync-workbench-ac-continuity-verification.md`（新增），每条旧故事一张表，列为：旧 AC 编号、处置（保留 / 接替 / 作废）、去向（新故事与 AC 编号，可多条）、理由或说明、证据入口。只被接替一部分的旧 AC 记为保留，在去向列写出被接替的那一部分。计划的旧故事处置表是它的故事级摘要，两者不一致时以逐行表为准并回改计划。
- 证据入口三种写法：浏览器用例写文件路径与用例标题；单测、集成测试与脚本写文件路径或 Nx 目标；只能靠文档复核的写文档路径。浏览器用例必须在三端共用的目录里（`apps/react-e2e/src/` 或全栈用例目录）。
- 校验脚本 `scripts/check-ac-continuity.mjs`（新增），先写 `check-ac-continuity.spec.mjs` 的正负夹具。它核对：旧故事的 AC 行与表行一一对应；处置取值合法；去向指向的新故事与 AC 编号存在；保留的行、以及去向故事尚未 Done 的行，证据入口非空，登记的文件存在、标题能在文件里找到、没有 `skip` / `fixme` / `only`。产品根 `project.json` 加目标并挂进 `test`，与 `requirements-check` 同级。
- AC#9 用 Playwright 的 JSON 报告核对：现有配置已支持用 `ADMIN_E2E_REPORT` 输出报告；比较三个项目的用例标题集合与结果，出现跳过或缺项即失败。

**三端对称**

- 本故事没有三端各写一份的代码：用例、助手、夹具都只有一份，三端的差别只在 Playwright 项目的 `baseURL`。

## 实现文件

- `rxdb-admin-template/packages/collaboration/scripts/e2e-fixtures.mjs` —— 增加角色夹具路由：五个账号、两个空间、成员关系与验证码
- `rxdb-admin-template/packages/collaboration/scripts/deployed-fixtures.mjs` —— 已部署目标同样提供角色夹具
- `rxdb-admin-template/packages/collaboration/scripts/browser-server.mjs` —— 接入角色夹具路由，拓扑不变
- `rxdb-admin-template/packages/collaboration/playwright.config.ts` —— 三个项目纳入外壳用例目录；输出供三端比对的报告
- `rxdb-admin-template/packages/collaboration/e2e/collaboration.spec.ts` —— 私有助手移出，断言不改
- `rxdb-admin-template/packages/collaboration/e2e/fixtures.ts` —— 增加角色夹具的类型与取用函数
- `rxdb-admin-template/packages/collaboration/e2e/support/`（新增）—— 共享助手：登录、双账号、第二标签页、断网、绕过界面的命令与读取、负例断言
- `rxdb-admin-template/packages/collaboration/e2e/shell/`（新增）—— 三端共用的外壳用例目录；首批放助手自检、非零冲突合并、绕过界面负例
- `rxdb-admin-template/packages/collaboration/project.json` —— `e2e` 目标的说明与接线
- `rxdb-admin-template/apps/react-e2e/project.json`、`rxdb-admin-template/apps/angular-e2e/project.json`、`rxdb-admin-template/apps/vue-e2e/project.json` —— 应用源码变更时带上全栈用例入口
- `rxdb-admin-template/scripts/dev/accounts.mjs` —— 增加合并者账号与五个角色的权限组合
- `rxdb-admin-template/scripts/dev/accounts.spec.mjs` —— 先写红测试：五个角色、合并者的权限组合
- `rxdb-admin-template/scripts/dev/prepare.mjs`、`rxdb-admin-template/scripts/dev/prepare.spec.mjs` —— 初始化第二个空间并幂等地清空审批阶段
- `rxdb-admin-template/scripts/dev/dashboard.mjs`、`rxdb-admin-template/scripts/dev/dashboard.html` —— 开发导航列出第五个账号与第二个空间
- `rxdb-admin-template/deploy/scripts/lib/paths.mjs` —— 增加直接推送空间的稳定键
- `rxdb-admin-template/scripts/check-ac-continuity.mjs`（新增）、`rxdb-admin-template/scripts/check-ac-continuity.spec.mjs`（新增）—— 对照表与用例清单的校验及其正负夹具
- `rxdb-admin-template/project.json` —— 新增校验目标并挂进 `test`
- `rxdb-admin-template/requirements/plans/sync-workbench-ac-continuity-verification.md`（新增）—— 旧 AC → 新 AC 逐行对照表与证据入口
- `rxdb-admin-template/requirements/plans/README.md` —— 登记对照表
- `rxdb-admin-template/requirements/verification-report.md` —— 记录基座、角色夹具与基线证据的复验入口

## References

- [同步、空间与分支体验重做：方案与实施计划](../../plans/sync-workbench-redesign-tasks.md)
- [协作共享契约](../../collaboration-contract.md)：C04（冲突选择与合并预览）、C06（主干唯一写入入口）
- [决策记录](../../decisions.md)：D-10 第 5 条、D-11 第 5 条、D-12、D-17、D-23
- [ADMIN-EPIC-006](../../epics/ADMIN-EPIC-006.md)
- 前置：[ADMIN-US-217 协作服务生产部署与运维闭环](ADMIN-US-217-production-deployment-operations.md)
- 前置：[ADMIN-US-220 协作服务只部署 Supabase 即可运行](ADMIN-US-220-supabase-only-deployment.md)
- 相关旧故事：[ADMIN-US-211 三方冲突检测与合并预览](ADMIN-US-211-three-way-conflict-preview.md)、[ADMIN-US-203 团队操作权限与服务端隔离](ADMIN-US-203-permission-server-isolation.md)、[ADMIN-US-224 团队库接入标准 Supabase 适配器](ADMIN-US-224-team-database-standard-grants.md)
- 后续：[ADMIN-US-226 阶段 0 技术验证与平台缺口立项](ADMIN-US-226-tech-validation-platform-gap-stories.md)、[ADMIN-US-228 术语一次切换与协作用例迁移](ADMIN-US-228-terminology-switch-e2e-migration.md)
- [验收台账](../../verification-report.md)
