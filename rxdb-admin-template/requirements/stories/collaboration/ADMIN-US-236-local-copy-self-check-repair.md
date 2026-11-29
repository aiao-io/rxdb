---
id: ADMIN-US-236
title: 本机副本自检与修复
status: Backlog
priority: High
epic: ADMIN-EPIC-006
created: 2026-11-29
updated: 2026-11-29
tags: [admin, sync, recovery, working-tree, multi-tab, collaboration]
dependsOn: [ADMIN-US-230, ADMIN-US-232]
capabilities: [rxdb:US-319, rxdb:US-306]
---

# 用户故事：本机副本自检与修复

## 作为/我想要/以便

**作为** 空间成员
**我想要** 本机副本出了问题时被明确告知并能修好
**以便** 不会陷入每次拉取都失败却不知道为什么，也不会在修的过程中丢掉已保存的修改

## 背景

- 交付阶段：阶段 2，顺序与出口见[计划](../../plans/sync-workbench-redesign-tasks.md#分阶段交付)；归属 [ADMIN-EPIC-006](../../epics/ADMIN-EPIC-006.md)。承接的旧验收：无。
- 为什么会坏：平台的导入只落在激活分支，拉取必须临时把主检出位切到主干镜像（`team-tasks.ts` 的 `sharedBranchId`，即本机的 `main` 分支）。新模型里实体页常驻，EntityList 没有外部写闸门，切换窗口内的一次保存会落在主干镜像上。[ADMIN-US-250](ADMIN-US-250-local-consistency-multi-tab-undo-boundary.md) 用跨标签页锁与遮罩去挡；挡不住时的发现与修复归本故事（D-16：检测并走修复，不静默丢弃）。
- 现状：导入被拒时只有一条提示，没有出路。`team-tasks.ts` 的 `importPage()` 把平台的 `dirty_working_tree` 显示成「本机有修改，请先保留或另存为新任务」——对主干镜像而言没有可另存的入口；其余成因一律显示「本机历史与服务端不一致，无法导入远端提交」。版本图损坏时平台抛出错误码为 `commit_graph_corrupted` 的异常，`controller.ts` 的 `failure()` 直接显示它的英文消息。此后每次拉取都重复同一个失败。
- 平台的立场：导入的前像核对与版本图守卫都是「拒绝、零写入、不自动挑一个还能用的状态」（`packages/rxdb-plugin-working-tree` 的 `import-command.ts`、`commit-graph-guard.ts`）。修复必须由产品给出，并且不能替用户丢掉已保存的内容。
- 分工：检测点嵌在 [ADMIN-US-230](ADMIN-US-230-explicit-pull-visible.md) 的拉取与 [ADMIN-US-229](ADMIN-US-229-explicit-push.md) 的推送里，阶段 1 遇到这些拒绝只报错并停止，本故事把它们归成一条「本机副本需要修复」并给出修复。条目结构沿用 [ADMIN-US-232](ADMIN-US-232-needs-attention-divergence-uncertain-session.md)；可读导出与移除本机副本的内核函数和 [ADMIN-US-234](ADMIN-US-234-device-only-content-protection.md) 共用；重新载入走 [ADMIN-US-239](ADMIN-US-239-first-load-offline-import-local.md) 的首次载入。

## 范围边界

### In Scope

- 三类异常的检测与归类：主干镜像上出现本机修改；导入被拒（前像不符、不能快进、缺少父版本、同标识不同内容、内容指纹不符）；版本图损坏
- 需要处理条目「本机副本需要修复」：可读原因、受影响的范围、动作
- 轻修复「搬到新分支」：把主干镜像上的误写原地搬到一条新分支，不重新载入，离线可用
- 重修复「重新载入本机副本」：导出 → 移除并重新载入 → 放回；中断后可以继续
- 核对清单：导出的每一项修改放回与否都有记录，放不回的不自动写入
- 修复期间其他标签页的遮罩与恢复

### Out of Scope

- 自动静默修复：任何会移动或删除用户修改的步骤都要用户确认
- 修复云端数据：修复全程不发出云端变更命令
- 预防写入落到主干镜像：归 [ADMIN-US-250](ADMIN-US-250-local-consistency-multi-tab-undo-boundary.md) 的锁与遮罩，以及平台缺口「分支级写保护」
- 首次载入的进度与断点续传本身：归 [ADMIN-US-239](ADMIN-US-239-first-load-offline-import-local.md)
- 「此设备上的数据」列表与「从此设备移除」入口：归 [ADMIN-US-234](ADMIN-US-234-device-only-content-protection.md)
- 放回时与主干新版本的冲突选择：归 [ADMIN-US-255](ADMIN-US-255-readable-diff-conflict-resolution.md)、[ADMIN-US-256](ADMIN-US-256-update-branch-local-or-unreviewed.md)；本故事的放回一律回到原起点，不并入主干新版本
- 备份文件恢复后的对账：归 [ADMIN-US-268](ADMIN-US-268-backup-restore-cloud-reconcile.md)

### 前置的平台能力

- 已有，可直接用：`importCommits()` 的被拒成因与零写入保证（平台 US-319）；版本图损坏的稳定错误码 `commit_graph_corrupted`、`workingTree.diff()`、`listCommits()`、`commitChanges()`、`createBranchFromCommit()`（平台 US-306）；`discard()` 把业务表逐行退回当前头（平台 US-320）；sqlite-wasm 适配器的 `dropStorage()`（IndexedDB 存储可删，适配器还连着时抛错）。
- 平台缺口「导入提交到非激活分支或分支级写保护」：交付后写入不会再落到主干镜像，轻修复只作存量兜底。
- 平台缺口「适配器 dropStorage 登记为受支持的移除入口」：在根需求登记前仍调用该入口；若被撤，重修复保持未交付，不自写按库名删除。

## 验收标准

| #   | 前置条件                                                                           | 操作                                           | 预期结果                                                                                                                                                                                                                                      | 状态 |
| --- | ---------------------------------------------------------------------------------- | ---------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| 1   | 本机主干镜像上出现了 2 条修改（注入）                                              | 点拉取                                         | 不导入任何版本，实体页数据不变；需要处理新增「本机副本需要修复」，写明有 2 条修改存到了不该存的位置并列出记录显示名，不显示错误码；拉取停用并读出原因，保存与当前分支的推送照常                                                               | ⬜   |
| 2   | 存在上述条目                                                                       | 点「搬到新分支」并确认；离线时再做一次         | 2 条修改成为一条新分支上的未推送修改，分支名含「找回」与时间，各字段取值与搬之前逐一相同；主干镜像不再有本机修改，条目消失；联网后再次拉取成功；全程不重新下载主干，离线也能完成                                                              | ⬜   |
| 3   | 导入前像不符；或某条分支的版本图损坏（各注入一次）                                 | 前者点拉取；后者在该分支上点推送               | 不导入、不存成新版本；需要处理新增「本机副本需要修复」，动作为「重新载入本机副本」，写明将保留的未推送修改条数与涉及的分支；技术详情默认折叠，不出现英文原文                                                                                  | ⬜   |
| 4   | 存在重新载入条目；分支甲已推送并另有 2 条未推送修改，分支乙仅在此设备、有 3 条修改 | 点「重新载入本机副本」并按引导确认             | 先下载一份可读的修改清单（涉及 5 条记录，含字段的改前与改后），再移除本机副本并重新载入，过程显示进度；完成后分支甲从云端取回并带着那 2 条未推送修改，分支乙在原起点重建并带着那 3 条修改，各分支的 ↑N 与修复前相同；核对清单逐条标「已放回」 | ⬜   |
| 5   | 重新载入后，某条导出的修改其改前值与重新载入的数据不一致                           | 查看核对清单                                   | 该条标「需核对」，并排显示导出的改前、改后与当前值；不自动写入；核对清单与下载的文件里都保留它；其余条目照常放回                                                                                                                              | ⬜   |
| 6   | 重新载入进行到一半时断网或关闭页面                                                 | 联网后再次进入空间                             | 条目仍在并标明修复未完成，导出的修改仍在本机；完成之前实体页不可编辑并写明原因；点继续后结果与一次完成相同                                                                                                                                    | ⬜   |
| 7   | 某条分支的未推送修改读不出来                                                       | 开始重新载入                                   | 停在导出一步，本机副本没有被移除；写明读不出的分支名；只有用户逐条确认放弃这些分支上读不出的修改后才继续；取消后零变化                                                                                                                        | ⬜   |
| 8   | 同一空间开着两个标签页，其中一个存在修复条目                                       | 在甲开始修复；完成后在两个标签页分别拉取与推送 | 修复期间乙显示遮罩，保存与命令被挡住；完成后乙不刷新即恢复，需要处理里不再有该条目；拉取与推送恢复正常；修复全程云端的主干与各分支没有任何变化                                                                                                | ⬜   |
| 9   | 三端，编辑者与只读成员各一个账号                                                   | 用注入的写脏场景与一次重新载入运行同一份用例   | 结果一致，用户已保存的修改没有一条被静默丢弃；只读成员的重新载入没有导出与放回两步，完成后数据与云端主干一致                                                                                                                                  | ⬜   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据：尚未实现。交付时按 AC 编号补测试文件与复验命令，三端各有同层证据。

## 技术笔记

- **检测与归类。** 内核一个归类函数，三处调用。（1）拉取：切到主干镜像之后、导入之前读 `status()`，`entryCount` 大于 0 或 `restoring` 为真即「主干镜像被写入」；向主干镜像导入时 `importCommits()` 返回 `dirty_working_tree` 同属此类，返回 `not_fast_forward`（主干镜像上有云端不认识的版本）归「需要重新载入」；向任何分支导入时返回 `precondition_mismatch`、`missing_parent`、`commit_id_conflict`、`fingerprint_mismatch` 也归「需要重新载入」。向当前分支导入时的 `not_fast_forward` 是分叉，归 ADMIN-US-232。（2）切换窗口内的写入：激活分支是主干镜像期间收到本机写入事件（`TeamDatabase.onWrite()`）时，立即中止本轮拉取并登记。（3）推送存版本、放弃、切分支、导入或导出时平台抛出 `code` 为 `commit_graph_corrupted` 的异常（`CommitErrorCode`，用 `isCommitErrorCode()` 判；带 `branchId` 与成因），归「需要重新载入」。平台此后把该分支标为只读，同一类调用持续被拒。`invalid_batch`、`unsupported_entity` 是下发内容或数据模式的问题，不归本故事，按 ADMIN-US-232 的文案规则提示。
- **今天的落点。** `team-tasks.ts` 的 `importPage()` 把 `dirty_working_tree` 映射成 `dirty`、其余映射成 `conflict`，改成把平台成因原样交给归类函数；`controller.ts` 的 `failure()` 不再直接显示平台异常的 `message`。条目登记进 ADMIN-US-232 的落盘来源，`kind` 为本机副本，分「误写」与「重新载入」两个子类。有条目时拉取停用：在 ADMIN-US-227 的停用原因表里新增原因码 `local-copy`（适用于拉取；损坏涉及当前分支时也适用于推送）。误写类条目不影响保存：新的保存继续被工作树捕获，修复时一并处理。
- **轻修复（全程本机，在 ADMIN-US-250 的跨标签页锁内）。** 切到主干镜像 → `diff({ granularity: 'entity' })` 读出误写的条目 → 经 RxDB 仓库读这些记录的当前值作为改后值（不直接用补丁原文）→ 写进修复包 → `discard()` 把主干镜像退回当前头 → 在主干头 `createBranchFromCommit()` 建新分支并切过去 → 按新增、修改、删除写回 → 登记本机分支记录 → 切回原来的工作分支 → 清撤销栈（`versionManager.resetSessionState()`）→ 删除修复包。修复包先于 `discard()` 落盘，之后任何一步失败都能从修复包继续。写回用 ADMIN-US-229 交付的按变更重放的写入口（新增、按字段修改、删除；今天 `team-database.ts` 的 `writeRecords()` 只会按给定标识新增）。
- **重修复。** 分五步，每步结束把进度记进修复包。
  1. 导出（在锁内）：对本机每条有未推送内容的分支以及主干镜像上的误写，读出按记录合并的净变化——与 ADMIN-US-231 待推送清单同一个合并函数（工作树条目加云端已确认头之后的本机版本），连同分支名、云端分支标识（已推送时）与起点版本写进修复包。修复包存在团队库之外的浏览器持久存储，按 身份 × 空间 一份，与 ADMIN-US-229 超限分批的导出件用同一种存储（体积可能超过 4 MiB，不放 localStorage）。同时用 ADMIN-US-234 的导出下载一份可读的清单文件（CSV）。平台的 `diff()` 只读激活分支，逐条分支切过去读的做法与 ADMIN-US-234 的多分支导出相同。
  2. 预检：在线、会话有效、对空间仍有查看权（读一次云端主干头）。不满足就停在这一步，不移除。
  3. 移除并重新载入：经 ADMIN-US-250 的通道让其他标签页释放连接 → `rxdb.destroy()` → 对未连接的实例用 `getAdapter()` 取本地适配器并调用 `dropStorage()`（IndexedDB 被别的连接挡住时抛错，提示关闭其他标签页后重试）→ 清掉该空间的本机分支记录 → 按首次载入重新打开（`openTeamDatabase()` 加主干导入）。移除本机副本的函数就是 ADMIN-US-234「移除单个空间副本」那一个（同一套顺序与失败处理），先交付的故事实现。
  4. 放回：已推送的分支按新设备首次打开的路径取回（`createTaskBranch()`：在起点建分支、导入云端版本），再把修复包里的净变化写回为修改；仅在此设备的分支在原起点重建后写回；主干镜像上的误写放进新分支。写回前逐条比对导出的改前值与重新载入后的当前值：一致则写入并标「已放回」；不一致，或起点版本在重新载入的主干里找不到，则标「需核对」且不写入。
  5. 收尾：核对清单里每一条都是「已放回」，或用户对「需核对」的条目逐条点了「我已核对」之后，删除修复包与条目。
- 已存成版本但云端未确认的本机版本，放回后变成普通修改，版本标识不保留，对应的待确认上传记录作废。若那次上传其实已被云端接受，取回的分支已含这些版本，净变化比对为空，不会重复。
- 只读成员没有未推送修改，重修复只有移除与重新载入两步。
- **损坏分支上的导出。** `exportCommits()` 先跑损坏守卫，在已损坏的分支上会抛错；`diff()`、`listCommits()`、`commitChanges()` 不跑守卫。导出时工作树条目一律走 `diff()`；云端未确认的本机版本先试 `exportCommits()`，被拒后改用 `listCommits()` 加逐个版本的 `commitChanges()`，仍读不出就走 AC#7。
- **需在 ADMIN-US-226 验证。** 已被标为只读的损坏分支上，普通保存是否仍被接受（被拒时界面要给出可读原因并指向修复条目）；sqlite-wasm 主线程加 IndexedDB 下，另一个标签页释放连接后 `dropStorage()` 是否立即可删；轻修复在实体页常驻时切到主干镜像再切回的耗时（与拉取的切换同一项）。
- **测试注入。** 内核单测用 `team.testing.ts` 的团队库桩（今天只模拟 `dirty_working_tree` 与 `not_fast_forward`，要补 `precondition_mismatch` 与版本图损坏）；真实库上的前像不符在 `team-exchange.integration.spec.ts` 里用两份不同的数据制造；三端用例的写脏由 e2e 夹具在页面里切到主干镜像后保存一条来制造，注入入口只在 e2e 构建里存在（形态由 ADMIN-US-225 的验收基座约定），生产构建不含任何绕过锁的开关。
- **三端对称。** 检测、修复与界面都在内核与协作包的原生 DOM 里（同步中心的条目加一个修复对话框）；三端只负责在修复期间卸载、完成后重新挂载实体页，与今天 `mount.ts` 的 `syncEditor()`「先卸载编辑界面再切库」同一规矩。
- 不新增服务端命令与迁移。

## 实现文件

- `rxdb-admin-template/packages/collaboration/src/client/team-tasks.ts` —— `importPage()` 交出平台成因；主干镜像自检；轻修复与放回
- `rxdb-admin-template/packages/collaboration/src/client/team-database.ts` —— `TeamWorkingTree` 增加 `commitChanges()`（损坏分支上的导出用，`listCommits()` 已有）；移除本机副本的入口与 ADMIN-US-234 共用
- `rxdb-admin-template/packages/collaboration/src/client/controller.ts` —— `failure()` 识别平台的版本图损坏等异常并登记条目
- `rxdb-admin-template/packages/collaboration/src/client/task-ledger.ts` —— 重新载入时清理并重建该空间的本机分支记录
- `rxdb-admin-template/packages/collaboration/src/client/local-copy-repair.ts`（新增）—— 归类函数、修复包存取、两种修复流程
- `rxdb-admin-template/packages/collaboration/src/client/repair-dialog.ts`（新增）—— 修复引导与核对清单
- `rxdb-admin-template/packages/collaboration/src/client/team.testing.ts` —— 团队库桩补前像不符与版本图损坏
- `rxdb-admin-template/packages/collaboration/src/client/team-exchange.integration.spec.ts` —— 真实库上的前像不符与重新载入
- `rxdb-admin-template/packages/collaboration/src/messages.ts` —— 新文案词条
- `rxdb-admin-template/packages/collaboration/e2e/local-copy-repair.spec.ts`（新增）—— 三端同一份注入用例

## References

- [同步、空间与分支体验重做：方案与实施计划](../../plans/sync-workbench-redesign-tasks.md)
- [协作共享契约](../../collaboration-contract.md#下一版规则)（C07）
- [决策 D-14～D-24](../../decisions.md#d-14单一数据通道)（D-16）
- [ADMIN-EPIC-006](../../epics/ADMIN-EPIC-006.md)
- 前置：[ADMIN-US-230 顶栏显式拉取：主干落地并立即可见](ADMIN-US-230-explicit-pull-visible.md)
- 前置：[ADMIN-US-232 需要处理：分叉、结果不确定与会话过期](ADMIN-US-232-needs-attention-divergence-uncertain-session.md)
- 相关：[ADMIN-US-231 同步中心](ADMIN-US-231-sync-center.md)
- 相关：[ADMIN-US-234 只在此设备的内容：退出拦截、导出与移除](ADMIN-US-234-device-only-content-protection.md)
- 相关：[ADMIN-US-239 首次载入、离线浏览与从本机数据导入](ADMIN-US-239-first-load-offline-import-local.md)
- 相关：[ADMIN-US-250 本机一致性保护：多标签页、切换与导入期间不写错分支、撤销边界](ADMIN-US-250-local-consistency-multi-tab-undo-boundary.md)
- 平台能力：[US-319 导入远端提交：保留提交身份并快进分支头](../../../../requirements/stories/collaboration/US-319-remote-commit-import.md)
- 平台能力：[US-306 工作树与提交操作](../../../../requirements/stories/collaboration/US-306-working-tree-commits.md)
- 平台能力：[US-320 放弃与恢复回写业务表](../../../../requirements/stories/collaboration/US-320-discard-restore-projection.md)
- 平台能力：[US-313 只读检出位](../../../../requirements/stories/collaboration/US-313-read-only-checkout.md)（`dropStorage()` 目前登记在它名下）
