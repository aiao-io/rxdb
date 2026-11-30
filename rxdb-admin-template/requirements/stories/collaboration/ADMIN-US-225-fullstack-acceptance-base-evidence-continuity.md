---
id: ADMIN-US-225
title: 三端全栈验收基座、角色预置账号与旧验收证据连续性
status: Backlog
priority: High
epic: ADMIN-EPIC-006
created: 2026-11-29
updated: 2026-11-29
tags: [admin, collaboration, e2e, acceptance, tooling, tri-framework]
dependsOn: [ADMIN-US-217, ADMIN-US-220, ADMIN-US-224]
capabilities: []
---

# 用户故事：三端全栈验收基座、角色预置账号与旧验收证据连续性

## 作为/我想要/以便

**作为** 模板维护者，要给后续每条故事写三端浏览器用例，并在每个阶段出口复验旧承诺
**我想要** 一条命令起一个带真实协作后端的一次性栈，栈上备好五个角色账号与两种主干保护的空间，三端跑同一份外壳用例；并有一张逐行对照表和一份用例清单，写明每条旧 AC 的去向与证据入口
**以便** 新故事从阶段 1 起就有三端浏览器证据，保留的旧 AC 不会在界面重做时悄悄失去可运行的用例

## 背景

- 交付阶段：阶段 0，顺序与出口见[计划](../../plans/sync-workbench-redesign-tasks.md#分阶段交付)；归属 [ADMIN-EPIC-006](../../epics/ADMIN-EPIC-006.md)。承接的旧验收：无。本故事不接替任何旧 AC，它产出的对照表决定其余故事各接替哪些（D-23）。
- 现状是两套浏览器用例，各缺一半。三端应用用例（`apps/react-e2e/src/` 的 11 个用例文件，`apps/angular-e2e/e2e.config.ts` 与 `apps/vue-e2e/e2e.config.ts` 把 `testDir` 指向同一目录）跑在模拟认证服务 `apps/react-e2e/auth/e2e-auth-server.mjs` 上：没有命令入口，只读投影一律返回空，进不了任何团队空间（D-10 第 5 条）。协作用例（`packages/collaboration/e2e/` 下 `collaboration.spec.ts` 的 19 条与 `date-import.spec.ts` 的 1 条）跑在 `scripts/e2e-own-stack.sh` 起的一次性栈上，三端各跑一遍（D-11 第 5 条），但只覆盖 /collaboration 页。团队空间进入外壳（D-17）之后，菜单、路由、顶栏与实体页的用例两套都接不住。
- 接线有缺口：只改某一端应用的外壳源码时，`nx affected` 选中的是该应用和三个应用用例项目（以 `apps/react/src/app/shell/workbench-menu.tsx` 实测），不含 `admin-collaboration`；唯一带真实后端的入口 `admin-collaboration:e2e` 不会运行。
- 夹具不够用。`packages/collaboration/scripts/e2e-fixtures.mjs` 的 `/__fixture` 每次建管理员、审核者、第二审核者三个账号，一个默认策略（一个审核阶段）的工作区和一个只有管理员的隔离团队，只给审核者发一份邀请；本地开发种子 `scripts/dev/accounts.mjs` 有管理员、编辑者、审核者、只读成员四个账号和一个团队。两处都没有合并者，也没有零审批阶段的空间与不属于任何空间的账号。现有用例在用例里临时清空审批阶段，并由管理员反复改同一个账号的权限来覆盖显隐，阶段 3 的五角色差异（[ADMIN-US-241](ADMIN-US-241-role-presets-member-management.md)、[ADMIN-US-242](ADMIN-US-242-role-based-visibility.md)）与新账号、非成员的路径（[ADMIN-US-240](ADMIN-US-240-first-use-guidance-empty-states.md)、[ADMIN-US-244](ADMIN-US-244-self-serve-team-space-lifecycle.md)、[ADMIN-US-245](ADMIN-US-245-role-based-invite-landing-card.md)）无从验收。
- 冲突没有浏览器证据。现有用例对合并只断言「未解决冲突：0 · 检查错误：0」，冲突选择一律是空数组；[ADMIN-US-211](ADMIN-US-211-three-way-conflict-preview.md) AC#3 的逐项选择只有引擎层证据。阶段 4 重做冲突界面（[ADMIN-US-255](ADMIN-US-255-readable-diff-conflict-resolution.md)）之前，要先在现有界面上留下一条非零冲突合并的三端用例。
- 证据会断。30 条已交付故事保持 Done（D-23），共 219 行 AC，其中 ADMIN-US-201～224 占 194 行；计划的旧故事处置表只到故事级。[ADMIN-US-228](ADMIN-US-228-terminology-switch-e2e-migration.md) 迁移协作用例、D-17 解散 /collaboration 时，哪条旧 AC 由哪条用例承载没有登记，保留的旧 AC 可能无人察觉地失去用例。

## 范围边界

### In Scope

- 全栈基座：沿用 `admin-collaboration:e2e` 的一次性栈（只装产品迁移，跑完删除，成败都清理），栈上有真实的 Auth、PostgREST、Realtime、命令入口（Node 与 Edge 两种运行模式）与三端产物；改动任一端应用源码都会带上这个入口。
- 角色夹具：一次请求得到五个角色账号（管理员、合并者、编辑者、审核者、只读成员）与两个空间（需要审核：一个审核阶段；直接推送：零审批阶段），五个账号在两个空间都是有效成员；同一次请求可按需追加不属于任何空间的账号。本地开发种子备同一组账号与空间，重复运行不改动已有数据。
- 三端共用的外壳用例目录：三个 Playwright 项目指向同一目录、跑同一份文件。
- 共享用例助手：登录与退出、双账号双上下文、同账号第二标签页、断网与恢复、让命令入口对指定命令返回错误、以页面里的会话直接调用命令入口与只读投影（绕过界面），以及负例断言。
- 首批外壳用例：三端各完成一次真实非零冲突的合并，各有一组绕过界面被拒的负例。
- 旧 AC → 新 AC 逐行对照表，覆盖全部 30 条已交付故事（219 行）。
- 保留 AC 的用例清单与校验脚本，证据按所在层登记，并入产品根的 `test` 目标。

### Out of Scope

- 把协作用例改写到新术语与新入口：[ADMIN-US-228](ADMIN-US-228-terminology-switch-e2e-migration.md)。按 AC 维度的对照表归本故事，按现有用例与 testid 维度的迁移清单归 ADMIN-US-228，两者冲突时以本故事的对照表为准；它的迁移清单里「承载的旧 AC」一列取自本故事的对照表。
- 顶栏同步组、空间路由、实体页、按角色显隐等新界面的用例：由各自故事在本基座上新增（[ADMIN-US-227](ADMIN-US-227-sync-workbench-kernel-bindings-header.md)、[ADMIN-US-237](ADMIN-US-237-space-switcher-routes-restore.md)、[ADMIN-US-238](ADMIN-US-238-team-space-entity-pages.md)、[ADMIN-US-242](ADMIN-US-242-role-based-visibility.md) 等）。
- 自定义权限组合的账号：夹具不预置，由用例以管理员会话调用改权限命令临时生成（[ADMIN-US-242](ADMIN-US-242-role-based-visibility.md)、[ADMIN-US-245](ADMIN-US-245-role-based-invite-landing-card.md)）。
- 本机数据用例（`apps/react-e2e/src/`）改跑真实后端：继续用模拟认证服务；在个人空间上复验归 [ADMIN-US-267](ADMIN-US-267-migrate-local-data-into-personal-space.md)。
- 种子与开发导航里已有账号职责说明的术语切换：[ADMIN-US-228](ADMIN-US-228-terminology-switch-e2e-migration.md)。本故事只新增合并者账号（职责说明直接用计划的用户词）与第二个空间。
- 角色常量：由 [ADMIN-US-227](ADMIN-US-227-sync-workbench-kernel-bindings-header.md) 在协作包新增，种子、夹具与初始管理员改为引用它属 [ADMIN-US-241](ADMIN-US-241-role-presets-member-management.md)。
- 给旧故事加接替注记：在接替故事交付的同一个 PR 里加（D-23），本故事不改旧故事文件。
- 自助创建空间：夹具与种子仍经可信初始化建空间，自助路径归 [ADMIN-US-244](ADMIN-US-244-self-serve-team-space-lifecycle.md)。
- 技术验证与性能、规模基准：[ADMIN-US-226](ADMIN-US-226-tech-validation-platform-gap-stories.md)、[ADMIN-US-248](ADMIN-US-248-space-scale-quota-retention.md)。ADMIN-US-226 的验证用例在同一份 Playwright 配置里另设项目，不计入本故事的三端比对。
- 云上托管项目复验：按 D-12 不是关闭条件，不在本轮。

## 验收标准

| #   | 前置条件                                                                                                                             | 操作                                                                                                                                                        | 预期结果                                                                                                                                                                                                                                                                                                                                                                   | 状态 |
| --- | ------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| 1   | 干净环境：没有残留的一次性栈、测试账号与测试空间                                                                                     | 运行三端全栈用例入口两次：一次全部通过，一次故意让一条用例失败；用例向夹具服务请求一组角色夹具，并要求追加 2 个账号                                         | 两次运行中栈上都只有产品迁移；夹具返回管理员、合并者、编辑者、审核者、只读成员五个账号和两个空间（一个需要审核、一个直接推送），五个账号在两个空间都是有效成员、权限与角色预设一致；追加的 2 个账号不属于任何空间，登录后空间列表为空；七个账号都能在登录页用验证码登录。失败的那次入口以非零状态退出，留下该用例的 trace 与截图。两次结束后栈、测试账号与空间数据全部清除 | ⬜   |
| 2   | 干净的本地开发栈                                                                                                                     | 运行开发种子；管理员改一名成员的权限，并给直接推送空间加回一个审核阶段；再运行一次开发种子                                                                  | 第一次运行后有同样的五个角色账号与两个空间；第二次运行不新增账号、成员与空间，改过的成员权限与审核阶段保持不变                                                                                                                                                                                                                                                             | ⬜   |
| 3   | 角色夹具已就绪                                                                                                                       | 用共享助手分别做四件事：两个账号各开一个浏览器上下文；同一账号在同一上下文再开一个标签页；让页面断网后再恢复；让命令入口对下一条命令返回服务暂不可用（503） | 两个上下文的账号菜单各显示自己的邮箱，经助手读到的当前账号各是自己；第二个标签页不经登录页即进入同一空间；断网期间经助手发出的命令失败且空间状态不变，恢复后不重新登录即可再发一条命令并成功；被设为返回 503 的那条命令失败、空间状态不变，紧接着的下一条命令照常成功                                                                                                      | ⬜   |
| 4   | 需要审核的空间里，编辑者与合并者各自在自己的分支上改了同一条记录：同一字段改成不同的值，另各改一个不同的字段；合并者的修改已进入主干 | 编辑者打开自己的变更请求，逐项选择冲突的取值并生成合并预览；审核者批准，合并者合并到主干                                                                    | 选择之前界面列出这处冲突，批准与合并不可用；审核者打开同一变更请求时没有改冲突取值的控件；合并后主干上该字段等于所选的值，双方各自改的另一个字段都保留                                                                                                                                                                                                                     | ⬜   |
| 5   | 只读成员、编辑者与审核者各有一个有效会话；需要审核的空间里有一个带冲突、作者是编辑者的变更请求                                       | 绕过界面直接调用命令：只读成员调用推送，编辑者调用合并到主干，审核者带冲突选择调用生成合并预览                                                              | 三条命令都被服务端以无权限拒绝（403，错误码 `forbidden`）；每条命令前后空间的分支、版本、主干头与变更请求都没有变化                                                                                                                                                                                                                                                        | ⬜   |
| 6   | 全栈用例入口已接入 Nx；工作区只改了一端应用外壳的一个源码文件                                                                        | 列出 `nx affected -t e2e` 要运行的目标；对另两端各重复一次                                                                                                  | 三次列出的目标里都包含全栈用例入口，且同一次运行里它只执行一遍                                                                                                                                                                                                                                                                                                             | ⬜   |
| 7   | 30 条已交付故事（ADMIN-US-001～004、101、102、201～224，共 219 行 AC）的全部旧 AC                                                    | 运行对照表校验                                                                                                                                              | 每条旧 AC 在对照表里恰有一行，处置是保留、由新 AC 接替、作废三者之一；接替写明新故事与 AC 编号且该 AC 存在，作废写明理由，只被接替一部分的处置为保留、去向列写出被接替的部分；缺行、多行、处置为空或指向不存在的 AC 时校验失败，并逐条列出故事编号与 AC 编号                                                                                                               | ⬜   |
| 8   | 对照表里处置为保留的旧 AC，以及接替它的故事尚未交付的旧 AC                                                                           | 运行用例清单校验，再运行清单登记的全部证据入口                                                                                                              | 每条都登记了至少一个证据入口：浏览器层登记三端共用用例的文件与标题，服务端、部署与文档层登记测试文件或 Nx 目标；登记的文件、标题或 Nx 目标不存在、用例被跳过时校验失败并列出对应的旧 AC；登记的入口全部通过；两项校验都挂在产品根的 `test` 目标上                                                                                                                          | ⬜   |
| 9   | 同一份全栈用例目录                                                                                                                   | 分别以 Angular、React、Vue 应用为目标运行                                                                                                                   | 三端执行的用例文件与用例标题集合相同、结果一致；任一端缺被断言的入口即失败；某端独有的用例文件或按端跳过的用例使运行失败                                                                                                                                                                                                                                                   | ⬜   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据：尚未实现。交付时按 AC 编号补测试文件与复验命令，三端各有同层证据。

## 技术笔记

**基座**

- 全栈用例入口就是 `admin-collaboration:e2e`，不新造第二套栈。`packages/collaboration/scripts/e2e-own-stack.sh` 今天以新的 `SUPABASE_CI_ID` 起隔离栈（`SUPABASE_CI_INIT=none`，不装平台参考 SQL），运行 Playwright，核对 `public` 里 `rxdb_` 开头的对象只有 `rxdb_caller_grants`，最后用 `docker/supabase-ci-down.sh` 整栈删除；清理挂在 EXIT trap 上，没跑完就退出一律按失败处理。这些保持不变，AC#1 的清理与非零退出直接由它保证；`playwright.config.ts` 已配 `trace: 'retain-on-failure'` 与 `screenshot: 'only-on-failure'`。
- `packages/collaboration/scripts/browser-server.mjs` 今天执行迁移、设专用角色口令、按 `ADMIN_E2E_COMMANDS` 起 Node 或 Edge 命令入口、起夹具服务（8309）并托管三端产物（React 8306、Angular 8307、Vue 8308，`/collaboration-api` 反代到命令入口）。拓扑不改，只接入新的夹具路由。
- `packages/collaboration/playwright.config.ts` 今天 `testDir: './e2e'`，`react`、`angular`、`vue` 三个项目各指一端。外壳用例放 `e2e/shell/`（新增），仍由这三个项目运行；已部署目标（`ADMIN_E2E_TARGET=deployed`，经 `rxdb-admin-template:e2e-local` → `admin-collaboration:e2e-deployed` 运行）用同一份文件。
- affected 接线：三个应用用例项目（`rxdb-admin-template-react-e2e`、`rxdb-admin-template-angular-e2e`、`rxdb-admin-template-vue-e2e`）的 `e2e` 目标在 `dependsOn` 里加上 `{ "projects": ["admin-collaboration"], "target": "e2e" }`。改动任一端应用时 affected 选中该端用例项目，全栈入口随之进入任务图，同一次运行里只跑一遍（`admin-collaboration:e2e` 本身已依赖三端的 `build`）。不新增产品成员项目，`rxdb-admin-template/AGENTS.md` 与 `scripts/check-requirements.mjs` 的 `PRODUCT_MEMBERS` 不动。AC#6 以 `nx affected -t e2e --graph` 或试运行列出的任务判定。后续在外壳写真实后端用例的故事（ADMIN-US-227、ADMIN-US-237、ADMIN-US-238、ADMIN-US-242 等）都经这个入口运行。

**角色夹具与种子**

- 在 `scripts/e2e-fixtures.mjs` 的 `fixtureService()` 增加一条角色夹具路由，返回五个账号（各带一次性验证码）与两个空间；请求可带追加账号数，追加的账号与现有夹具一样经 `auth.admin.createUser()` 建出、带验证码，不加入任何空间，供新账号、非成员与邮箱不匹配的受邀人这类路径使用。`/__fixture` 的行为原样保留，现有用例不动。`scripts/deployed-fixtures.mjs` 共用同一个 `fixtureService()`，两种目标都可用；清理沿用它的 `removeRows()` 与 `removeUsers()`。
- 只用现有入口，不新增服务端命令与迁移：空间经 `CollaborationRepository.initialize()` 建，默认策略是一个审核阶段（`src/server/engine.ts` 的 `bootstrap()`）；直接推送空间由管理员再发一条 `policy` 命令把审批阶段清空（`stages: []`，`src/server/membership.ts` 接受零阶段，现有用例也这样做）；成员经 `invite` 与 `accept_invite` 两条命令加入，与界面上邀请、接受是同一条写路径。
- 直接推送空间在本阶段只是「零审批阶段的空间」，合并仍走变更请求；推送即进入主干的命令由 [ADMIN-US-261](ADMIN-US-261-direct-push-to-main.md) 交付，届时夹具不变。
- 角色的权限组合取计划「角色与显隐」的五个预设：管理员 = 六项；合并者 = read、edit、comment、review、merge；编辑者 = read、edit、comment；审核者 = read、comment、review；只读成员 = read。本故事交付时协作包还没有角色常量，组合放在 `scripts/dev/accounts.mjs`（`accounts.spec.mjs` 已对照 `packages/collaboration/src/model.ts` 的 `permissions`），夹具从它取。ADMIN-US-227 在协作包新增 `src/roles.ts` 之后，由 ADMIN-US-241 把种子、角色夹具、`/__fixture` 里审核者的权限与服务端初始管理员改为引用那一份，取值不变，与本故事「`/__fixture` 原样保留」不冲突。
- 种子：`scripts/dev/accounts.mjs` 的 `memberAccounts` 加合并者；`scripts/dev/prepare.mjs` 的 `prepareDevelopment()` 今天只初始化 `deployedWorkspace`（`deploy/scripts/lib/paths.mjs`），改为再初始化一个稳定键的直接推送空间。幂等靠现有机制：`initialize()` 对同一稳定键返回既有空间且不重置策略；清空审批阶段的 `policy` 命令带 `expectedVersion: 1`，策略被改过之后命令以 `stale` 被拒，种子把 `stale` 当作已处理、其他错误照常报错；`ensureMemberships()` 只给还不是有效成员的账号发邀请。
- 开发导航（`scripts/dev/dashboard.mjs`、`dashboard.html`）的账号表来自 `developmentAccounts`，合并者随之出现；第二个空间要另加一行。

**共享助手与负例**

- `e2e/collaboration.spec.ts` 文件内的私有函数 `login`、`logout`、`api`、`act`、`rest`、`rpc`、`state`、`anotherDevice` 与编辑区操作（`createRecord`、`listRecords` 等）移到 `e2e/support/`（新增）并导出，原用例改为引用，断言不改。
- `api()` 就是绕过界面的入口：以页面里的会话向 `/collaboration-api/workspaces/:团队/:应用/commands` 发命令。负例助手断言两件事：响应是 403 与错误码 `forbidden`（`src/server/handler.ts` 的状态码映射）；命令前后经只读投影读到的空间状态（分支、版本、主干头、变更请求）相同。被拒的命令不写审计。后续每条按角色隐藏入口的故事都用它写负例。
- 今天「推送」对应 `task`（建分支，`src/server/tasks.ts` 要求 edit）与 `upload`（上传版本）两条命令，「合并到主干」对应 `merge`（要求 merge），「生成合并预览」对应 `candidate`；`candidate` 只接受变更请求作者（有 edit）或有 merge 的成员（`src/server/governance.ts` 的 `candidateGuards()`），审核者带冲突选择调用即被拒。[ADMIN-US-229](ADMIN-US-229-explicit-push.md)、[ADMIN-US-261](ADMIN-US-261-direct-push-to-main.md) 改命令形态时，负例换成新命令，助手不变。
- 双账号是两个浏览器上下文（现有用例已有 `browser.newContext()` 的写法），断网用上下文的 `setOffline()`（现有用例已有）；同账号第二标签页是同一上下文的 `newPage()`，现有用例里没有，是新写法。三者收成助手后供 [ADMIN-US-232](ADMIN-US-232-needs-attention-divergence-uncertain-session.md)、[ADMIN-US-250](ADMIN-US-250-local-consistency-multi-tab-undo-boundary.md)、[ADMIN-US-252](ADMIN-US-252-offline-start.md) 使用。
- 让命令入口返回错误：用浏览器上下文的 `route()` 拦截发往 `/collaboration-api/workspaces/*/*/commands` 的接下来 n 次请求，按参数返回 503 或 500，不转发到命令入口，所以空间状态不变；撤销拦截后恢复正常。供 [ADMIN-US-232](ADMIN-US-232-needs-attention-divergence-uncertain-session.md)（服务暂不可用与自动重发）、[ADMIN-US-240](ADMIN-US-240-first-use-guidance-empty-states.md)（失败的首次推送）写失败路径。

**非零冲突合并**

- AC#4 跑在需要审核的空间、用现有界面：编辑者的变更请求在「数据变更」页签的「三方合并预览」里出现冲突（`src/client/pr-view.ts` 用 `mergeRecords()` 预览，每处冲突给「采用来源」「保留目标」「自定义」三种选择）。选择控件只对作者（有 edit）或有 merge 的成员出现（同文件的 `canManage`），与服务端口径一致。选择后生成合并预览，审核者批准，合并者合并。合并者的修改可经 `act()` 预先合入主干，不必走界面。
- 用例标题注明承载 ADMIN-US-211 AC#3。[ADMIN-US-228](ADMIN-US-228-terminology-switch-e2e-migration.md) 换术语、[ADMIN-US-255](ADMIN-US-255-readable-diff-conflict-resolution.md) 换界面时只改定位，不删用例。

**对照表与用例清单**

- 对照表放 `requirements/plans/sync-workbench-ac-continuity-verification.md`（新增），每条旧故事一张表，列为：旧 AC 编号、处置（保留 / 接替 / 作废）、去向（新故事与 AC 编号，可多条）、理由或说明、证据入口。只被接替一部分的旧 AC 记为保留，在去向列写出被接替的那一部分（D-23）。计划的旧故事处置表是它的故事级摘要，两者不一致时以逐行表为准并回改计划。
- 数据来源：各新故事背景里的「承接的旧验收」与计划的旧故事处置表。下列情形在新故事里没有一句接替关系可抄，交付时必须逐行登记：
  - 只被接替一部分（记为保留）：[ADMIN-US-224](ADMIN-US-224-team-database-standard-grants.md) AC#2 的后半句「随后任务按现有规则锁定」与 [ADMIN-US-203](ADMIN-US-203-permission-server-isolation.md) AC#6 的「锁定相应上下文」，在降权而仍有查看权时由 [ADMIN-US-233](ADMIN-US-233-permission-change-feedback.md) AC#1 修订；[ADMIN-US-219](ADMIN-US-219-supabase-native-read-realtime.md) AC#7 的数据面由 ADMIN-US-230 接替（恢复后的 ↓N 重算在它的 AC#6），元数据面保留；[ADMIN-US-207](ADMIN-US-207-data-pr-lifecycle.md) AC#5 的后续去向由 ADMIN-US-235 接替，服务端拒绝追加与重开的部分保留；[ADMIN-US-222](ADMIN-US-222-identity-bound-local-databases.md) AC#1 的「打开工作台并录入」由 [ADMIN-US-267](ADMIN-US-267-migrate-local-data-into-personal-space.md) AC#7 改由个人空间承载（267 步骤二交付时），「库名由身份派生、库记下身份」继续成立；[ADMIN-US-206](ADMIN-US-206-draft-sync-offline-recovery.md) AC#5 按契约 C01 修订第 ⑤ 项记为保留：去向列写会话过期与服务端拒绝的一半由 [ADMIN-US-232](ADMIN-US-232-needs-attention-divergence-uncertain-session.md) AC#6 接替、撤权（只指失去查看权，修订第 ⑥ 项）由 ADMIN-US-233 AC#4 接替；「暂停云端、保留原用户的修改、自然过期与显式锁定分别按 C01 处理」保留，233 交付之前撤权的一半按现有行为（锁定该空间、保留修改）由旧用例承载；操作列的「尝试自动重试」改为联网后只自动查询回执、不自动重发，说明列写明；[ADMIN-US-201](ADMIN-US-201-supabase-email-otp-session.md) AC#8 同样按 C01 修订第 ⑤ 项记为保留：「重试」改为联网后只自动查询回执、不自动重发，重发由用户在需要处理的条目上点，这一部分由 ADMIN-US-232 AC#5～AC#7 接替，写进去向列；「先验证身份与当前权限、按原幂等键查询、草稿不删除」保留。
  - 接替且有半句不再成立（说明列写明那半句与理由）：[ADMIN-US-206](ADMIN-US-206-draft-sync-offline-recovery.md) AC#3 由 [ADMIN-US-252](ADMIN-US-252-offline-start.md) AC#1、AC#7 接替，「离线时提交排队」不再成立（D-15；契约下一版规则：离线时推送停用，不存版本、不排队）。
  - 承载随阶段变化（证据入口随阶段更新）：[ADMIN-US-204](ADMIN-US-204-local-context-explicit-import.md) AC#2 阶段 1 由 ADMIN-US-238 AC#6 换入口，阶段 2 由 ADMIN-US-239 接替；[ADMIN-US-221](ADMIN-US-221-task-drafts-on-working-tree.md) AC#3（放弃，保留）阶段 1 的入口在 ADMIN-US-238 的上下文区（它的 AC#7），阶段 2 迁到 ADMIN-US-231 AC#8；[ADMIN-US-202](ADMIN-US-202-team-membership-workspace.md) AC#2 由 ADMIN-US-237 AC#6 接替，阶段 3 由 ADMIN-US-240 AC#1 换成引导页；[ADMIN-US-205](ADMIN-US-205-task-draft-continuous-editing.md) AC#5 由 ADMIN-US-229 接替，其中离开提示与未保存标记由 ADMIN-US-238 AC#4 承载。
  - 只换用例定位或称呼：ADMIN-US-202 AC#5（移除成员）入口随 ADMIN-US-241 换到新成员表，记为保留；[ADMIN-US-217](ADMIN-US-217-production-deployment-operations.md) AC#8 的回滚冒烟（`e2e/deployed-smoke.spec.ts`，今天按「共享数据 · 团队名」标题定位）随 ADMIN-US-238 移除共享数据面板改在空间实体页上核对记录，记为保留；[ADMIN-US-216](ADMIN-US-216-multi-level-approval.md) AC#4 由 ADMIN-US-243 AC#1 接替，「策略版本」改称「主干保护的修订号」；e2e「六项权限独立生效，指定审核人与并行人数门槛不能绕过」里按权限逐项显隐的部分迁到 ADMIN-US-242 的多账号用例，指定审核人与人数门槛的部分保留。
  - 保留但证据要改写：ADMIN-US-216 AC#1、AC#2 的现有证据（`server/engine.spec.ts` 的两条多阶段用例，e2e 的「两阶段审批、在线成员和越权合并拒绝」与上一条）靠同一名审核者满足两个阶段，[ADMIN-US-263](ADMIN-US-263-single-screen-review-merge-checklist.md) 交付后改为多名审核者，证据入口随之更新。
  - 承载者可能 Blocked（说明列写明 Blocked 期间的承载）：[ADMIN-US-222](ADMIN-US-222-identity-bound-local-databases.md) AC#7 由 [ADMIN-US-268](ADMIN-US-268-backup-restore-cloud-reconcile.md) 扩展，268 Blocked 时只对仍保留的旧本机数据成立；[ADMIN-US-003](../platform/ADMIN-US-003-client-i18n.md) AC#5 与 [ADMIN-US-101](../domain/ADMIN-US-101-replace-sample-domain.md) AC#3 的备份恢复步骤由 ADMIN-US-268 复验；阶段 8 在个人空间上复验 ADMIN-US-001～004、101、102 的既有用例时，首页入口（工作台库下线后不存在）、概览最近活动（[ADMIN-US-247](ADMIN-US-247-team-space-search-dashboard.md) 不提供）、备份恢复（归 ADMIN-US-268）三类断言逐条登记去向，其余逐条通过。
- 证据入口按证据所在层登记：浏览器层写三端共用用例的文件路径与用例标题，用例必须在三端共用的目录里（`apps/react-e2e/src/` 或全栈用例目录）；服务端层（单测、集成测试）、部署层（演练脚本）与文档层（文档复核）写测试文件路径或 Nx 目标，文档只能靠人工复核的，登记核对它的测试或门禁目标（如 `requirements-check`）。
- 接替故事交付时，在同一个 PR 里把对应行的证据入口改为新用例（与 D-23 的接替注记同批），清单校验在那之后才允许删除旧用例。
- 校验脚本 `scripts/check-ac-continuity.mjs`（新增），先写 `check-ac-continuity.spec.mjs` 的正负夹具。它核对：旧故事的 AC 行与表行一一对应；处置取值合法；去向指向的新故事与 AC 编号存在；保留的行、以及去向故事尚未 Done 的行，证据入口非空，登记的文件存在、标题能在文件里找到、没有 `skip` / `fixme` / `only`，登记的 Nx 目标在对应项目的 `project.json` 里存在。报错逐条带故事编号与 AC 编号。产品根 `project.json` 加目标并挂进 `test`，与 `requirements-check` 同级。
- AC#9 用 Playwright 的 JSON 报告核对：现有配置已支持用 `ADMIN_E2E_REPORT` 输出报告；只比较 `react`、`angular`、`vue` 三个项目的用例标题集合与结果，出现跳过或缺项即失败；只在已部署目标下运行的项目（`rls`、`otp-*`、`smoke-*`）与 ADMIN-US-226 的验证项目不参与比较。

**三端对称**

- 本故事没有三端各写一份的代码：用例、助手、夹具都只有一份，三端的差别只在 Playwright 项目的 `baseURL`。

## 实现文件

- `rxdb-admin-template/packages/collaboration/scripts/e2e-fixtures.mjs` —— 增加角色夹具路由：五个账号、两个空间、成员关系与验证码，可按需追加不属于任何空间的账号
- `rxdb-admin-template/packages/collaboration/scripts/deployed-fixtures.mjs` —— 已部署目标同样提供角色夹具
- `rxdb-admin-template/packages/collaboration/scripts/browser-server.mjs` —— 接入角色夹具路由，拓扑不变
- `rxdb-admin-template/packages/collaboration/playwright.config.ts` —— 三个项目纳入外壳用例目录；输出供三端比对的报告
- `rxdb-admin-template/packages/collaboration/e2e/collaboration.spec.ts` —— 私有助手移出，断言不改
- `rxdb-admin-template/packages/collaboration/e2e/fixtures.ts` —— 增加角色夹具与追加账号的类型与取用函数
- `rxdb-admin-template/packages/collaboration/e2e/support/`（新增）—— 共享助手：登录、双账号、第二标签页、断网、让命令入口返回错误、绕过界面的命令与读取、负例断言
- `rxdb-admin-template/packages/collaboration/e2e/shell/`（新增）—— 三端共用的外壳用例目录；首批放助手自检、非零冲突合并、绕过界面负例
- `rxdb-admin-template/packages/collaboration/project.json` —— `e2e` 目标的说明写明它是三端全栈用例入口
- `rxdb-admin-template/apps/react-e2e/project.json`、`rxdb-admin-template/apps/angular-e2e/project.json`、`rxdb-admin-template/apps/vue-e2e/project.json` —— `e2e` 目标的 `dependsOn` 加上 `admin-collaboration:e2e`
- `rxdb-admin-template/scripts/dev/accounts.mjs` —— 增加合并者账号与五个角色的权限组合
- `rxdb-admin-template/scripts/dev/accounts.spec.mjs` —— 先写红测试：五个角色、合并者的权限组合
- `rxdb-admin-template/scripts/dev/prepare.mjs`、`rxdb-admin-template/scripts/dev/prepare.spec.mjs` —— 初始化第二个空间并幂等地清空审批阶段（`stale` 视为已处理）
- `rxdb-admin-template/scripts/dev/dashboard.mjs`、`rxdb-admin-template/scripts/dev/dashboard.html`、`rxdb-admin-template/scripts/dev/dashboard.spec.mjs` —— 开发导航列出第二个空间
- `rxdb-admin-template/deploy/scripts/lib/paths.mjs` —— 增加直接推送空间的稳定键
- `rxdb-admin-template/scripts/check-ac-continuity.mjs`（新增）、`rxdb-admin-template/scripts/check-ac-continuity.spec.mjs`（新增）—— 对照表与用例清单的校验及其正负夹具
- `rxdb-admin-template/project.json` —— 新增校验目标并挂进 `test`
- `rxdb-admin-template/requirements/plans/sync-workbench-ac-continuity-verification.md`（新增）—— 旧 AC → 新 AC 逐行对照表与证据入口
- `rxdb-admin-template/requirements/plans/README.md` —— 登记对照表
- `rxdb-admin-template/requirements/verification-report.md` —— 记录基座、角色夹具与首批外壳用例的复验入口

## References

- [同步、空间与分支体验重做：方案与实施计划](../../plans/sync-workbench-redesign-tasks.md)
- [协作共享契约](../../collaboration-contract.md)：C04（冲突选择与合并预览）、C06（主干唯一写入入口）；[下一版规则](../../collaboration-contract.md#下一版规则)
- [决策记录](../../decisions.md)：D-10 第 5 条、D-11 第 5 条、D-12、D-15、D-17、D-23
- [ADMIN-EPIC-006](../../epics/ADMIN-EPIC-006.md)
- 前置：[ADMIN-US-217 协作服务生产部署与运维闭环](ADMIN-US-217-production-deployment-operations.md)
- 前置：[ADMIN-US-220 协作服务只部署 Supabase 即可运行](ADMIN-US-220-supabase-only-deployment.md)
- 前置：[ADMIN-US-224 团队库接入标准 Supabase 适配器：身份核对、成员授权快照与按权限显隐](ADMIN-US-224-team-database-standard-grants.md)（一次性栈与「栈上只有产品迁移」的核对）
- 相关旧故事：[ADMIN-US-211 三方冲突检测与合并预览](ADMIN-US-211-three-way-conflict-preview.md)、[ADMIN-US-201 Supabase 邮箱验证码登录与会话恢复](ADMIN-US-201-supabase-email-otp-session.md)、[ADMIN-US-203 团队操作权限与服务端隔离](ADMIN-US-203-permission-server-isolation.md)、[ADMIN-US-206 草稿云同步、跨设备续作与离线恢复](ADMIN-US-206-draft-sync-offline-recovery.md)、[ADMIN-US-216 多级审批与可配置合并规则](ADMIN-US-216-multi-level-approval.md)、[ADMIN-US-222 本机库按账号隔离：工作台库与团队库按身份命名并绑定](ADMIN-US-222-identity-bound-local-databases.md)
- 后续：[ADMIN-US-226 阶段 0 技术验证与平台缺口立项](ADMIN-US-226-tech-validation-platform-gap-stories.md)、[ADMIN-US-227 同步工作台内核、三端同名绑定与顶栏同步组](ADMIN-US-227-sync-workbench-kernel-bindings-header.md)（角色常量）、[ADMIN-US-228 术语一次切换与协作用例迁移](ADMIN-US-228-terminology-switch-e2e-migration.md)、[ADMIN-US-241 角色预设与成员管理](ADMIN-US-241-role-presets-member-management.md)、[ADMIN-US-255 看得懂的差异与冲突处理](ADMIN-US-255-readable-diff-conflict-resolution.md)
- 用到追加账号与错误注入的故事：[ADMIN-US-232](ADMIN-US-232-needs-attention-divergence-uncertain-session.md)、[ADMIN-US-240](ADMIN-US-240-first-use-guidance-empty-states.md)、[ADMIN-US-242](ADMIN-US-242-role-based-visibility.md)、[ADMIN-US-244](ADMIN-US-244-self-serve-team-space-lifecycle.md)、[ADMIN-US-245](ADMIN-US-245-role-based-invite-landing-card.md)
- 对照表登记的接替故事：[ADMIN-US-233](ADMIN-US-233-permission-change-feedback.md)、[ADMIN-US-252](ADMIN-US-252-offline-start.md)、[ADMIN-US-263](ADMIN-US-263-single-screen-review-merge-checklist.md)、[ADMIN-US-267](ADMIN-US-267-migrate-local-data-into-personal-space.md)、[ADMIN-US-268](ADMIN-US-268-backup-restore-cloud-reconcile.md)
- [验收台账](../../verification-report.md)
