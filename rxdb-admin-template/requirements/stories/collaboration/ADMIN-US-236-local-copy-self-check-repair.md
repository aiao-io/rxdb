---
id: ADMIN-US-236
title: 本机副本自检与修复
status: Backlog
priority: High
epic: ADMIN-EPIC-006
created: 2026-11-29
updated: 2026-12-01
tags: [admin, sync, recovery, working-tree, multi-tab, collaboration]
dependsOn: [ADMIN-US-230, ADMIN-US-232, ADMIN-US-234, ADMIN-US-239, ADMIN-US-250]
capabilities: [rxdb:US-319, rxdb:US-306, rxdb:US-320, rxdb:US-305, rxdb:US-313]
---

# 用户故事：本机副本自检与修复

## 作为/我想要/以便

**作为** 空间成员
**我想要** 本机副本出了问题时被明确告知并能修好
**以便** 不会陷入每次拉取都失败却不知道为什么，也不会在修的过程中丢掉已保存的修改

## 背景

- 交付阶段：阶段 2，顺序与出口见[计划](../../plans/sync-workbench-redesign-tasks.md#分阶段交付)；归属 [ADMIN-EPIC-006](../../epics/ADMIN-EPIC-006.md)。承接的旧验收：无。
- 为什么会坏：平台的导入只落在激活分支，拉取必须临时把主检出位切到主干镜像（`team-tasks.ts` 的 `sharedBranchId`，即本机的 `main` 分支）。新模型里实体页常驻，EntityList 没有外部写闸门，切换窗口内的一次保存会落在主干镜像上。[ADMIN-US-250](ADMIN-US-250-local-consistency-multi-tab-undo-boundary.md) 用跨标签页锁与遮罩去挡；挡不住时，它的位置自检让库停在主干镜像上、起 `mirror-dirty` 遮罩；阶段 1 这个遮罩只有「离开此空间」一个出路（回到空间列表，副本与修改原样保留），计划的阶段 1 已接受这段空档。发现之后的修复归本故事（D-16：检测并走修复，不静默丢弃）。
- 现状：导入被拒时只有一条提示，没有出路。`team-tasks.ts` 的 `importPage()` 把平台的 `dirty_working_tree` 显示成「本机有修改，请先保留或另存为新任务」——对主干镜像而言没有可另存的入口；其余成因一律显示「本机历史与服务端不一致，无法导入远端提交」。版本图损坏时平台抛出错误码为 `commit_graph_corrupted` 的异常，`controller.ts` 的 `failure()` 直接显示它的英文消息。此后每次拉取都重复同一个失败。
- 平台的立场：导入的前像核对与版本图守卫都是「拒绝、零写入、不自动挑一个还能用的状态」（`packages/rxdb-plugin-working-tree` 的 `working-tree/import-command.ts`、`commit/commit-graph-guard.ts`）。可达损坏的分支只允许读当前投影、导出诊断与切离，提交、恢复、切入与任何历史重放都被拒（平台 US-305 的 FR-051）。修复必须由产品给出，并且不能替用户丢掉已保存的内容。
- 分工：检测点嵌在 [ADMIN-US-230](ADMIN-US-230-explicit-pull-visible.md) 的拉取、[ADMIN-US-229](ADMIN-US-229-explicit-push.md) 的推送与 ADMIN-US-250 的位置自检里，阶段 1 遇到这些情形只报错或起遮罩；ADMIN-US-230 的读取函数发现本机主干头不在云端主干上时也停止拉取并交给本故事。本故事把它们归成一条「本机副本需要修复」并给出修复。条目存进 [ADMIN-US-227](ADMIN-US-227-sync-workbench-kernel-bindings-header.md) 内核的需要处理存储，形状、卡片与结果不确定的确认沿用 [ADMIN-US-232](ADMIN-US-232-needs-attention-divergence-uncertain-session.md)；可读导出与「移除单个空间副本」复用前置故事 [ADMIN-US-234](ADMIN-US-234-device-only-content-protection.md)；重新载入走前置故事 [ADMIN-US-239](ADMIN-US-239-first-load-offline-import-local.md) 的首次载入；锁、遮罩与 `release` 消息用 ADMIN-US-250 的。

## 范围边界

### In Scope

- 异常的检测与归类：主干镜像上出现本机修改；导入被拒（改前值对不上、不能快进、缺少父版本、同标识不同内容、内容指纹不符）；本机主干头不在云端主干的第一父链上；版本图损坏
- 需要处理条目「本机副本需要修复」：可读原因、受影响的范围、动作；主干镜像被写入时 ADMIN-US-250 的 `mirror-dirty` 遮罩在「离开此空间」之外给出同一个动作
- 轻修复「搬到新分支」：把主干镜像上的误写原地搬到一条新分支，不重新载入，离线可用
- 重修复「重新载入本机副本」：导出 → 移除并重新载入 → 放回；中断后可以继续
- 核对清单：导出的每一项修改放回与否都有记录，放不回的不自动写入
- 修复期间其他标签页的遮罩与恢复；重新载入前拦下任一标签页的未保存输入
- 工作树内的行为：额外工作树里修复入口停用并指向主工作树；重新载入把工作树所挂分支的修改一并导出与放回

### Out of Scope

- 自动静默修复：任何会移动或删除用户修改的步骤都要用户确认
- 修复云端数据：修复全程不发出云端变更命令
- 预防写入落到主干镜像：归 [ADMIN-US-250](ADMIN-US-250-local-consistency-multi-tab-undo-boundary.md) 的锁与遮罩，以及平台缺口「导入提交到非激活分支或分支级写保护」
- 首次载入的进度与断点续传本身：归 [ADMIN-US-239](ADMIN-US-239-first-load-offline-import-local.md)
- 「此设备上的数据」列表与「从此设备移除」入口：归 [ADMIN-US-234](ADMIN-US-234-device-only-content-protection.md)
- 放回时与主干新版本的冲突选择：归 [ADMIN-US-255](ADMIN-US-255-readable-diff-conflict-resolution.md)、[ADMIN-US-256](ADMIN-US-256-update-branch-local-or-unreviewed.md)；本故事的放回一律回到原起点，不并入主干新版本
- 下发内容或数据模式本身的问题（`invalid_batch`、`unsupported_entity`）：按 ADMIN-US-232 的文案规则提示，数据模式升级归 [ADMIN-US-246](ADMIN-US-246-entity-space-declaration-schema-rollout.md)
- 备份文件恢复后的对账：归 [ADMIN-US-268](ADMIN-US-268-backup-restore-cloud-reconcile.md)

### 前置的平台能力

- 已有，可直接用：`importCommits()` 的被拒成因与零写入保证（平台 US-319）；版本图损坏的稳定错误码 `commit_graph_corrupted` 与损坏分支的只读规则（平台 US-305、US-306）；`workingTree.status()`、`diff()`、`listCommits()`、`commitChanges()`、`createBranchFromCommit()`（平台 US-306）；`discard()` 把业务表逐行退回当前头（平台 US-320）；sqlite-wasm 适配器的 `dropStorage()`（IndexedDB 存储可删，适配器还连着时抛错）。
- 平台缺口「导入提交到非激活分支或分支级写保护」：交付后写入不会再落到主干镜像，轻修复只作存量兜底。
- 平台缺口「适配器 dropStorage 登记为受支持的移除入口」：在根需求登记前仍调用该入口；若被撤，重修复保持未交付，不自写按库名删除。

## 验收标准

| #   | 前置条件                                                                                                       | 操作                                                                                                                                   | 预期结果                                                                                                                                                                                                                                                                                                        | 状态 |
| --- | -------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| 1   | 我在分支「调价」上；本机的主干被写进了 2 条修改（由测试注入）                                                  | 点拉取                                                                                                                                 | 不导入任何版本，云端没有变化；实体页被遮罩盖住，遮罩写明有 2 条修改存到了不该存的位置、修改没有丢，列出这 2 条的记录显示名，不显示错误码，给出「搬到新分支」，「离开此空间」仍在；需要处理多出同一条「本机副本需要修复」；拉取停用并读出原因                                                                    | ⬜   |
| 2   | 存在上述情形；另一次在设备离线时制造同样的情形                                                                 | 点「搬到新分支」并确认；离线的那次同样操作                                                                                             | 2 条修改成为一条新分支上的未推送修改，分支名含「找回」与日期时间，各字段取值与搬之前逐一相同；遮罩消失，位置回到「调价」，它的修改不变；新分支出现在分支下拉里；本机的主干不再带本机修改，条目消失；联网后再次拉取成功；两次都不重新下载主干，离线的那次也能完成                                                | ⬜   |
| 3   | 分三种情形（由测试注入）：导入主干时本机的改前值与云端对不上；本机主干与云端主干对不上；当前分支的版本记录损坏 | 前两种点拉取；第三种点推送                                                                                                             | 都不导入、不存成新版本，云端没有变化；需要处理多出「本机副本需要修复」，动作为「重新载入本机副本」，写明将保留的未推送修改条数与涉及的分支；技术详情默认折叠，不出现英文原文。三种情形下拉取都停用并读出原因；前两种情形下当前分支的保存与推送照常；第三种情形下这条分支的推送也停用并读出原因                  | ⬜   |
| 4   | 存在重新载入条目；分支甲已推送并另有 2 条未推送修改，分支乙仅在此设备、有 3 条修改；当前在分支甲上             | 点「重新载入本机副本」并按引导确认                                                                                                     | 先下载一份可读的修改清单（涉及 5 条记录，含字段的改前与改后），再移除本机副本并重新载入，过程显示进度；完成后分支甲从云端取回并带着那 2 条未推送修改，分支乙在原起点重建并带着那 3 条修改，各分支的 ↑N 与修复前相同；位置回到分支甲；核对清单逐条标「已放回」                                                   | ⬜   |
| 5   | 重新载入后，某条导出的修改其改前值与重新载入的数据不一致                                                       | 查看核对清单                                                                                                                           | 该条标「需核对」，并排显示导出的改前、改后与当前值，写明仍需要这项修改时到实体页手动改；不自动写入；核对清单与下载的文件里都保留它；其余条目照常放回；逐条点「我已核对」之后条目才消失                                                                                                                          | ⬜   |
| 6   | 重新载入进行到一半时断网或关闭页面                                                                             | 联网后再次进入空间                                                                                                                     | 条目仍在并标明修复未完成，导出的修改仍在本机；完成之前实体页不可编辑并写明原因；点继续后结果与一次完成相同                                                                                                                                                                                                      | ⬜   |
| 7   | 一条不是当前分支的分支版本记录损坏，它的未推送修改读不出来（由测试注入）                                       | 开始重新载入                                                                                                                           | 停在导出一步，本机副本没有被移除；写明读不出的分支名与这些修改将无法保留；只有用户对每条这样的分支逐一确认放弃后才继续；取消后零变化                                                                                                                                                                            | ⬜   |
| 8   | 同一空间开着两个标签页甲、乙；分两次：先存在误写条目，后存在重新载入条目，后一次乙的表单有一处未保存输入       | 第一次在甲点「搬到新分支」并确认。第二次在甲点「重新载入本机副本」，乙保存那处输入后甲再点并确认。每次完成后在两个标签页分别拉取与推送 | 重新载入第一次点击停在预检，写明另一个标签页有未保存输入，乙的输入不丢、本机副本没有被移除；再点时确认框写明另有 1 个标签页开着此空间、修复期间它会被遮住。两次修复期间乙都显示遮罩，保存与命令被挡住；完成后乙不刷新即恢复，需要处理里不再有该条目；拉取与推送恢复正常；修复全程云端的主干与各分支没有任何变化 | ⬜   |
| 9   | 三端（Angular / React / Vue）；编辑者与只读成员各一个账号                                                      | 用注入的写脏场景与一次重新载入运行同一份用例                                                                                           | 结果、文案与 testid 一致，用户已保存的修改没有一条被静默丢弃；没有未推送修改的只读成员的重新载入没有导出与放回两步，完成后数据与云端主干一致；AC#10、AC#11 的结果同样一致；任一端缺入口即失败                                                                                                                   | ⬜   |
| 10  | 我由编辑者降为只读成员，分支甲上仍有 2 条降权前保存的未推送修改；存在重新载入条目                              | 点「重新载入本机副本」；先选取消；再点一次并选放弃这些修改后继续，二次确认                                                             | 先下载一份可读的修改清单（涉及 2 条记录）；随后停在导出一步，本机副本没有被移除，写明没有编辑权时这些修改放不回原分支，出路是放弃这些修改后继续，或取消、恢复编辑权后再修复。取消后零变化，条目仍在。放弃并二次确认后才移除并重新载入，完成后数据与云端主干一致，↑N 为 0，核对清单把这 2 条标为「已放弃」       | ⬜   |
| 11  | 存在重新载入条目；分支丙仅在此设备、我起过名、没有修改；最近活动里有记录                                       | 点「重新载入本机副本」并按引导确认                                                                                                     | 引导里写明不会保留的本机状态（最近活动；有额外工作树时写明将一并移除哪几个）；完成后分支丙在原起点重建，名称与状态不变、没有修改，仍在分支下拉里                                                                                                                                                                | ⬜   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据：尚未实现。交付时按 AC 编号补测试文件与复验命令，三端各有同层证据。

## 交付阶段

1. 步骤一，检测与轻修复：归类函数与各检测点、条目与停用原因、`mirror-dirty` 遮罩接上「搬到新分支」。对应 AC#1、AC#2、AC#3，以及 AC#8、AC#9 里写脏的部分。这一步合入后，阶段 1 留下的 `mirror-dirty` 遮罩就有了出路。步骤二合入之前，「重新载入本机副本」条目上的动作停用并写明尚未提供；这是阶段 2 内部的中间状态，不单独发布。
2. 步骤二，重修复：导出、预检、移除并重新载入、放回、核对清单与中断续做。对应 AC#4～AC#7、AC#10、AC#11，以及 AC#8、AC#9 里重新载入的部分。复用前置故事 ADMIN-US-234 的导出与「移除单个空间副本」、ADMIN-US-239 的首次载入，不另写一套。

两步可以分开合入；全部 AC 通过后故事才标 Done。

## 技术笔记

未带前缀的 `.ts` 文件在协作包 `rxdb-admin-template/packages/collaboration/src/client/` 下；平台文件写出 `packages/` 开头的完整路径。

- **检测与归类。** 内核一个归类函数，四处调用。（1）进入空间与独占段结束时 ADMIN-US-250 的位置自检：停在主干镜像上且 `entryCount` 大于 0，即「主干镜像被写入」。（2）拉取：ADMIN-US-230 的读取函数对主干计数返回空（本机主干头不在云端主干的第一父链上）归「需要重新载入」；切到主干镜像之后、导入之前读 `status()`，`entryCount` 大于 0 或 `restoring` 为真即「主干镜像被写入」；向主干镜像导入时 `importCommits()` 返回 `dirty_working_tree` 同属此类，返回 `conflict`（捕获位对不上，说明导入期间有并发写入）时重读 `status()` 再按前两条判定；返回 `not_fast_forward`（主干镜像上有云端不认识的版本）归「需要重新载入」；向任何分支导入时返回 `precondition_mismatch`、`missing_parent`、`commit_id_conflict`、`fingerprint_mismatch` 也归「需要重新载入」。向当前分支导入时的 `not_fast_forward` 是分叉，归 ADMIN-US-232；`not_main_checkout` 只在工作树里出现（C11），不归本故事。（3）切换窗口内的写入：激活分支是主干镜像期间收到本机写入事件（`TeamDatabase.onWrite()`）时，立即中止本轮拉取并登记。（4）推送存版本、放弃、切入分支、导入或导出时平台抛出 `code` 为 `commit_graph_corrupted` 的异常（`CommitErrorCode`，用 `isCommitErrorCode()` 判；类 `CommitGraphCorruptedError` 不在平台公开导出里，带 `branchId` 与成因），归「需要重新载入」。平台此后把该分支标为 `corrupted_read_only`，同一类调用持续被拒。`invalid_batch`、`unsupported_entity` 是下发内容或数据模式的问题，不归本故事。
- **今天的落点。** `team-tasks.ts` 的 `importPage()` 把 `dirty_working_tree` 映射成 `dirty`、其余映射成 `conflict`，改成把平台成因原样交给归类函数；`controller.ts` 的 `failure()` 不再直接显示平台异常的 `message`。条目经 ADMIN-US-227 内核的登记接口落盘（按 用户 × 空间，刷新后仍在），形状按 ADMIN-US-232 的扩展，`kind` 为 `local-copy`，登记进 232 的类型表；分「误写」与「重新载入」两个子类，同一空间同一子类只有一条。有条目时拉取停用：在 ADMIN-US-227 的可扩展停用原因表里登记原因码 `local-copy`（适用于拉取；损坏涉及当前分支时也适用于推送；位置在 `schema-mismatch` 之后、`running` 之前）。误写类条目存在期间库停在主干镜像上，ADMIN-US-250 的 `mirror-dirty` 遮罩挡住保存与命令，遮罩上的「搬到新分支」与条目上的是同一个命令，与 250 已有的「离开此空间」并列；遮罩是模态的，打开着时到不了「我的修改」页，所以动作必须在遮罩上。
- **轻修复（全程本机，在 ADMIN-US-250 的独占段内）。** 库已停在主干镜像上（不在时先切过去）→ `diff({ granularity: 'entity' })` 读出误写的条目 → 经 RxDB 仓库读这些记录的当前值作为改后值（不直接用补丁原文）→ 写进修复包 → `discard()` 把主干镜像退回当前头 → 在主干头 `createBranchFromCommit()` 建新分支并切过去 → 按新增、修改、删除写回 → 登记本机分支记录（名称「找回 + 日期时间」，名称来源记为系统）→ 切回独占段开始时记下的工作分支 → 清撤销栈（`versionManager.resetSessionState()`）→ 删除修复包。修复包先于 `discard()` 落盘，之后任何一步失败都能从修复包继续。写回用 ADMIN-US-230 所列的「按变更写入」入口（新增、按字段修改、删除；已交付为 `team-database.ts` 的 `writeChanges()`；只会按给定标识新增的 `writeRecords()` 随 D-28 删去），由先开工的故事交付。
- **重修复。** 分五步，每步结束把进度记进修复包。
  1. 导出（在独占段内）：对本机每条有未推送内容的分支以及主干镜像上的误写，读出按记录合并的净变化——与 ADMIN-US-231 待推送清单同一个折叠函数（工作树条目加云端已确认头之后的本机版本），连同分支名、云端分支标识（已推送时）与起点版本写进修复包；用户起过名、修改已清零的仅在此设备分支只记名称与起点。修复包存在团队库之外的浏览器持久存储，按 身份 × 空间 一份，与 ADMIN-US-229 超限分批的导出件用同一种存储（协作包自己的 IndexedDB 库，库名与团队库不同，`dropStorage()` 删不到它；体积可能超过 4 MiB，不放 `localStorage`）。同时用 ADMIN-US-234 的导出下载一份可读的清单文件（CSV）。平台的 `diff()` 只读激活分支，逐条分支切过去读的做法与 ADMIN-US-234 的多分支导出相同。
  2. 预检：在线、会话有效、对空间仍有查看权（读一次云端主干头）；该空间的结果不确定条目先各「确认结果」一次（ADMIN-US-232），已被接受的按已推送记账；经 ADMIN-US-234 的跨标签页询问确认没有任何标签页有未保存输入（有则写明是哪个标签页）。授权快照没有 `edit` 而修复包里有未推送修改时，也停在这一步并给出下文「按有没有未推送修改分支」的两条出路。不满足就停在这一步，不移除。确认框写明开着此空间的其他标签页数，修复期间它们被遮住、完成后不刷新即恢复。
  3. 移除并重新载入：经 ADMIN-US-250 通道发带 `reopen` 后续的 `release` 消息，让其他标签页关闭空间库 → 本页关库（`TeamDatabase.close()`，即 `rxdb.destroy()`）→ 用团队库工厂按作用域与身份建一个未连接的实例，`getAdapter()` 取本地适配器后调用 `dropStorage()`（库被别的连接挡住时抛错，提示关闭其他标签页后重试）→ 清掉该空间的本机分支记录 → 按首次载入重新打开（`openTeamDatabase()` 加主干导入）。移除本机副本的函数就是 ADMIN-US-234「移除单个空间副本」那一个（同一套顺序与失败处理），只有一处不同：234 在 `dropStorage()` 成功后会按名清掉该空间的协作包自有存储与需要处理条目，修复调用时传入保留项，修复包与本条目留到第 5 步。其他标签页按 `reopen` 处理、不离开空间：关库、保持 `busy` 遮罩，排队等到独占段结束后不刷新即重开（ADMIN-US-234 的移除用的是 `leave`，让它们离开空间）。
  4. 放回：已推送的分支按新设备首次打开的路径取回（`TeamTasks` 的 `createTaskBranch()`：在起点建分支、导入云端版本），再把修复包里的净变化写回为修改；仅在此设备的分支在原起点重建后写回；主干镜像上的误写放进一条「找回」分支。写回前逐条比对导出的改前值与重新载入后的当前值：一致则写入并标「已放回」；当前值已等于导出的改后值（那次上传其实已被云端接受）则不写入、标「已在云端」；其余情况，或起点版本在重新载入的主干里找不到，标「需核对」且不写入。
  5. 收尾：核对清单里每一条都是「已放回」「已在云端」「已放弃」，或用户对「需核对」的条目逐条点了「我已核对」之后，删除修复包与条目，位置回到修复前的分支。
- 已存成版本但云端未确认的本机版本，放回后变成普通修改，版本标识不保留，对应的待确认上传记录作废。
- **按有没有未推送修改分支，不按角色。** 没有未推送修改的成员（例如从来没有编辑权的只读成员）只有移除与重新载入两步。降为只读成员或审核者的人可能还留着降权前的修改（ADMIN-US-233）：导出照常，但放回经实体写入口（「按变更写入」走 `entityManager.saveMany()`），没有 `edit` 时被平台拒绝，修改放不回原分支。所以没有编辑权、又有未推送修改时，重修复在导出之后、移除之前停下，写明这些修改放不回，出路是放弃这些修改后继续（核对清单把它们标为「已放弃」，下载的清单文件仍在），或取消、恢复编辑权后再修复（AC#10）；不移除就不会丢任何一条。
- **重新载入不保留的本机状态。** 修复包除了有未推送内容的分支，还记下用户起过名、修改已清零的仅在此设备分支（只有名称与起点，ADMIN-US-249 规定它们保留），放回时在原起点重建（AC#11）。不保留的写在确认引导里：最近活动（ADMIN-US-231，随本机记录一并清掉）与额外工作树（见下文「工作树」）。
- **损坏分支上的导出。** `exportCommits()` 先跑损坏守卫，在已损坏的分支上会抛错；`diff()`、`listCommits()`、`commitChanges()` 不跑守卫。切入损坏的分支同样被守卫拒绝（`packages/rxdb-plugin-working-tree/src/working-tree/switch-branch-options.ts` 查的是目标分支），切离照常。所以只有当前所在的那条损坏分支能读：工作树条目走 `diff()`，云端未确认的本机版本先试 `exportCommits()`，被拒后改用 `listCommits()` 加逐个版本的 `commitChanges()`（`TeamWorkingTree` 今天没有 `commitChanges()`，补上）；不是当前分支的损坏分支读不出，走 AC#7。
- **工作树（ADMIN-US-260 交付后，C11）。** 两种修复都要切换主检出位或移除整个库，只能在主工作树里做：额外工作树的标签页里，条目照常显示，修复动作停用并写明回主工作树处理。轻修复的独占段不遮住工作树标签页（ADMIN-US-250 的锁只管共用主工作树的标签页）。重修复会连同额外工作树及其所挂分支一起删掉：导出范围包括这些分支，确认框写明将移除哪些工作树，未推送条数与涉及的分支把它们算进去；`release` 消息也要送到工作树所在的标签页，它们关库后才能 `dropStorage()`。重新载入后这些工作树不再存在，所挂分支的修改按第 4 步放回主工作树里的同名分支；工作树标签页写明工作树已随修复移除，给出回主工作树的入口。ADMIN-US-260 不交付时这一条不适用。
- **ADMIN-US-226 的补充观测。** 已登记在 ADMIN-US-226：随 V4，已被标为只读的损坏分支上普通保存是否仍被接受（被拒时界面要给出可读原因并指向修复条目）；随 V3，sqlite-wasm 主线程加 IndexedDB 下，另一个标签页释放连接后 `dropStorage()` 是否立即可删；随 V2，轻修复在实体页常驻时切到主干镜像再切回的耗时（与拉取的切换步骤同一项数据）。
- **测试注入。** 内核单测用 `team.testing.ts` 的团队库桩（今天模拟 `conflict`、`dirty_working_tree`、`not_fast_forward`、`commit_id_conflict`，要补 `precondition_mismatch` 与版本图损坏）；真实库上的前像不符在 `team-exchange.integration.spec.ts` 里用两份不同的数据制造；三端用例的写脏由 e2e 夹具在页面里切到主干镜像后保存一条来制造，注入入口只在 e2e 构建里存在（形态由 ADMIN-US-225 的验收基座约定），生产构建不含任何绕过锁的开关。
- **遮罩原因。** 修复期间其他共用主工作树的标签页显示 ADMIN-US-250 的 `busy` 遮罩，动作名取占用表的「本机副本修复」。本故事在 250 的原因表里新增 `repairing`：重修复中断后重新进入空间、修复包还在时，本页起这个遮罩，写明修复未完成、导出的修改仍在本机，动作为「继续修复」（剩余步骤需要联网而当前离线时停用并写明原因）与「离开此空间」（AC#6）。
- **testid**（登记进 ADMIN-US-227 的契约）：条目沿用 `attention-item`，`data-kind="local-copy"`，另带 `data-subkind`（`mirror` 误写、`reload` 重新载入）；动作沿用 `attention-action`，`data-action` 取 `move-mirror`（搬到新分支）、`reload`（重新载入本机副本）、`resume`（继续修复）。遮罩沿用 `space-gate`：`data-reason="mirror-dirty"` 上的搬到新分支为 `mirror-gate-move`，`data-reason="repairing"` 上的继续为 `repair-gate-resume`。修复对话框 `repair-dialog`，当前步骤 `repair-step`（带 `data-step`：`export`、`precheck`、`reload`、`restore`、`finish`），进度 `repair-progress`；核对清单行 `repair-check-row`（带 `data-state`：`restored`、`in-cloud`、`needs-review`、`abandoned`），没有编辑权时停在导出一步的两条出路 `repair-abandon-continue`、`repair-cancel`，「我已核对」`repair-check-ack`；读不出的分支逐条确认放弃 `repair-unreadable-confirm`（带 `data-branch-id`）。
- **三端对称。** 检测、修复与界面都在内核与协作包的原生 DOM 里（「我的修改」页的需要处理条目、`mirror-dirty` 遮罩上的动作、一个修复对话框）。重新载入之后工作台库是新实例，三端工作台布局按库实例重建页面出口（ADMIN-US-238、ADMIN-US-249、ADMIN-US-250 已要求），遵守「先卸载编辑界面、再关库或切分支」的现有约定；三端不新增代码。
- 不新增服务端命令与迁移。

## 实现文件

- `rxdb-admin-template/packages/collaboration/src/client/team-tasks.ts` —— `importPage()` 交出平台成因；主干镜像自检；轻修复与放回
- `rxdb-admin-template/packages/collaboration/src/client/team-database.ts` —— `TeamWorkingTree` 增加 `commitChanges()`（损坏分支上的导出用，`listCommits()` 已有）；移除本机副本的入口与 ADMIN-US-234 共用，增加保留项参数（修复包与修复条目）
- `rxdb-admin-template/packages/collaboration/src/client/attention.ts`（ADMIN-US-227 新增，ADMIN-US-232 扩展形状与类型表）—— 登记 `local-copy` 条目类型、两个子类与它们的动作
- `rxdb-admin-template/packages/collaboration/src/client/controller.ts` —— `failure()` 识别平台的版本图损坏等异常并登记条目
- `rxdb-admin-template/packages/collaboration/src/client/task-ledger.ts` —— 重新载入时清理并重建该空间的本机分支记录
- `rxdb-admin-template/packages/collaboration/src/client/local-copy-repair.ts`（新增）—— 归类函数、修复包存取、两种修复流程
- `rxdb-admin-template/packages/collaboration/src/client/repair-dialog.ts`（新增）—— 修复引导与核对清单
- `rxdb-admin-template/packages/collaboration/src/client/space-gate.ts`（ADMIN-US-250 新增）—— `mirror-dirty` 遮罩接上「搬到新分支」；原因表新增 `repairing`（修复未完成，动作为继续修复与离开此空间）
- `rxdb-admin-template/packages/collaboration/src/client/sync-reasons.ts`（ADMIN-US-227 新增）—— 新增停用原因 `local-copy`
- `rxdb-admin-template/packages/collaboration/src/client/team.testing.ts` —— 团队库桩补前像不符与版本图损坏
- `rxdb-admin-template/packages/collaboration/src/client/team-exchange.integration.spec.ts` —— 真实库上的前像不符与重新载入
- `rxdb-admin-template/packages/collaboration/src/messages.ts` —— 新文案词条
- `rxdb-admin-template/packages/collaboration/e2e/`（ADMIN-US-225 新增的 `e2e/shell/`）—— 三端同一份注入用例（新增）

## References

- [同步、空间与分支体验重做：方案与实施计划](../../plans/sync-workbench-redesign-tasks.md)
- [协作共享契约](../../collaboration-contract.md#下一版规则)（C07「显式边界」末段）
- [决策 D-14～D-24](../../decisions.md#d-14单一数据通道)（D-16）
- [ADMIN-EPIC-006](../../epics/ADMIN-EPIC-006.md)
- 前置：[ADMIN-US-230 顶栏显式拉取：主干落地并立即可见](ADMIN-US-230-explicit-pull-visible.md)
- 前置：[ADMIN-US-232 需要处理：分叉、结果不确定与会话过期](ADMIN-US-232-needs-attention-divergence-uncertain-session.md)
- 前置：[ADMIN-US-234 只在此设备的内容：退出拦截、导出与移除](ADMIN-US-234-device-only-content-protection.md)（可读导出、跨标签页询问未保存输入、移除单个空间副本）
- 前置：[ADMIN-US-239 首次载入、离线浏览与从本机数据导入](ADMIN-US-239-first-load-offline-import-local.md)（重新载入走首次载入）
- 前置：[ADMIN-US-250 本机一致性保护：多标签页、切换与拉取期间不写错分支、撤销边界](ADMIN-US-250-local-consistency-multi-tab-undo-boundary.md)（独占段、`mirror-dirty` 遮罩、`release` 消息）
- 相关：[ADMIN-US-227 同步工作台内核、三端同名绑定与顶栏同步组](ADMIN-US-227-sync-workbench-kernel-bindings-header.md)（需要处理条目的存储、停用原因表）
- 相关：[ADMIN-US-229 顶栏显式推送](ADMIN-US-229-explicit-push.md)（按记录折叠的函数、超限分批导出件的存储）
- 相关：[ADMIN-US-231 我的修改：未推送的记录、待拉取的版本与需要处理](ADMIN-US-231-sync-center.md)
- 相关：[ADMIN-US-260 工作树：为另一条分支开独立编辑位并集中管理](ADMIN-US-260-worktree-parallel-editing-management.md)（工作树内修复停用、重修复连同工作树移除）
- 相关：[ADMIN-US-226 阶段 0 技术验证与平台缺口立项](ADMIN-US-226-tech-validation-platform-gap-stories.md)（V2、V3、V4 的补充观测；平台缺口「适配器 dropStorage 登记为受支持的移除入口」）
- 平台能力：[US-305 提交图与 HEAD 持久化](../../../../requirements/stories/collaboration/US-305-commit-graph-head.md)（FR-051 损坏分支只读）
- 平台能力：[US-306 工作树与提交操作](../../../../requirements/stories/collaboration/US-306-working-tree-commits.md)
- 平台能力：[US-319 导入远端提交：保留提交身份并快进分支头](../../../../requirements/stories/collaboration/US-319-remote-commit-import.md)
- 平台能力：[US-320 放弃与恢复回写业务表](../../../../requirements/stories/collaboration/US-320-discard-restore-projection.md)
- 平台能力：[US-313 只读检出位](../../../../requirements/stories/collaboration/US-313-read-only-checkout.md)（`dropStorage()` 目前登记在它名下）
