---
id: ADMIN-US-229
title: 顶栏显式推送
status: Backlog
priority: High
epic: ADMIN-EPIC-006
created: 2026-11-29
updated: 2026-11-29
tags: [admin, sync, push, collaboration]
dependsOn: [ADMIN-US-227, ADMIN-US-249, ADMIN-US-206]
capabilities: [rxdb:US-306, rxdb:US-319]
---

# 用户故事：顶栏显式推送

## 作为/我想要/以便

**作为** 有编辑权的空间成员（管理员、合并者、编辑者）
**我想要** 在任何页面的顶栏看到还有几条修改没推送，推送前看清会推哪些记录的哪些字段，由我决定何时推送
**以便** 清楚每次推送之后数据在哪里、谁能看到，不会把没看过的修改送出去

## 背景

- 交付阶段：阶段 1，顺序与出口见[计划](../../plans/sync-workbench-redesign-tasks.md#分阶段交付)；归属 [ADMIN-EPIC-006](../../epics/ADMIN-EPIC-006.md)。与 [ADMIN-US-227](ADMIN-US-227-sync-workbench-kernel-bindings-header.md)、[ADMIN-US-249](ADMIN-US-249-working-branch-and-branch-chip.md)、[ADMIN-US-250](ADMIN-US-250-local-consistency-multi-tab-undo-boundary.md)、[ADMIN-US-230](ADMIN-US-230-explicit-pull-visible.md) 同批交付。
- 现状：上行入口只有协作页任务状态条里的「同步」（协作包 `rxdb-admin-template/packages/collaboration/src/` 下的 `client/task-view.ts` 的 `actions()`，本节其余路径同此前缀）。它一步做完三件事（`client/controller.ts` 的 `sync()` 与 `upload()`）：把整棵工作树存成一个版本（说明固定为任务名）、分批上传、确认回执。用户看不到会推哪些记录；状态条分别显示工作树条目数与未上传版本数，没有按记录合一的数字，离开协作页就看不到。
- 现状：分支要先联网登记才能开始修改。`client/controller.ts` 的 `createTask()` 发 `task` 命令，服务端（`server/tasks.ts` 的 `taskCommand()`）要求 `expectedHead` 等于当时的主干头，并把分支起点固定为它；本机主干落后云端时登记被拒。[ADMIN-US-249](ADMIN-US-249-working-branch-and-branch-chip.md) 改为保存即有本机分支，登记因此推迟到第一次推送，起点必须允许落在主干历史上。
- 现状：超过上限的修改没有出路。平台 `commit()` 只能提交整棵工作树；协作包限定单个版本最多 10000 项变更（`records.ts` 的 `maxChanges`）、单个请求最多 4 MiB（`commit.ts` 的 `requestBodyLimit`）。超限的工作树今天会先被存成一个版本，再在 `client/team-tasks.ts` 的 `nextUpload()` 里被拒，之后每次重试都被拒。
- 规则依据：[D-14～D-24](../../decisions.md#d-14单一数据通道) 中的 D-15（动词与计量）、D-16（工作分支）、D-24（已推送的分支对成员可读，并在确认条写明）；[共享契约的下一版规则](../../collaboration-contract.md#下一版规则)中 C02、C03 的修订与 C07 的 ↑N 定义。
- 承接的旧验收：ADMIN-US-206 AC#1、AC#4、AC#10、AC#11；ADMIN-US-205 AC#5、AC#8、AC#9。旧故事保持 Done 留档，本故事交付时在对应旧 AC 旁注明接替关系。[ADMIN-US-206](ADMIN-US-206-draft-sync-offline-recovery.md) 的 AC#3（离线）由 ADMIN-US-252 接替，AC#8、AC#9（分叉）由 ADMIN-US-232 接替，不在本故事。

## 范围边界

### In Scope

- 推送前的确认条：按实体分组的记录清单、字段改前→改后、可改的说明、「本空间有查看权的成员都能看到」的提示；行数等于 ↑N
- 确认后把当前分支的修改存成一个版本并上传到云端同一条分支；结果提示写明推了几项、到哪条分支、主干未变
- 第一次推送时登记分支，起点为本机分支的起点；登记与首批上传一次完成，可重试
- 不该推送时不推送：有未保存输入、没有修改、离线、没有编辑权
- 失败不丢数据：本机写入失败不留半个版本；上传超时或被拒后，修改与已存成的版本保留，重试不产生重复版本
- 超过单个版本上限时分批推送并显示进度，可中断续做
- 同一空间多个标签页同时推送只生效一次
- 旧「同步」「确认同步过期提交」「拉取远端版本」按钮与任务状态条的版本信息行下线

### Out of Scope

- 直接推送空间里推送即进入主干（[ADMIN-US-261](ADMIN-US-261-direct-push-to-main.md)）；本故事里任何空间的推送都只到分支，主干不变
- 送审与请求合并（[ADMIN-US-262](ADMIN-US-262-one-step-submit-request-merge.md)）；阶段 1 沿用现有的变更请求创建入口
- 分叉、结果不确定、会话过期的处置与「需要处理」条目（[ADMIN-US-232](ADMIN-US-232-needs-attention-divergence-uncertain-session.md)）；本故事只保证被拒后不覆盖、不丢，并保留现有「另存为新分支」入口
- 离线保存与离线新建分支（[ADMIN-US-252](ADMIN-US-252-offline-start.md)）
- 同步中心里的待推送清单、「放弃修改」与「上次未完成上传的版本」（[ADMIN-US-231](ADMIN-US-231-sync-center.md)）
- 已合并分支上后续修改的去向（[ADMIN-US-235](ADMIN-US-235-after-merge-local-landing.md)）
- 顶栏按钮与徽标的呈现、停用原因表、轮次号（ADMIN-US-227）；分支的命名与芯片（ADMIN-US-249）
- 拉取（ADMIN-US-230）
- 勾选式部分推送：不在本轮，平台没有选择性提交
- 自动推送、联网恢复后自动补传：不做（D-15）

### 前置的平台能力

- 已有并直接使用：`workingTree.status()`、`diff()`、`commit()`（[US-306](../../../../requirements/stories/collaboration/US-306-working-tree-commits.md)）；`exportCommits()`（[US-319](../../../../requirements/stories/collaboration/US-319-remote-commit-import.md)）；`discard()` 连同业务表回退（[US-320](../../../../requirements/stories/collaboration/US-320-discard-restore-projection.md)，只用于超限分批）。
- 缺口「选择性提交或超限拆分」：由 [ADMIN-US-226](ADMIN-US-226-tech-validation-platform-gap-stories.md) 在根需求立项。平台交付前按技术笔记「超限分批」的做法，不等平台。

## 验收标准

| #   | 前置条件                                                                               | 操作                                                                                                           | 预期结果                                                                                                                                                                                                                                                                    | 状态 |
| --- | -------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| 1   | 在线，有编辑权；当前分支有 3 条已保存的修改（新增、修改、删除各 1 条，分属 2 个实体）  | 点顶栏「推送 ↑3」，随后点取消                                                                                  | 确认条按实体分组列出 3 条记录，每条标明新增、修改或删除，可展开看字段改前→改后；说明框预填自动摘要且可改；写明推送到哪条分支、本空间有查看权的成员都能看到；行数等于徽标数。取消后不产生版本、不发请求，↑3 不变                                                             | ⬜   |
| 2   | 确认条已打开，说明改为「调整报价」                                                     | 点确认                                                                                                         | 3 条修改存成 1 个版本并上传到同一条分支；提示「已推送 3 项到分支某某，主干未变」；↑ 归零，分支状态变为已推送，轮次号加一。云端该分支多出 1 个版本，作者是我、说明是「调整报价」；另一账号看到的主干数据与 ↓N 不变；我在第二台设备拉取后得到同一个版本，标识、作者、说明一致 | ⬜   |
| 3   | 推送已确认，上传尚未完成                                                               | 在本页再保存 1 条修改；同时在同一账号的另一个标签页对同一条分支点推送                                          | 确认条列出的 3 项照常推送，已推送版本的标识与内容不变；新保存的 1 条仍计入 ↑1，下次推送生成新的版本。另一个标签页显示推送进行中、不重复发起；云端该分支只多出 1 个版本，不出现分叉提示，两个标签页的 ↑N 一致                                                                | ⬜   |
| 4   | 分支仅在此设备、从未推送；本机主干落后云端 2 个版本                                    | 点推送并确认；登记的回应丢失后再推送一次                                                                       | 分支在云端登记，起点是本机分支的起点而不是当时的主干头；修改上传成功，芯片显示落后 2。重试后云端仍只有这一条分支、一个版本，本机显示已推送                                                                                                                                  | ⬜   |
| 5   | 分别处于：表单有未保存输入；当前分支没有任何修改；设备离线                             | 点推送                                                                                                         | 未保存输入：被拦下并把焦点移到该表单，保存或取消后才能推送。没有修改：入口停用并写明没有可推送的修改，不产生空版本、不发请求。离线：入口停用并写明原因，不存版本、不排队；联网后 ↑N 不变，也不自动推送                                                                      | ⬜   |
| 6   | 分别注入：生成版本时本机写入失败；上传超时或回应丢失；上传被服务端拒绝                 | 查看结果，然后再点推送（含刷新页面之后）                                                                       | 本机写入失败：不产生半个版本，修改原样保留，↑N 不变。超时或回应丢失：修改不丢，↑N 不变并提示结果未确认；重试送出的是同一个版本，云端只多出 1 个版本，标识与第一次相同。被拒：云端与本机内容都不变，提示写明原因；同一版本标识配不同内容的请求被服务端拒绝                   | ⬜   |
| 7   | 修改超过单个版本上限（10000 条记录或 4 MiB；用例可注入较小的上限）                     | 点推送并确认；在第 2 批上传前断网，联网后再点推送                                                              | 确认条写明将分几批推送；逐批存成版本并上传，显示当前是第几批、共几批。断网后已上传的批次不重复上传，未上传的修改仍计入 ↑N、内容不变；再次推送从未完成的批次继续，全部完成后各批记录合起来与确认条清单相同                                                                   | ⬜   |
| 8   | 只读成员或审核者（没有编辑权）的有效会话；另有一名编辑者与一条属于其他成员的已推送分支 | 查看推送入口；没有编辑权的账号绕过界面直接发送登记分支与上传版本的命令；编辑者直接向其他成员的那条分支上传版本 | 入口停用并写明没有编辑权。三次直接调用都被服务端拒绝；云端没有新分支、没有新版本，其他成员的分支与主干不变                                                                                                                                                                  | ⬜   |
| 9   | 三端（Angular / React / Vue）                                                          | 运行同一份推送用例                                                                                             | 结果一致；三端界面都不再出现旧的「同步」「拉取远端版本」按钮与过期上传的单独确认按钮                                                                                                                                                                                        | ⬜   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据：尚未实现。交付时按 AC 编号补测试文件与复验命令，三端各有同层证据。

## 技术笔记

未带前缀的路径相对协作包源码 `rxdb-admin-template/packages/collaboration/src/`；以 `packages/`、`apps/`、`rxdb-admin-template/` 开头的是仓库根路径。

- **↑N 与确认条清单同源（C07）**：范围是当前分支的工作树条目，加上已存成版本、云端尚未确认的版本里的变更，按「实体 + 记录标识」去重。工作树对同一条记录只保留一个条目（平台 `rxdb_working_tree_entry` 的唯一约束），所以条目数就是记录数：数量取 `workingTree.status().entryCount`，明细取 `workingTree.diff()`（`WorkingTreeDiffEntry` 的 `operation`、`patch`、`inversePatch` 即操作、改后、改前）；未确认的版本取 `workingTree.exportCommits({ afterCommitId })`，参数是本机记录里云端已确认的分支头（`client/task-ledger.ts` 的 `TaskEntry.remoteHead`）。计数由 ADMIN-US-227 的内核给出，确认条必须用同一次读取的结果渲染。
- 平台不做值级归零：把字段改回原值的记录仍是一个条目（`packages/rxdb-plugin-working-tree/src/working-tree/write-entry.ts` 的折叠规则 4）。徽标与清单都算它，确认条里照列并标明没有字段差异，保证行数等于徽标数。
- **确认条看到的就是推出去的**：打开确认条时记下 `status()` 的三个捕获位，确认时用它们调用 `commit()`。捕获位对不上（期间别的标签页保存过）时重读清单、让用户重新确认。今天 `client/team-tasks.ts` 的 `commit()` 在捕获位冲突时自动重读并重试 3 次，会把没看过的修改一起提交，这一行为要改。
- **推送的步骤**（现 `client/controller.ts` 的 `sync()` 与 `upload()`，迁入 ADMIN-US-227 的内核命令）：
  1. 检查未保存输入（现 `assertSaved()`）。今天只有布尔值 `unsavedInput`；「把焦点移到该表单」要求实体页报告未保存输入时一并交出可聚焦的句柄，由 ADMIN-US-238 的实体页提供。
  2. 离线或 ↑0 直接返回，不调用 `commit()`。今天 `upload()` 先 `commit()` 再判断离线并提示「已形成提交，联网验证后可同步」，这条路径删除。
  3. 取 ADMIN-US-250 的跨标签页锁（按空间）。两个标签页共用同一个团队库与同一份本机记录（`client/task-ledger.ts`，存在 `localStorage`，后写者为准）；不加锁时第二个标签页会用旧的 `expectedHead` 再发一次上传，被 `server/tasks.ts` 的 `upload()` 判成分叉。推送期间只挡其他标签页的推送、拉取与切换分支，不起遮罩、不挡保存（AC#3 要求上传期间仍可保存）；这与拉取时连保存一起挡住不同，锁要分这两种占用方式。
  4. `commit()` 的说明改用确认条里的文字（今天固定为任务名）。说明不能为空（数据库约束 `commits_message_present`），上限 10000 字符（`commit.ts` 的 `assertProductRules()`）；用户清空时落回自动摘要。自动摘要按实体汇总新增、修改、删除的条数。
  5. 分支未登记时带上登记信息；`TeamTasks.nextUpload()` 取批（每次请求最多 100 个版本、4 MiB）、发送、`acknowledge()`，逻辑沿用。
  6. 成功后调用 `versionManager.resetSessionState()` 清撤销栈（D-16），重算计数，轮次号加一。
- 已存成、上次没传完的版本：再次推送先重试它，再处理新的工作树条目。它的说明已随版本固定，确认条里只读。超过自动重试期限的未完成上传（`uploadExpired()` 与 `sync(true)`，对应保留的 ADMIN-US-218 AC#5）逻辑不变，入口从「确认同步过期提交」按钮改为确认条里的一行确认。
- **服务端：登记起点放宽**。今天 `server/tasks.ts` 的 `task` 命令执行 `expected(state.head, command.expectedHead)` 并写 `base: state.head`。改为登记时声明起点，服务端核对它在主干第一父链上（含主干根），不在链上即拒绝（沿用现有错误码 `ancestry`）。`task` 命令今天不锁主干引用、不预加载（`server/scope.ts` 的 `gatherers.task`，`server/plan.ts` 没有对应的声明）：需要对主干引用加共享锁，并新增一种预加载，用 `CommitStore.path()` 从主干头走到起点、看 `reached`。上传时推导父内容的 `derive.ts` 的 `taskRecordsAt()` 已支持起点早于主干头（`revertShared()` 沿第一父从主干头回退到起点），不用改。任务表已有 `base` 列，本故事不需要新迁移。
- **服务端：登记与首批上传一次完成**。上传命令可带登记信息（分支标识、名称、起点）：分支不存在时在同一事务里登记，再按 `acceptChain()` 接受版本链；分支已存在且所有者、起点与声明一致时按普通上传处理；不一致即拒绝。分支标识由本机在分支建立时生成并写进本机记录（ADMIN-US-249），重试用同一个标识与同一个幂等键。今天换一个幂等键重发 `task` 命令会得到 `exists`，满足不了 AC#4。
- 上传的其余校验不变，AC#8 的负例落在这些校验上：只有所有者且有 edit（`server/access.ts` 的 `editTask()`）、父链连续、新版本作者是调用者、内容指纹复算、前像核对、同标识不同内容拒绝。起点离主干头越远，回退经过的主干版本越多，成本上限在 ADMIN-US-248 复测。
- **超限分批**（平台缺口「选择性提交或超限拆分」）：必须在 `commit()` 之前预检条目数与按交换记录序列化后的字节数，版本一旦存成就不可拆。超限时：`diff()` 读出全部条目，写进本机持久存储并确认能读回（体积可能超过 4 MiB，不放 `localStorage`）；`discard()` 把工作树与业务表退回分支头；按批重放（被引用的实体在前，顺序沿用 `client/import-anonymous.ts` 的 `importOrder()`）；每批 `commit()` 并上传；全部完成后删除导出件。中断后重开应用，发现未完成的导出件即续做。`client/team-database.ts` 的 `writeRecords()` 今天只会按给定标识新增，重放还需要按字段修改与删除，这个写入口与 ADMIN-US-230 的自动带入共用。
- 需在 ADMIN-US-226 验证：放弃后按批重放得到的业务行与放弃前逐字一致（含删除与修改交叉、关联记录的写入顺序），且在导出、放弃、重放任一步中断后都能续做。ADMIN-US-226 现有的清单只覆盖「在新起点上重放」，没有列出本项。
- 分叉的出路在阶段 1 不能断：推送被判分叉（`diverged`）时，结果提示上保留现有的「另存为新分支」动作（`client/controller.ts` 的 `fork()`，服务端 `fork` 命令不变）。ADMIN-US-232 交付后改由「需要处理」承载。
- **三端对称**：确认条与结果提示是协作包里的一份原生 DOM，由 ADMIN-US-227 的顶栏同步组打开，三端不各写一份。字段差异表复用 `client/diff-table.ts` 的 `changeTable()`（工作树条目与版本变更同为九列），弹层用 `client/elements.ts` 的 `modal()`。推送按钮与徽标沿用 dev-rxdb-supabase 的 testid `sync-push`、`sync-pushable-count`（`apps/dev-rxdb-supabase/src/app/app-header.ts`）；确认条自身的 testid 登记进 ADMIN-US-227 的契约。文案进 `messages.ts` 的词条目录。
- 用例迁移：`rxdb-admin-template/packages/collaboration/e2e/collaboration.spec.ts` 里点「同步」的用例（主流程、离线、未保存输入、跨设备分叉）按 ADMIN-US-228 的迁移清单改到顶栏推送。

## 实现文件

- `rxdb-admin-template/packages/collaboration/src/client/controller.ts` —— `sync()`、`upload()`、`createTask()` 改为内核的推送命令：先确认、离线不存版本、首次推送带登记信息
- `rxdb-admin-template/packages/collaboration/src/client/team-tasks.ts` —— `commit()` 接受确认条的说明与捕获位，不再自动重试；`nextUpload()` 之前加超限预检与分批
- `rxdb-admin-template/packages/collaboration/src/client/task-ledger.ts` —— 本机记录增加「尚未登记」状态、登记用的幂等键与分批进度
- `rxdb-admin-template/packages/collaboration/src/client/team-database.ts` —— `TeamDatabase` 增加按变更重放（新增、按字段修改、删除）的写入口
- `rxdb-admin-template/packages/collaboration/src/client/task-view.ts` —— 删除「同步」「确认同步过期提交」「拉取远端版本」按钮与版本信息行
- `rxdb-admin-template/packages/collaboration/src/client/diff-table.ts` —— `changeTable()` 供确认条按实体分组复用
- `rxdb-admin-template/packages/collaboration/src/client/push-confirm.ts`（新增）—— 确认条与推送结果提示的原生 DOM
- `rxdb-admin-template/packages/collaboration/src/server/tasks.ts` —— `task` 命令的起点放宽；`upload` 命令携带登记信息并幂等
- `rxdb-admin-template/packages/collaboration/src/server/scope.ts` —— 登记时对主干引用加共享锁；上传遇到未登记分支时的加载与加锁
- `rxdb-admin-template/packages/collaboration/src/server/plan.ts` —— 新增「起点是否在主干第一父链上」的预加载声明
- `rxdb-admin-template/packages/collaboration/src/server/content.ts` —— 按上一条声明读取路径
- `rxdb-admin-template/packages/collaboration/src/server/input.ts` —— 两条命令新增字段的校验规则
- `rxdb-admin-template/packages/collaboration/src/model.ts` —— `Command` 联合里 `task`、`upload` 的字段
- `rxdb-admin-template/packages/collaboration/src/messages.ts` —— 确认条、结果提示与各类拒绝原因的词条
- `rxdb-admin-template/packages/collaboration/src/server/engine.spec.ts` —— 起点在链上与不在链上、登记幂等、越权上传的引擎用例
- `rxdb-admin-template/packages/collaboration/src/server/repository.integration.spec.ts` —— 登记加上传在真实 PostgreSQL 上的并发与幂等
- `rxdb-admin-template/packages/collaboration/src/client/controller.spec.ts` —— 推送命令的状态机：未保存输入、离线、超时重试、途中保存
- `rxdb-admin-template/packages/collaboration/src/client/team-tasks.spec.ts` —— 捕获位冲突、超限预检与分批续做
- `rxdb-admin-template/packages/collaboration/e2e/collaboration.spec.ts` —— 点「同步」的用例改到顶栏推送，补确认条与双标签页用例

## References

- [同步、空间与分支体验重做：方案与实施计划](../../plans/sync-workbench-redesign-tasks.md)
- [协作共享契约](../../collaboration-contract.md)：C02、C03 的修订与 C07
- [决策 D-14～D-24](../../decisions.md#d-14单一数据通道)：D-15、D-16、D-24
- [ADMIN-EPIC-006](../../epics/ADMIN-EPIC-006.md)
- 前置：[ADMIN-US-227 同步工作台内核、三端同名绑定与顶栏同步组](ADMIN-US-227-sync-workbench-kernel-bindings-header.md)
- 前置：[ADMIN-US-249 工作分支：保存即有分支与顶栏分支芯片](ADMIN-US-249-working-branch-and-branch-chip.md)
- 前置：[ADMIN-US-206 草稿云同步、跨设备续作与离线恢复](ADMIN-US-206-draft-sync-offline-recovery.md)
- 同批：[ADMIN-US-250 本机一致性保护：多标签页、切换与导入期间不写错分支、撤销边界](ADMIN-US-250-local-consistency-multi-tab-undo-boundary.md)（跨标签页锁）
- 同批：[ADMIN-US-230 顶栏显式拉取：主干落地并立即可见](ADMIN-US-230-explicit-pull-visible.md)（重放写入口共用）
- 同批：[ADMIN-US-238 团队空间的实体页](ADMIN-US-238-team-space-entity-pages.md)（未保存输入的定位）
- 旧故事：[ADMIN-US-205 任务草稿与连续编辑](ADMIN-US-205-task-draft-continuous-editing.md)（AC#5、AC#8、AC#9 由本故事接替）
- 旧故事：[ADMIN-US-218 差量提交与有界命令成本](ADMIN-US-218-delta-commits-bounded-cost.md)（AC#5 保留，入口改到确认条）
- 旧故事：[ADMIN-US-221 团队任务草稿落在 RxDB 工作树](ADMIN-US-221-task-drafts-on-working-tree.md)
- 后续：[ADMIN-US-231 同步中心](ADMIN-US-231-sync-center.md)、[ADMIN-US-232 需要处理：分叉、结果不确定与会话过期](ADMIN-US-232-needs-attention-divergence-uncertain-session.md)、[ADMIN-US-252 离线开工](ADMIN-US-252-offline-start.md)、[ADMIN-US-261 直接推送到主干](ADMIN-US-261-direct-push-to-main.md)
- 验证与复测：[ADMIN-US-226 阶段 0 技术验证与平台缺口立项](ADMIN-US-226-tech-validation-platform-gap-stories.md)、[ADMIN-US-248 空间规模、配额与保留](ADMIN-US-248-space-scale-quota-retention.md)
- 平台能力：[US-306 工作树与提交操作](../../../../requirements/stories/collaboration/US-306-working-tree-commits.md)
- 平台能力：[US-319 导入远端提交：保留提交身份并快进分支头](../../../../requirements/stories/collaboration/US-319-remote-commit-import.md)
- 相关平台能力：[US-320 放弃与恢复回写业务表](../../../../requirements/stories/collaboration/US-320-discard-restore-projection.md)（超限分批用到 `discard()`）
