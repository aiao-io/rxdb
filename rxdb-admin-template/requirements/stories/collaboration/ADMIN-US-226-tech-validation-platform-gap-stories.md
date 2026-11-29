---
id: ADMIN-US-226
title: 阶段 0 技术验证与平台缺口立项
status: Backlog
priority: High
epic: ADMIN-EPIC-006
created: 2026-11-29
updated: 2026-11-29
tags: [admin, collaboration, validation, platform-gap, working-tree]
dependsOn: [ADMIN-US-225]
capabilities: [rxdb:US-306, rxdb:US-314, rxdb:US-319]
---

# 用户故事：阶段 0 技术验证与平台缺口立项

## 作为/我想要/以便

**作为** 模板维护者，要决定阶段 1～8 的哪些故事可以排期
**我想要** 十项承重假设各有通过或不通过的结论、实测数据与复验命令，平台缺口在根需求里有故事编号，工作树有「排入阶段 5」或「本轮不交付」的结论
**以便** 后续阶段不建立在没验证的前提上；不通过的项在开工前就知道哪些故事改期、换做法或保持 Blocked

## 背景

- 交付阶段：阶段 0，顺序与出口见[计划](../../plans/sync-workbench-redesign-tasks.md#分阶段交付)；归属 [ADMIN-EPIC-006](../../epics/ADMIN-EPIC-006.md)。承接的旧验收：无。阶段 0 的出口要求十项验证各有结论与改期方案、工作树有去留结论。
- 数据通道不变（D-14），本机的用法变了。今天一个团队库同一时刻只开一个任务，主干镜像分支 `main` 只经导入推进，所有动作在一个标签页里串行（`packages/collaboration/src/client/team-tasks.ts`）。新模型里每个成员常驻一条工作分支（D-16），每次拉取都要「切到主干镜像 → 导入 → 以新主干重建工作分支并重放修改 → 切回」。平台的 `importCommits()` 只落在激活分支、要求工作树干净、挂在可写检出位时返回 `not_main_checkout`，整次导入还是撤销栈上的一步（`packages/rxdb-plugin-working-tree/src/working-tree/import-command.ts`）。这条路径在万级数据、多标签页与撤销栈上都没有运行过。
- 「拉取即可见」「更新分支」「接替」「直接推送」依赖同一件事：在新起点上重放分支的修改，结果与服务端合并预览逐字一致（D-20）。两端共用的字段级合并是 `packages/collaboration/src/records.ts` 的 `mergeRecords()`，但重放要经真实的本机库写入，删除与修改交叉、唯一键、关联记录这些边角没有对照过。不一致的后果是用户更新分支后少一处修改。
- 团队空间进外壳（D-17）要求三端原生实体页在路由子树里读写空间库。今天只有协作页里的编辑区这样做：React 另起一个根并包上 `RxDBProvider`，Angular 建子环境注入器重新提供 `RxDB` 与 `Dialog`（三端的 `apps/*/src/app/pages/team-editor-renderer`）。根 [US-240](../../../../requirements/stories/framework/US-240-swap-rxdb-instance-on-identity-change.md) 记着 Angular 的 `provideRxDB()` 与 Vue 的 `provide` 注入的实例在应用生命周期内固定。
- 协作包自己没有跨标签页协调：`packages/collaboration/src` 的非测试源码里没有 Web Locks 与 BroadcastChannel 调用；平台的 `RxDBTabsGateway` 只跨标签页转发实体事件，不通知激活分支变化。产品固定的存储组合是 sqlite-wasm 主线程 + IndexedDB（`vfs: 'idb'`）。
- 计划列了 14 项平台缺口，其中 4 项阻塞 3 条产品故事（ADMIN-US-247、ADMIN-US-260、ADMIN-US-268），其余各有不依赖平台交付的做法。根 epic-015 与 epic-017 把「Admin 协作链路保持现状」写成了平台边界，与 D-14 相悖，要同批改写（D-23）。工作树以三项可验证条件为前置（D-22），结论在本故事给出。

## 范围边界

### In Scope

- 十项技术验证（V1～V10，清单见技术笔记），每项产出结论、实测数据、复验命令与不通过时的处置。
- 验证记录文档与证据数据，登记进计划目录。
- 根 requirements 立项：14 项平台缺口各有平台故事编号；根 epic-015、epic-017 的措辞按 D-14 改写；工作树的准入评审记录。
- 工作树去留结论，并取得产品负责人确认。
- 回填：计划的平台缺口表、相关产品故事的 `capabilities` 与状态（不通过项标 Blocked）。

### Out of Scope

- 为不通过的项做替代实现：不做。按技术笔记的处置改期、换计划里已写明的做法，或等平台交付。
- 平台缺口本身的实现：根 requirements 的平台故事。
- 推送、拉取、更新分支的产品实现：[ADMIN-US-229](ADMIN-US-229-explicit-push.md)、[ADMIN-US-230](ADMIN-US-230-explicit-pull-visible.md)、[ADMIN-US-256](ADMIN-US-256-update-branch-local-or-unreviewed.md)。本故事只留验证原型与对照套件，不接进三端应用的生产路由。
- 5 万版本规模与长期增长的预算复测：[ADMIN-US-248](ADMIN-US-248-space-scale-quota-retention.md)。
- 自助建空间与批准保留的安全评审：[ADMIN-US-244](ADMIN-US-244-self-serve-team-space-lifecycle.md)、[ADMIN-US-264](ADMIN-US-264-keep-approvals-on-clean-advance.md)。
- 验收基座与角色夹具：[ADMIN-US-225](ADMIN-US-225-fullstack-acceptance-base-evidence-continuity.md)。本故事的浏览器层验证跑在它上面。

### 前置的平台能力

- 已有，本故事直接调用并验证它们的组合行为：工作树与提交（[US-306](../../../../requirements/stories/collaboration/US-306-working-tree-commits.md)）、导入远端提交（[US-319](../../../../requirements/stories/collaboration/US-319-remote-commit-import.md)）、放弃与恢复回写业务表（[US-320](../../../../requirements/stories/collaboration/US-320-discard-restore-projection.md)）、可写检出位（[US-314](../../../../requirements/stories/collaboration/US-314-writable-worktrees.md)）、撤销与重做（[US-302](../../../../requirements/stories/collaboration/US-302-undo-redo.md)）、本地数据库备份与恢复（[US-217](../../../../requirements/stories/adapter/US-217-local-database-backup-restore.md)）。
- 没有，由本故事在根需求立项：见技术笔记「平台缺口立项」。产品故事的 `capabilities` 只引用已存在的平台故事，新编号分配后回填。

## 验收标准

| #   | 前置条件                                                                                                                                                           | 操作                                                                                                                                                                                         | 预期结果                                                                                                                                                                                                                                                                                                         | 状态 |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| 1   | 三端应用各有本机数据库与两个空间库，三者的记录互不相同                                                                                                             | 把实体页挂在路由子树里并换绑到空间库，在本机数据与两个空间之间往返切换 20 次，每处打开列表、详情对话框与关联选择器并保存一条记录                                                             | 每处读写的都是该路由对应的库，另两个库的内容不变；切走后原空间库已关闭，实体类每次重新克隆且不报重复注册；任一端做不到即判不通过，ADMIN-US-237、ADMIN-US-238 不开工，出路上报产品负责人                                                                                                                          | ⬜   |
| 2   | 空间主干有 1 万条记录，本机落后 100 个版本，工作分支上有 100 条未推送的修改；存储为 sqlite-wasm 主线程 + IndexedDB                                                 | 执行完整拉取（切到主干镜像、导入、以新主干重建工作分支并重放修改、切回）10 轮，分步计时                                                                                                      | 记录各步耗时；整轮 p95 不超过 3 秒判通过；不通过时按超时的步骤处置：只是重建与重放超时，ADMIN-US-230 改为拉取后常驻提示加一键更新；切换与导入本身超时，ADMIN-US-230、ADMIN-US-235 保持 Blocked，等平台交付导入到非激活分支                                                                                       | ⬜   |
| 3   | 同一账号在两个标签页打开同一空间，停在同一条工作分支上                                                                                                             | 一个标签页连续拉取与切换分支 200 轮，另一个标签页同时持续保存记录；再在单个标签页里于拉取前后的随机时刻保存 200 轮                                                                           | 每条保存都落在保存当时界面标明的分支上或被拦下并提示，没有丢失，存储不报错；落到主干镜像的写入全部被检测出来并修复，每轮结束主干镜像没有本机修改；两个标签页时出现一例，ADMIN-US-250 改为同一空间同一时刻只有一个标签页可编辑；单个标签页也出现，ADMIN-US-230、ADMIN-US-250 保持 Blocked，等平台交付分支级写保护 | ⬜   |
| 4   | 定向场景（主干删除了分支改过的记录、分支删除了主干改过的记录、双方新建的记录撞唯一键、分支新建的记录引用了主干已删除的记录、同一字段冲突并带选择）加随机历史       | 在本机把分支的修改重放到最新主干，与服务端对同一组输入生成的合并预览比对；再推送重放后的分支并生成合并预览                                                                                   | 记录内容逐字一致，冲突清单逐项一致；推送被服务端接受，新的合并预览没有冲突；任一处不一致登记为阻塞，ADMIN-US-230 的自动带入与 ADMIN-US-256、ADMIN-US-257、ADMIN-US-261 保持 Blocked，修复并复验后解除                                                                                                            | ⬜   |
| 5   | 1 万条记录、1000 个版本的空间；命令入口是 Edge Function，限额与线上相同（CPU 硬限 2 秒、内存 256 MB）                                                              | 在一个请求里完成直接推送的三步（上传版本、生成合并预览、合并到主干），分别改动 100、1000、5000、10000 条记录并测量                                                                           | 给出各档的 CPU 与内存；5000 条一档 CPU 不超过 1.5 秒、内存不超过 128 MB 判通过；不通过时把直接推送的单次上限下调到达标的最大档并写回 ADMIN-US-261；1000 条仍不达标，ADMIN-US-261 与 ADMIN-US-266 不进入本轮                                                                                                      | ⬜   |
| 6   | 启用了版本能力的空间库（sqlite-wasm 主线程 + IndexedDB）                                                                                                           | 逐项运行三项组合验证：导入并清空撤销栈后刷新页面再尝试撤销（单个标签页、另一个标签页一直开着各一次）；装上搜索与活动索引后切分支、导入、放弃修改再搜索；备份后恢复到空库，再保存、推送、拉取 | 每项有通过或不通过的结论：撤销不通过，在根需求立项，ADMIN-US-250 的撤销边界在平台交付撤销开关之前保持 Blocked；搜索不通过，ADMIN-US-247 标为 Blocked；备份恢复不通过，ADMIN-US-268 标为 Blocked                                                                                                                  | ⬜   |
| 7   | 工作树的三项前置：根 epic-006 对 Admin 场景的准入评审；sqlite-wasm 主线程 + IndexedDB 上一个标签页在主工作树、另一个标签页在新开的工作树；在工作树里导出版本并上传 | 发起评审，运行两项浏览器级验证                                                                                                                                                               | 三项全部通过，结论为「排入阶段 5」；任一项不通过，结论为「本轮不交付」，ADMIN-US-260 标为 Blocked、入口不出现，并取得产品负责人确认；结论写进验证记录与计划                                                                                                                                                      | ⬜   |
| 8   | 计划「平台缺口与替代做法」的 14 项缺口                                                                                                                             | 在根 requirements 立项，运行根需求门禁与产品需求门禁                                                                                                                                         | 每项缺口有平台故事编号（已登记的引用现有编号），故事写明 Admin 踩到的症状与平台交付前的做法；根 epic-015、epic-017 里「Admin 协作链路保持现状」的措辞已按 D-14 改写；两道门禁通过；计划的缺口表与相关产品故事已回填编号，被阻塞的产品故事在平台故事交付前保持 Backlog 或 Blocked                                 | ⬜   |
| 9   | 十项验证全部跑完                                                                                                                                                   | Angular、React、Vue 各运行实体页换绑的同名用例，并检查验证记录                                                                                                                               | 三端结论一致，任一端不同按不通过登记并注明是哪一端；记录里十项各有结论、实测数据、复验命令与不通过时的处置，没有待定项，与框架无关的存储层和服务端验证注明只跑一份；不通过项对应的产品故事状态与计划已按处置更新                                                                                                 | ⬜   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据：尚未实现。交付时按 AC 编号补测试文件与复验命令，三端各有同层证据。

## 技术笔记

**通则**

- 不新增服务端命令与迁移，不依赖平台新能力。验证原型放测试与脚本目录，不接进三端应用的生产路由，也不给生产代码加调试开关。
- 浏览器层验证跑在 [ADMIN-US-225](ADMIN-US-225-fullstack-acceptance-base-evidence-continuity.md) 的一次性栈上，存储固定为 sqlite-wasm 主线程 + IndexedDB。需要直接驱动空间库的验证（V2、V3、V4、V7、V8、V9、V10）用一张测试专用页打开团队库：`openTeamDatabase()` 加上与三端相同的 `teamDatabaseOptions()` 配置（`packages/collaboration/src/client/team-database.ts`）；两个标签页用同一浏览器上下文的两个页面。
- 阈值（V2 的 3 秒，V6 的 1.5 秒与 128 MB，V3、V4 的 200 轮）是提案，产品负责人确认后生效；调整时同步改对应 AC。V6 的口径沿用 ADMIN-US-220 AC#3：限额与线上相同，再看余量。
- 结论写进 `requirements/plans/sync-workbench-validation-verification.md`（新增），数据放 `requirements/plans/evidence/`。每项四栏：结论、数据、复验命令、处置。
- 与框架有关的只有 V1。其余存储层与服务端验证与框架无关，只跑一份；各端的活动索引插件（`apps/*/src/app/rxdb/workbench-activity-index.ts`）三份内容相同，V8 取一份。

**验证清单**

| 编号 | 假设                                                         | 做法                                                                                                                                                                                                                                                                                          | 通过口径                                                                                                                                                         | 不通过时的处置                                                                                                                                                                                                        | 对应计划条目                                                      |
| ---- | ------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| V1   | 三端原生实体页能在路由子树里换绑到空间库，实体类可反复克隆   | 三端各一份同名同断言的用例：真实的 `EntityList`（不是现有 `team-editor.spec` 里的列表替身）挂在各端路由器的子树里，子树覆盖注入的库（React 嵌套 `RxDBProvider`，Angular 路由级 providers 重新提供 `RxDB` 与 `Dialog`，Vue 路由包裹组件 `provide`）；另在一次性栈上往返切换两个空间 20 次      | 列表、详情对话框、关联选择器与保存都读写子树里的库；切走后旧库已 `destroy()`；`cloneEntityClasses()` 每次得到新类且不报重复注册                                  | ADMIN-US-237、ADMIN-US-238 不开工，阶段 1 顺延；出路（进入空间时整页重新载入，或等根 US-240）交产品负责人定                                                                                                           | D-17 的前提；计划的缺口表没有这一项，立项时补一行                 |
| V2   | 万级数据下一次完整拉取的延迟可接受                           | 测试专用页：主干 1 万条记录，本机落后 100 个版本（每个版本改 5 条），工作分支 100 条未推送修改；`switchBranch('main')`、`importCommits()`、`createBranchFromCommit()` 加重放、切回，10 轮分步计时，计到活查询重跑稳定为止                                                                     | 整轮 p95 不超过 3 秒                                                                                                                                             | 只是重建与重放超时：ADMIN-US-230 去掉自动带入，改为常驻提示加一键更新（更新归 ADMIN-US-256），不改期。切换与导入本身超时：ADMIN-US-230 与同样要切换并导入的 ADMIN-US-235 保持 Blocked，等缺口 1 交付，阶段 1 出口顺延 | 缺口 1；风险「每次拉取要切到主干镜像…」                           |
| V3   | 两个标签页共用主检出位时，产品的锁与广播足以让保存不写错分支 | 同一浏览器上下文的两个页面开同一个空间库；甲连续拉取、切换分支 200 轮，乙持续保存。先测不加协调的现状，再测加上 Web Locks 互斥与广播后重读                                                                                                                                                    | 加协调后：每条保存都落在保存当时所在的分支上或被拦下，没有丢失，没有存储报错，乙不刷新即读到甲切换后的数据                                                       | ADMIN-US-250 改为同一空间同一时刻只有一个标签页可编辑，其余标签页只读并说明；缺口 4 的平台故事从「补证据」改为「激活分支变更通知」；ADMIN-US-260 随 V10 一并判定                                                      | 缺口 4；风险「本机主干保护靠锁、遮罩、清栈与修复…」               |
| V4   | 单个标签页里，拉取窗口内在途的保存不会静默留在主干镜像上     | 在拉取开始前后的随机时刻发起保存（不经界面），200 轮；另故意在窗口内直接写主干镜像                                                                                                                                                                                                            | 落到主干镜像的写入全部被写脏检测发现并进入修复，修改不丢；每轮结束主干镜像的工作树为空、头等于云端主干头                                                         | 缺口 1 由「不阻塞」改为阻塞：ADMIN-US-230、ADMIN-US-250 保持 Blocked，等平台交付导入到非激活分支或分支级写保护，阶段 1 顺延                                                                                           | 缺口 1、缺口 3；同上一条风险                                      |
| V5   | 本机重放的结果与服务端合并预览逐字一致                       | Node 层：沿用 `team-exchange.integration.spec.ts` 的拓扑与 `src/server/history.testing.ts` 的随机历史，加 AC#4 的五类定向场景；浏览器层：定向场景在 sqlite-wasm 上各跑一遍。本机用 `mergeRecords()` 算出要重放的修改并写到新起点，服务端对同一组起点、来源、目标与冲突选择发 `candidate` 命令 | 结果记录的规范化文本逐字相同，冲突清单逐项相同；重放后的分支上传被接受（前像与指纹核对通过），对最新主干的预览没有冲突                                           | 登记差异清单与原因；ADMIN-US-230 的自动带入、ADMIN-US-256、ADMIN-US-257、ADMIN-US-261 保持 Blocked，差异在原型上消除并复验后解除。对照套件随 ADMIN-US-230 转为回归用例                                                | 风险「拉取即可见依赖在新起点上重放净变更…」；D-20                 |
| V6   | 直接推送的复合命令放得进 Edge Function                       | `scripts/edge-resource-benchmark.mjs` 加一档：同一个请求里依次上传、生成合并预览、合并（测量专用入口，只在基准的函数产物里）；1 万条记录、1000 个版本，改动 100、1000、5000、10000 条                                                                                                         | 5000 条（ADMIN-US-261 的默认单次上限）CPU 不超过 1.5 秒、内存不超过 128 MB                                                                                       | 单次上限下调到达标的最大档，写回契约 C10 与 ADMIN-US-261；1000 条仍不达标，ADMIN-US-261 与 ADMIN-US-266 不进入本轮                                                                                                    | 风险「直接推送把合并变成高频…」                                   |
| V7   | 清空撤销栈在刷新后仍然有效                                   | 导入后调 `versionManager.resetSessionState()`，刷新，再尝试撤销；分单个标签页与「另一个标签页一直开着」两种；再测「每次连接后也清一次」                                                                                                                                                       | 两种情形下，导入、推送成功与切分支之前的任何一步都不可撤销                                                                                                       | 根需求立平台故事。团队空间内停用撤销要靠缺口 3 的撤销开关；开关交付前 ADMIN-US-250 的撤销边界不能验收，保持 Blocked                                                                                                   | 缺口 5、缺口 3                                                    |
| V8   | 启用了版本能力的库可以同时装搜索与活动索引                   | 空间库加装 `rxDBPluginSearch` 与应用的活动索引插件；切分支、导入、放弃修改、恢复历史版本之后各搜一次                                                                                                                                                                                          | 搜索结果与当前分支的数据逐条一致；索引建得上，活动查询只返回当前分支的变更。另记下导入的版本在最近活动里如何呈现，交给 ADMIN-US-247                              | ADMIN-US-247 标 Blocked，团队空间不出现搜索与概览菜单项                                                                                                                                                               | 缺口 6                                                            |
| V9   | 启用了版本能力的库可以备份并恢复                             | 空间库有多条分支、已推送与未推送的修改；`adapter.backup()` 后恢复到空库，再保存、推送、拉取各一次                                                                                                                                                                                             | 恢复后分支、各分支头、版本历史、未推送的修改与身份绑定和备份前一致；之后的推送与拉取成功                                                                         | ADMIN-US-268 标 Blocked，备份页说明空间数据以云端为准                                                                                                                                                                 | 缺口 7                                                            |
| V10  | 工作树的三项前置成立                                         | 一、向根 epic-006 发起 Admin 场景的准入评审。二、两个页面同库，一个挂主检出位、一个挂可写检出位，各自写入、存版本、切分支，主检出位同时拉取。三、在可写检出位里 `exportCommits()` 并上传                                                                                                      | 评审通过；两边互不改对方的行与激活分支；导出的版本被服务端接受。可写检出位里 `importCommits()` 返回 `not_main_checkout` 属已知，按「回主标签页拉取」设计，不计入 | 结论为「本轮不交付」：ADMIN-US-260 标 Blocked、入口不出现，产品负责人确认；分支管理（ADMIN-US-253、ADMIN-US-254）不受影响                                                                                             | 缺口 8、缺口 9；D-22；风险「工作树可能在阶段 0 被判定本轮不交付」 |

**源码线索（只当线索，以运行结果为准）**

- V2、V4：`importCommits()` 在工作树有未推送修改时返回 `dirty_working_tree`，所以导入只能发生在主干镜像上；`TeamDatabase.switchBranch()` 不要求当前分支干净，工作树留在原分支。
- V3：激活分支是库级状态，两个标签页共用主检出位时看到的是同一条分支。平台不广播它的变化，另一个标签页的实体缓存与活查询不会自己重读。
- V7：`resetSessionState()` 调的是 `HistoryManager.clearAllUndoHistory()`，清的是内存里的撤销会话（`packages/rxdb-plugin-history/src/HistoryManager.ts`）；撤销边界取 `rxdb.firstConnectedAt`，`packages/rxdb/src/gateway/RxDBTabsGateway.ts` 经 Leader 把它广播给后开的标签页并取最早值。另一个标签页一直开着时，刷新后的标签页可能拿回更早的边界。
- V7：三端 `EntityList` 的撤销按钮直接读 `rxdb.versionManager.history()`，没有外部开关（`packages/rxdb-model-react/src/entity-list/entity-list.tsx`，Angular、Vue 同构）。
- V10：根 US-314 写明阶段 A、B、C 的交付不作为新场景的准入豁免，新的产品场景要按 epic-006 独立评审；它的跨连接证据是否覆盖 sqlite-wasm 主线程 + IndexedDB，计划记为没有，以 V10 的浏览器实测为准。

**平台缺口立项**

新立的平台故事放根 `requirements/stories/` 的对应领域目录，用该领域未占用的编号；按根约定写出 Admin 今天踩得到的症状，写不出的标「价值待证」留在立项池。立项后运行根门禁 `pnpm audit:requirements`。

| 缺口（计划原名）                                | 对应验证                             | 根需求动作                                                                                                                                                    | 依赖它的产品故事                         |
| ----------------------------------------------- | ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| 导入提交到非激活分支或分支级写保护              | V2、V4                               | 新立                                                                                                                                                          | ADMIN-US-230、ADMIN-US-236、ADMIN-US-250 |
| 选择性提交或超限拆分                            | 不验证，产品做法在 ADMIN-US-229 验收 | 新立。根 epic-006 的非目标把选择性提交列为已裁决，故事写成超限拆分并说明与该裁决的关系                                                                        | ADMIN-US-229、ADMIN-US-239、ADMIN-US-267 |
| EntityList 外部只读入参、撤销开关与行装饰位     | V7（撤销开关）                       | 新立，三端对称                                                                                                                                                | ADMIN-US-250、ADMIN-US-231               |
| 多标签页共用主检出位的浏览器级证据              | V3                                   | 新立；V3 不通过时范围扩为激活分支变更通知                                                                                                                     | ADMIN-US-250                             |
| 撤销会话清理在刷新后是否仍生效                  | V7                                   | 通过则把证据登记到根 US-302；不通过新立                                                                                                                       | ADMIN-US-250                             |
| working-tree 库与搜索、活动索引的组合验收       | V8                                   | 新立                                                                                                                                                          | ADMIN-US-247（阻塞）                     |
| working-tree 库的备份恢复组合验收               | V9                                   | 新立                                                                                                                                                          | ADMIN-US-268（阻塞）                     |
| 可写检出位在 Admin 场景的准入评审与存储组合证据 | V10                                  | 评审结论记进根 epic-006；存储组合证据新立或补进根 US-314                                                                                                      | ADMIN-US-260（阻塞）                     |
| 可写检出位内导出上传的验证与导入提交            | V10                                  | 新立（可写检出位内导入）                                                                                                                                      | ADMIN-US-260（阻塞）                     |
| 导入支持已知浅边界                              | 不验证                               | 新立                                                                                                                                                          | ADMIN-US-239、ADMIN-US-248               |
| 工作树变更流与分支汇总                          | 不验证                               | 新立                                                                                                                                                          | ADMIN-US-227、ADMIN-US-231、ADMIN-US-253 |
| 三端 hook 包装 versionManager                   | 不验证                               | 新立，三端对称                                                                                                                                                | ADMIN-US-227                             |
| 适配器 dropStorage 登记为受支持的移除入口       | 不验证                               | 由根 epic-015 的「从此设备移除此账户数据」认领（今天写着尚无故事认领）；入口现挂在根 US-313 名下                                                              | ADMIN-US-234                             |
| 平台化协作服务端                                | 不验证                               | 已登记根 US-321、US-322、US-239；改根 epic-017 对契约 C02～C06 的引用与「先有平台、后迁 Admin」的表述，登记迁移成本增长；改根 epic-015 的已定边界与非目标措辞 | 不作前置                                 |

**不由本故事验证的风险**

- 计划「风险」一节里其余各条另有归属：阶段 1 的体量靠排期；自助建空间的安全评审归 ADMIN-US-244；批准保留归 ADMIN-US-264；用例迁移成本归 ADMIN-US-225 与 ADMIN-US-228；未推送的修改只在一台设备归 ADMIN-US-234；实时通知滞后归 ADMIN-US-227 与 ADMIN-US-230；阶段 8 的集中切换归 ADMIN-US-267；规模与历史增长归 ADMIN-US-248。

**三端对称**

- V1 三端各写一份，用例标题与断言逐条相同，任一端缺一条即不算完成；现有三端 `team-editor.spec` 就是这种写法。其余验证只有一份代码。

## 实现文件

- `rxdb-admin-template/packages/collaboration/e2e/validation/`（新增）—— 浏览器层验证用例与测试专用页：V2、V3、V4、V7、V8、V9、V10 与 V5 的浏览器部分
- `rxdb-admin-template/packages/collaboration/playwright.config.ts` —— 增加只跑验证用例的项目，不并入日常的三端用例
- `rxdb-admin-template/packages/collaboration/src/client/team-exchange.integration.spec.ts` —— V5 的 Node 层对照沿用它的拓扑，新增重放对照用例
- `rxdb-admin-template/packages/collaboration/src/server/history.testing.ts` —— V5 复用随机历史生成器，补五类定向场景
- `rxdb-admin-template/packages/collaboration/scripts/edge-resource-benchmark.mjs` —— V6 增加直接推送复合请求一档
- `rxdb-admin-template/apps/react/src/app/pages/`、`rxdb-admin-template/apps/angular/src/app/pages/`、`rxdb-admin-template/apps/vue/src/app/pages/` —— V1 三端同名的实体页换绑验证用例（新增，各一份）
- `rxdb-admin-template/requirements/plans/sync-workbench-validation-verification.md`（新增）—— 十项验证的结论、数据、复验命令与处置
- `rxdb-admin-template/requirements/plans/evidence/` —— V2、V5、V6 的实测数据文件
- `rxdb-admin-template/requirements/plans/README.md` —— 登记验证记录
- `rxdb-admin-template/requirements/plans/sync-workbench-redesign-tasks.md` —— 回填平台缺口表的故事编号、工作树结论与不通过项的处置
- `requirements/stories/`（新增若干平台故事）—— 14 项缺口的立项
- `requirements/epics/epic-015-identity-scoped-sync.md`、`requirements/epics/epic-017-pr-only-team-data.md` —— 按 D-14 改写与 Admin 协作链路有关的措辞
- `requirements/epics/epic-006-working-tree-commits.md` —— 登记 Admin 场景的准入评审结论
- `requirements/status-overview.md`、`requirements/roadmap.md` —— 随新立的平台故事更新派生视图

## References

- [同步、空间与分支体验重做：方案与实施计划](../../plans/sync-workbench-redesign-tasks.md)
- [协作共享契约](../../collaboration-contract.md)：C03（分叉与起点）、C06、下一版规则的 C07、C10、C11
- [决策记录](../../decisions.md)：D-14、D-16、D-17、D-20、D-22、D-23
- [ADMIN-EPIC-006](../../epics/ADMIN-EPIC-006.md)
- 前置：[ADMIN-US-225 三端全栈验收基座、角色预置账号与旧验收证据连续性](ADMIN-US-225-fullstack-acceptance-base-evidence-continuity.md)
- 平台能力：[US-306 工作树与提交操作](../../../../requirements/stories/collaboration/US-306-working-tree-commits.md)
- 平台能力：[US-314 可写检出位与从提交建分支：对齐 GitHub Desktop 3.6 的 worktree](../../../../requirements/stories/collaboration/US-314-writable-worktrees.md)
- 平台能力：[US-319 导入远端提交：保留提交身份并快进分支头](../../../../requirements/stories/collaboration/US-319-remote-commit-import.md)
- 相关平台故事：[US-240 换号不整页刷新](../../../../requirements/stories/framework/US-240-swap-rxdb-instance-on-identity-change.md)、[US-302 撤销/重做](../../../../requirements/stories/collaboration/US-302-undo-redo.md)、[US-313 只读检出位](../../../../requirements/stories/collaboration/US-313-read-only-checkout.md)、[US-320 放弃与恢复回写业务表](../../../../requirements/stories/collaboration/US-320-discard-restore-projection.md)、[US-217 本地数据库一致性备份与恢复](../../../../requirements/stories/adapter/US-217-local-database-backup-restore.md)
- 已登记的平台候选：[US-321 Supabase 上的提交图远端交换](../../../../requirements/stories/collaboration/US-321-supabase-commit-exchange.md)、[US-322 仅经 PR 写入](../../../../requirements/stories/collaboration/US-322-pr-only-write-mode.md)、[US-239 Supabase 团队成员、邀请与协作实时](../../../../requirements/stories/adapter/US-239-supabase-team-membership-realtime.md)
- 根 Epic：[epic-006 本地工作树与提交历史](../../../../requirements/epics/epic-006-working-tree-commits.md)、[epic-015 按身份授权的同步与本机数据隔离](../../../../requirements/epics/epic-015-identity-scoped-sync.md)、[epic-017 仅经 PR 的团队数据](../../../../requirements/epics/epic-017-pr-only-team-data.md)
- 受结论影响的产品故事：[ADMIN-US-230](ADMIN-US-230-explicit-pull-visible.md)、[ADMIN-US-235](ADMIN-US-235-after-merge-local-landing.md)、[ADMIN-US-237](ADMIN-US-237-space-switcher-routes-restore.md)、[ADMIN-US-238](ADMIN-US-238-team-space-entity-pages.md)、[ADMIN-US-247](ADMIN-US-247-team-space-search-dashboard.md)、[ADMIN-US-250](ADMIN-US-250-local-consistency-multi-tab-undo-boundary.md)、[ADMIN-US-256](ADMIN-US-256-update-branch-local-or-unreviewed.md)、[ADMIN-US-257](ADMIN-US-257-succeed-reviewed-branch-with-trace.md)、[ADMIN-US-260](ADMIN-US-260-worktree-parallel-editing-management.md)、[ADMIN-US-261](ADMIN-US-261-direct-push-to-main.md)、[ADMIN-US-266](ADMIN-US-266-personal-space.md)、[ADMIN-US-268](ADMIN-US-268-backup-restore-cloud-reconcile.md)
