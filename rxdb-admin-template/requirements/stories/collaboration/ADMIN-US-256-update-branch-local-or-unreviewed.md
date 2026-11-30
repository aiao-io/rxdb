---
id: ADMIN-US-256
title: 更新分支：把主干新版本并进仅在此设备或未送审的分支
status: Backlog
priority: High
epic: ADMIN-EPIC-008
created: 2026-11-29
updated: 2026-11-29
tags: [admin, branch, merge, conflict, collaboration]
dependsOn: [ADMIN-US-255, ADMIN-US-230, ADMIN-US-232]
capabilities: [rxdb:US-306, rxdb:US-319]
---

# 用户故事：更新分支：把主干新版本并进仅在此设备或未送审的分支

## 作为/我想要/以便

**作为** 正在分支上修改的编辑者
**我想要** 拉取后带不进来的主干新版本，点一下就并进我的分支，撞在同一字段上的逐项选
**以便** 看到的始终是最新主干加我的修改，冲突在我手里尽早解决，不拖到审核时

## 背景

- 交付阶段：阶段 4，顺序与出口见[计划](../../plans/sync-workbench-redesign-tasks.md#分阶段交付)；归属 [ADMIN-EPIC-008](../../epics/ADMIN-EPIC-008.md)。与 [ADMIN-US-255](ADMIN-US-255-readable-diff-conflict-resolution.md) 同批交付；[ADMIN-US-257](ADMIN-US-257-succeed-reviewed-branch-with-trace.md)、[ADMIN-US-261](ADMIN-US-261-direct-push-to-main.md) 以本故事为前置。
- 现状：分支没有办法跟上主干。服务端的分支起点登记后不变（协作包 `rxdb-admin-template/packages/collaboration/src/`，本节路径同此前缀；`server/tasks.ts` 的 `task` 命令写 `base: state.head`，`server/state-changes.ts` 的 `taskChanges()` 只放行头的变化）；客户端没有任何把主干新版本并进分支的动作，主干前进只在生成合并预览时以冲突的形式暴露（`client/pr-view.ts` 的 `previewControls()`）。[ADMIN-US-230](ADMIN-US-230-explicit-pull-visible.md) 交付后，拉取在两种情况下只给常驻提示：分支已推送，或与主干新版本有同字段冲突；提示上还没有出路。
- 做法是「接替」，不在原分支上原地合并（[D-14～D-24](../../decisions.md#d-14单一数据通道) 中的 D-20；[共享契约的下一版规则](../../collaboration-contract.md#下一版规则)中 C09 的接替）。以最新主干为起点建一条新分支，把原分支的净变更重放上去，同字段冲突由所有者逐项选择。仅在此设备的分支全程在本机完成；已推送的分支由服务端登记接替关系：新分支继承名称与所有者，原分支变为「已被接替」、只读留档。版本的形状因此不变：分支上的版本仍只有一个父版本，主干上的合并版本仍必带合并预览（迁移 `202611180002_exchange_commits.sql` 的 `commits_exchange_shape`）；分支登记表仍只追加。
- 判定同源：冲突用两端共用的 `records.ts` 的 `mergeRecords()` 判定，重放的内容是「合并结果相对最新主干的差」，与服务端生成合并预览时存下的内容是同一个算法（`server/governance.ts` 的 `makeCandidate()`）。不用平台 `versionManager.previewMerge()` 与 `mergeBranch()`：它们是单向覆盖，不做三方合并。
- 与相邻故事的分工：常驻提示与落后数来自 ADMIN-US-230，冲突处理面板来自 ADMIN-US-255，本故事交付提示上的「更新分支」及其全部后续。有进行中变更请求的分支归 ADMIN-US-257（阶段 5）；在它交付之前，这类分支的入口停用并写明原因，冲突仍在变更请求里处理。规则依据另见 C07（更新分支是显式的进，更新已推送的分支是明示包含推送的出；在跨标签页的锁下进行）、C03 修订的第 ④ 项、C08 的功能权限表（更新分支需要 edit）。
- 承接的旧验收：ADMIN-US-211 AC#3（冲突裁决可前移到更新分支，合并预览阶段的裁决保留）。旧故事保持 Done 留档，本故事交付时在对应旧 AC 旁注明接替关系。[ADMIN-US-211](ADMIN-US-211-three-way-conflict-preview.md) AC#3 本身不作废：没有更新分支就送审的分支，冲突照旧在合并预览里由所有者或有合并权的成员处理。

## 范围边界

### In Scope

- 常驻提示与分支芯片下拉上的「更新分支」；在线时先取回云端主干的新版本再并入，离线时只并入本机已有的主干版本
- 没有冲突时确认后直接完成；有同字段冲突时打开冲突处理面板，取消后零变化
- 仅在此设备的分支：本机完成，离线可用，名称与状态不变，不产生任何云端记录
- 已推送、没有变更请求的分支：确认框写明会一并推送、推送到哪条分支、谁能看到、其中几项修改此前只在此设备；完成后云端登记接替，新分支继承名称与所有者，原分支只读留档
- 「更新前的历史」：原分支各版本的说明、作者与时间只读可查
- 同一条分支在我的另一台设备上：没有未推送修改时拉取即跟到更新后的分支；有未推送修改时进「需要处理」，出路为搬到更新后的分支、另存为新分支
- 结果不确定与重试：不产生重复的分支或版本，本机修改不丢
- 更新做不成时零变化并写明原因：未保存输入、本机拒绝写入、分支有分叉或待确认的条目、离线（已推送的分支）、分支审核中、没有编辑权
- [ADMIN-US-235](ADMIN-US-235-after-merge-local-landing.md) 里搬不动的未推送修改：条目增加「逐项选择后搬到新分支」
- 服务端：接替登记命令（登记与上传一次完成、幂等）、分支登记表的两个新列（接替自、原起点）、读取投影、对已被接替分支的拒绝
- 分支状态「已被接替」接入状态推导；被接替后的 ↓N 口径

### Out of Scope

- 有进行中变更请求的分支：[ADMIN-US-257](ADMIN-US-257-succeed-reviewed-branch-with-trace.md)
- 「覆盖了主干的更新」标注与更新前后的净变更比对：ADMIN-US-257。本故事只把原起点与接替关系存下来，供它计算
- 冲突处理面板与差异表本身：[ADMIN-US-255](ADMIN-US-255-readable-diff-conflict-resolution.md)
- 拉取、三种落地方式、常驻提示与落后数：[ADMIN-US-230](ADMIN-US-230-explicit-pull-visible.md)。没有冲突的仅在此设备分支仍由拉取自动带入，不需要点更新分支
- 分支页「已归档」分区里列出已被接替的分支（[ADMIN-US-253](ADMIN-US-253-branch-management.md)）；分支版本列表顶部的入口（[ADMIN-US-258](ADMIN-US-258-version-history-compare-restore.md)）
- 接替时把审核资格名单并入新分支：名单由 [ADMIN-US-254](ADMIN-US-254-team-branches-transfer.md) 引入，并入由 ADMIN-US-257 完成
- 额外工作树里的更新分支：入口停用，回主工作树处理（[ADMIN-US-260](ADMIN-US-260-worktree-parallel-editing-management.md)）
- 直接推送空间里主干位置上的推送被冲突拦下之后的引导（ADMIN-US-261）；它用的是本故事「仅在此设备」的同一条路
- 逐个重放原来的各个版本（变基）、手动压缩版本、只更新部分记录、把同事的分支并进来：不提供。更新后的分支上是一个包含全部净变更的版本
- 自动更新分支：不做（D-15）

### 前置的平台能力

- 已有并直接使用：`workingTree.status()`、`diff()`、`commit()`、`exportCommits()`（[US-306](../../../../requirements/stories/collaboration/US-306-working-tree-commits.md)、[US-319](../../../../requirements/stories/collaboration/US-319-remote-commit-import.md)）；`importCommits()`（US-319）；`createBranchFromCommit()`（[US-314](../../../../requirements/stories/collaboration/US-314-writable-worktrees.md)）；history 插件的 `switchBranch()`、`removeBranch()`、`resetSessionState()`（[US-308](../../../../requirements/stories/collaboration/US-308-branch-isolation-conflict.md)）。
- 不使用：`versionManager.previewMerge()`、`mergeBranch()`（[US-312](../../../../requirements/stories/collaboration/US-312-branch-compare-merge-preview.md)）。它们的合并是单向覆盖。
- 缺口「导入提交到非激活分支或分支级写保护」（计划的平台缺口表）：读主干内容与建新分支都要临时把主检出位切到主干镜像。平台交付前沿用 [ADMIN-US-250](ADMIN-US-250-local-consistency-multi-tab-undo-boundary.md) 的跨标签页锁与遮罩。
- 需在 [ADMIN-US-226](ADMIN-US-226-tech-validation-platform-gap-stories.md) 验证：本机重放的结果与服务端合并预览逐字一致（含带选择的同字段冲突）；万级数据下「切到主干镜像、重放、切回」的延迟。前一项不通过时本故事整体改期，由产品负责人确认：更新分支的每一条路径都依赖同一个重放。

## 验收标准

| #   | 前置条件                                                                                                                                                                                               | 操作                                                                                                                                                                                   | 预期结果                                                                                                                                                                                                                                                                                                                                                                                                                                                       | 状态 |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| 1   | 我是编辑者；分支「调价」已推送 2 个版本、没有变更请求，此设备另有 1 项未推送修改；主干有 3 个新版本与它不冲突，我已拉取，常驻提示与分支芯片都写明落后 3；同一空间开着第二个标签页                      | 点常驻提示上的「更新分支」；先取消一次，再确认；期间观察第二个标签页                                                                                                                   | 确认框写明：会把主干的 3 个版本并进分支并一并推送；推送到「调价」；本空间有查看权的成员都能看到；其中 1 项修改此前只在此设备。取消后零变化。确认后不刷新：列表是最新主干加我的全部修改；芯片为「分支：调价 · 已推送」，不再显示落后，↑N 为 0，常驻提示消失，轮次号加一。进行中第二个标签页的保存与命令被挡住并写明正在更新分支，结束后不刷新即显示同样的数据与芯片。主干没有变化，另一账号的 ↓N 不变                                                           | ⬜   |
| 2   | 分别处于：分支仅在此设备、设备离线；分支已推送且没有变更请求、在线。两种情况下分支都有 4 项修改，主干新版本与其中 2 项在同一字段上取值不同，另有 1 条记录我与同事改了不同的字段                        | 点「更新分支」；在冲突处理里 1 处选「用我的」、1 处选「用主干的」；先取消一次，再重新进入并确认                                                                                        | 冲突处理恰好列出这 2 处。取消后列表、↑N、芯片与常驻提示都不变。确认后列表是最新主干加我的修改：选「用我的」的那处是我的值，选「用主干的」的那处是主干的值，改了不同字段的那条两人的修改都在；不再显示落后；撤销不能回到更新之前。仅在此设备：全程不发云端请求，分支名与状态不变，↑N 等于仍与主干不同的记录数。已推送：云端这条分支以最新主干为起点、只有 1 个版本，↑N 为 0；随后为它生成合并预览，没有冲突，改动恰好是我的修改                                 | ⬜   |
| 3   | 已推送的分支「调价」完成了一次更新，更新前有 2 个版本                                                                                                                                                  | 从更新结果提示或分支芯片下拉打开「更新前的历史」；另一名成员经读取接口读这条分支与原分支；我绕过界面向原分支上传一个版本，并为原分支新建变更请求                                       | 当前分支的版本从更新后的那一个开始，说明写明并入了主干的几个版本，作者是我。「更新前的历史」只读列出原来 2 个版本的说明、作者与时间，可展开看各自的改动，没有任何编辑入口。另一名成员读到的分支名称不变、版本同样从更新后的开始；原分支的全部版本仍读得到，状态为已被接替。两次直接调用都被服务端拒绝，原分支不变                                                                                                                                              | ⬜   |
| 4   | 同一账号的两台设备都打开过分支「调价」；设备一完成了更新。设备二分别处于：没有未推送修改；有 2 项未推送修改，其中 1 项与更新后的分支在同一字段上取值不同                                               | 设备二不刷新先观察，再点拉取；有修改时在「需要处理」里先后走两条出路（各用一份独立的数据）                                                                                             | 拉取前：↓N 增加，芯片写明此分支已在另一台设备更新，列表数据不变。没有修改：拉取后跟到更新后的分支，名称不变，列表是最新数据，不产生条目。有修改：修改原样保留，推送停用并读出原因；「需要处理」新增一条，写明分支名与 2 项修改，动作为「把修改搬到更新后的分支」与「另存为新分支」，重复拉取不重复计数。选搬过去：取值不同的那 1 项进入冲突处理，完成后 2 项修改在更新后的分支上、未推送，条目消失。选另存：修改进入一条新分支，更新后的分支不受影响，条目消失 | ⬜   |
| 5   | 更新已推送的分支，确认之后分别注入：请求发出前断网；请求已被服务端接受但回应丢失                                                                                                                       | 查看结果；关闭标签页后重开；前者联网后点「重试」，后者点「确认结果」                                                                                                                   | 两种情况都不显示成功，停在更新前的分支上，本机修改一项不少。「需要处理」出现一条更新结果未确认的条目，重开后仍在，另一个标签页同样显示；该分支的推送与再次更新停用并指向这一条，保存与其他分支的操作不受影响。重试或确认后完成更新，结果与 AC#1 相同。云端这个名称下始终只有一条未被接替的分支，更新后的版本只有 1 个，原分支只被接替一次                                                                                                                      | ⬜   |
| 6   | 分别处于：表单有未保存输入；重放时本机拒绝写入（我新建的分类与主干新增的分类名称相同，用例可注入）；分支有分叉或结果不确定的条目；分支已推送而设备离线；分支有进行中的变更请求；我在此期间失去了编辑权 | 点或聚焦「更新分支」                                                                                                                                                                   | 未保存输入：被拦下并把焦点移到该表单。本机拒绝写入：停在原分支，列表、↑N、芯片与常驻提示都不变，提示用记录标题与字段标签写明哪一项与主干的哪条记录撞了，并能跳到那条记录。分叉或结果不确定、离线、审核中：入口保留、可聚焦，读屏读出原因与出路（先处置那一条；联网后再试；在变更请求里处理冲突，或先撤回），点击不发请求、不产生条目。失去编辑权：入口不出现，未推送修改保留                                                                                   | ⬜   |
| 7   | 我的变更请求已被合并；此设备在该分支上还有 2 项未推送修改，其中 1 项与主干新版本在同一字段上取值不同，「需要处理」里已有那条搬不动的条目                                                               | 在条目上点「逐项选择后搬到新分支」；先取消一次，再进入，选「用我的」并确认                                                                                                             | 冲突处理列出这 1 处。取消后零变化，条目与原有的导出、放弃两条出路都在。确认后 2 项修改出现在一条以最新主干为起点、仅在此设备的新分支上，列表是最新主干加这 2 项修改，条目消失。已合并的分支与它的变更请求不变，云端没有登记任何接替                                                                                                                                                                                                                            | ⬜   |
| 8   | 只读成员、只有审核权的审核者、不是所有者的编辑者、管理员各一名；我名下有一条已推送的分支、一条已被接替的原分支、一条已合并的分支                                                                       | 前两人查找「更新分支」入口；四人各自绕过界面，以有效会话对我的已推送分支直接调用接替登记；我自己对已被接替的原分支、已合并的分支调用同一登记，再用一个不在主干历史上的版本作新起点调用 | 没有编辑权的两人界面上没有「更新分支」入口。全部调用被服务端拒绝：不是所有者的一律被拒，管理员也不例外。云端没有新分支、没有新版本；我的分支名称、状态与所有者不变；审计里没有接替记录                                                                                                                                                                                                                                                                         | ⬜   |
| 9   | 三端（Angular / React / Vue），两个账号                                                                                                                                                                | 运行同一份更新分支用例：没有冲突、含真实冲突、另一台设备、结果不确定                                                                                                                   | 三端的入口、确认框、冲突处理、结果提示、testid 与最终数据一致；任一端缺入口即失败                                                                                                                                                                                                                                                                                                                                                                              | ⬜   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据：尚未实现。交付时按 AC 编号补测试文件与复验命令，三端各有同层证据。

## 技术笔记

未带前缀的路径相对协作包源码 `rxdb-admin-template/packages/collaboration/src/`；以 `packages/`、`apps/`、`rxdb-admin-template/` 开头的是仓库根路径。服务端代码里分支仍叫 task，界面只出现「分支」。

- **净变更与重放**（扩展 ADMIN-US-230 的 `client/pull-landing.ts`，自动带入已用同一套推导，本故事加上冲突选择）：
  1. 三方内容只取「分支改过的记录」并上「主干在分支起点之后改过的记录」。分支一侧来自工作树条目（`workingTree.diff()`）与起点之后本机版本的变更（`exportCommits({ afterCommitId })`）；主干一侧来自主干镜像上起点之后各版本的变更。共同起点 B 是分支起点时这些记录的内容，S 是分支当前内容，T 是本机主干镜像头的内容；推导用两端共用的 `changes.ts`（`applyChanges()`、`revertChanges()`、`diffRecords()`）。
  2. `mergeRecords(B, S, T, 选择, systemFieldOf(清单))`。冲突清单为空或每处都有选择之后，`diffRecords(T, 合并结果)` 就是要重放的内容。
  3. 在主干镜像头用 `createBranchFromCommit()` 建新分支、切过去，用 ADMIN-US-230 给 `client/team-database.ts` 的 `TeamDatabase` 补的按变更写入口重放（新增、按字段修改、删除；被引用的实体在前）。任一步失败：删除新分支（`versionManager.removeBranch()`）、切回原分支。原分支在成功之前不动，这就是「取消与失败零变化」的来源。
  4. 成功后 `versionManager.resetSessionState()` 清撤销栈（D-16），重算计数。
- **锁与输入核对**。计算三方内容要切到主干镜像读 T，是 ADMIN-US-250 的一次独占段（`client/space-lock.ts`），遮罩原因写「正在更新分支」。在线时这一段先按 ADMIN-US-230 的拉取步骤把主干镜像带到云端头，结果提示一并列出取回的版本；离线时只用镜像已有的版本并在提示里写明。面板打开期间不持锁。确认时再进一次独占段，先核对分支的本机头、工作树修订号与主干镜像头和计算时相同；有变化就重算并回到面板，走 ADMIN-US-255 的重新确认。有未保存输入时在第一步被拦下（现 `client/controller.ts` 的 `assertSaved()`）。
- **仅在此设备的分支**。不调用服务端。本机记录（`client/task-ledger.ts`）把分支名、名称来源与未登记状态转给新分支，起点改为新起点，并记下「原起点」：第一次更新之前的起点，之后的更新不改它。有已存成、从未被云端接受的版本时，它们的变更算进净变更，重放后成为新分支上的修改，原来的待上传记录作废。该分支有结果不确定的登记或上传时不允许更新（它可能已在云端登记），先按 ADMIN-US-232 确认。直接推送空间里停在主干位置、尚未进入主干的修改（ADMIN-US-261）是同一种未登记的工作分支，走这条路。
- **已推送的分支**。重放后 `commit()` 成一个版本，作者是我，说明自动生成（并入了主干的几个版本，按起点到新起点的第一父链计），再发接替登记命令。收到回执后本机记录改指新分支（分支标识、起点、云端头），当前位置切过去；原本机分支留在库里不再引用（平台不改写历史）。此设备未推送的修改已含在这个版本里，所以确认框要写明其中几项此前只在此设备。
- **服务端：接替登记**（`model.ts` 的 `Command`、`server/input.ts`、`server/tasks.ts`）。新命令带：新分支标识、被接替分支的标识与预期头（另一台设备此间推送过就按 `diverged` 拒绝）、新起点、版本链。裁决：`server/access.ts` 的 `editTask()`（有 edit 且是被接替分支的所有者）；被接替分支没有已合并的变更请求、没有被接替过、没有进行中的变更请求（最后一条由 ADMIN-US-257 放开）；新起点在主干第一父链上，否则 `ancestry`（沿用 ADMIN-US-229 给登记加的预加载，`CommitStore.path()` 的 `reached`）；版本链走 `acceptChain()` 的全部校验（普通版本、单父且第一个接在新起点上、作者是调用者、指纹复算、前像核对）。同一事务里插入新分支的登记行与引用行并接受版本链；新行的名称与所有者取被接替分支的，接替自写被接替分支，原起点取被接替分支的原起点，没有则取它的起点。命令结果带新旧分支标识与新旧起点，`server/engine.ts` 的 `execute()` 写下的那条审计因此自足；`client/pr-view.ts` 的 `auditLabels` 补词条。
- **幂等**。同一幂等键返回原回执（`engine.ts` 的 `receipt()`，与 `upload`、`fork` 一样先核对编辑权）；请求指纹与它们一样只取版本标识与内容指纹（`requestFingerprint()`）。换一个幂等键重发同一个新分支标识得到 `exists`，所以重试必须复用幂等键、新分支标识与那个版本。
- **迁移**（一份新迁移）。`admin_private.tasks` 加两列：接替自（可空，外键指向本表，加唯一的部分索引，一条分支至多被接替一次）与原起点（可空，外键指向版本表）。两列都在插入时写定，表仍只追加，专用角色对它仍只有 `SELECT, INSERT`（`202611180001_service_role.sql`）。「已被接替」不存列，由「是否有登记行的接替自指向它」现算。`public.admin_tasks`（`202611170004_supabase_native.sql`）末尾追加这两列与「被谁接替」。全部语句可重复执行；登记进 `rxdb-admin-template/deploy/migrations.json`。[ADMIN-US-217](ADMIN-US-217-production-deployment-operations.md) 的迁移幂等与结构导出比对、[ADMIN-US-220](ADMIN-US-220-supabase-only-deployment.md) AC#4 的权限清单随本故事复验（授权不变，只多两列）。
- **首次登记可声明原起点**。ADMIN-US-229 的登记信息（随 `upload` 命令）增加可选的原起点：必须在主干第一父链上且不晚于起点，否则 `ancestry`；存进新列。只有这一处由客户端声明，因为仅在此设备时的更新从未到过云端；已登记分支的接替由服务端自己带过去，命令里没有这个字段。它供 ADMIN-US-257 计算「覆盖了主干的更新」，本故事只存不算。
- **对已被接替分支的拒绝**。`upload`、`pr`、`pr_state` 的重开与再次接替，对已被接替的分支按 `state` 拒绝，`details` 带接替分支的标识；`fork` 不拒绝（「另存为新分支」走它）。`server/pg-workspace.ts` 读分支时（`taskSelect`）带出被谁接替。
- **加锁顺序**（`server/scope.ts`）。治理行共享锁 → 被接替分支名下的变更请求（`lockTaskPrs()`，与 `upload` 相同）→ 主干引用共享锁（核对起点与推导父内容期间主干不能推进）→ 被接替分支的引用 `FOR UPDATE` → 新分支标识判重；之后确认这期间没有新建变更请求，否则 `RetryCommand`。与 `upload`、`pr` 同序，「接替时没有进行中的变更请求」不会被并发的新建打破。`server/plan.ts` 增加一种预加载：新版本改动到的记录在新起点时的内容，与起点是否在第一父链上；`server/content.ts` 用 `derive.ts` 的 `sharedRecordsAt()` 读取（新起点可以早于当前主干头）。
- **写回与广播**。新登记行是新增，被接替分支的行不变，`server/state-changes.ts` 的 `taskChanges()` 不用改；`server/signal.ts` 的 `broadcastOf()` 在有新登记时已标 `tasks` 类，其他设备与成员靠现有的 `applySignals()` 重读。
- **另一台设备**。分支被接替后，这条分支在别的设备上的「云端新版本数」按接替分支的版本计：ADMIN-US-230 的待拉取读取函数在分支有接替者时返回接替分支的标识、头与版本数。拉取时，本机该分支没有未推送内容就从新起点另起本机分支并导入接替分支的版本（ADMIN-US-232「放弃本机修改并跟上」用的那段另起分支逻辑），本机记录改指；有未推送内容就不动，由「本机记录里的分支在云端有接替者」加「本机有未推送内容」派生一条条目（`client/attention.ts`，派生型，各标签页各自算出）。接替分支已经合并时，沿接替关系找到最终那条分支，按 ADMIN-US-235 的已合并规则处理。
- **搬到更新后的分支**。三方是：原分支云端头的内容（共同起点）、本机原分支当前内容、接替分支云端头的内容。同一套 `mergeRecords()`、面板（两侧称呼为「我的」与「更新后的分支」）与重放，结果是接替分支上的未推送修改。「另存为新分支」沿用 `fork` 命令：不是接替，不继承任何东西（C03）。
- **ADMIN-US-235 的新出路**。三方是：已合并分支云端头的内容、本机该分支当前内容、最新主干。结果是一条以最新主干为起点、仅在此设备的新分支，不登记接替（原变更请求已经结束）。
- **结果不确定**。接替登记走 ADMIN-US-232 的待确认记录：带被接替分支的标识，属于会拦住同分支推送的类型；只存幂等键、新分支标识与版本范围，重试时从本机库重新导出。确认之前本机记录仍指原分支、当前位置停在原分支，建好的本机新分支与那个版本保留。确认成功后才改指并切过去；确认之前在原分支上新保存的修改，按「搬到更新后的分支」的同一条路处理。服务端明确拒绝时删除本机新分支，回到常驻提示。离线时内核先判在线，直接给出停用原因，不写待确认记录。
- **状态、入口与权限表**。`client/branch-state.ts` 增加「已被接替」，testid 取值 `succeeded`（与 ADMIN-US-253 的约定相同）。`client/sync-reasons.ts` 增加更新分支的停用原因：未保存输入、离线、分叉未处置、待确认请求、审核中。[ADMIN-US-242](ADMIN-US-242-role-based-visibility.md) 的 `space-features.ts` 登记「更新分支」需要 `edit`、无权时不出现，对应接替登记命令并带负例标题（AC#8）。ADMIN-US-253 交付后，接替分支的名称与所有者改取它的状态表里的当前值，并为接替分支建状态行。
- **「更新前的历史」**。读原分支头到起点（不含）的版本（现有 `reader.history()`，范围取被接替分支的头与起点），只读列表，可沿接替关系一直往前翻。ADMIN-US-258 交付后入口并到分支版本列表顶部。
- **规模**。接替登记的成本与新版本改动的记录数、新起点到主干头的距离有关，与空间总量无关（ADMIN-US-218）。[ADMIN-US-248](ADMIN-US-248-space-scale-quota-retention.md) 的「起点落后的分支必须先更新分支」用的是本故事的入口。
- **三端对称**。入口、确认框、结果提示与「更新前的历史」都是协作包里的原生 DOM，挂在 ADMIN-US-230 的常驻提示（`client/pull-view.ts`）与 ADMIN-US-249 的芯片下拉（`client/branch-chip.ts`）上，命令经 ADMIN-US-227 的内核，三端不各写一份。testid：`branch-update`、`branch-update-confirm`、`branch-update-result`、`branch-prior-history`；登记进 ADMIN-US-227 的契约。文案进 `messages.ts` 的词条目录。

## 实现文件

- `rxdb-admin-template/packages/collaboration/src/client/pull-landing.ts`（ADMIN-US-230 新增）—— 重放加入冲突选择；输入核对；失败回退
- `rxdb-admin-template/packages/collaboration/src/client/branch-update.ts`（新增）—— 更新分支的流程（仅在此设备与已推送两条路径），以及确认框、结果提示与「更新前的历史」的原生 DOM
- `rxdb-admin-template/packages/collaboration/src/client/team-tasks.ts` —— 建新分支、重放后存成版本、改指与原分支留存；另一台设备上跟到接替分支
- `rxdb-admin-template/packages/collaboration/src/client/task-ledger.ts` —— 本机记录增加原起点、接替登记的待确认信息与改指
- `rxdb-admin-template/packages/collaboration/src/client/controller.ts` —— 发起接替登记；`tasks` 类通知后识别被接替的分支
- `rxdb-admin-template/packages/collaboration/src/client/pull-view.ts`（ADMIN-US-230 新增）—— 常驻提示加「更新分支」
- `rxdb-admin-template/packages/collaboration/src/client/branch-chip.ts`（ADMIN-US-249 新增）—— 下拉加「更新分支」与「更新前的历史」；「已在另一台设备更新」的呈现
- `rxdb-admin-template/packages/collaboration/src/client/branch-state.ts`（ADMIN-US-249 新增）—— 状态推导加入已被接替
- `rxdb-admin-template/packages/collaboration/src/client/attention.ts`（ADMIN-US-232 新增）—— 登记「此分支已在另一台设备更新」「更新结果未确认」两种条目；给 ADMIN-US-235 的条目加一个动作
- `rxdb-admin-template/packages/collaboration/src/client/sync-reasons.ts`（ADMIN-US-227 新增）—— 更新分支的停用原因
- `rxdb-admin-template/packages/collaboration/src/space-features.ts`（ADMIN-US-242 新增）—— 登记「更新分支」所需的权限
- `rxdb-admin-template/packages/collaboration/src/model.ts` —— `Command` 增加接替登记；`Task` 增加接替自、原起点与被谁接替
- `rxdb-admin-template/packages/collaboration/src/server/input.ts` —— 接替登记的字段校验；登记信息里的原起点
- `rxdb-admin-template/packages/collaboration/src/server/tasks.ts` —— 接替登记的裁决；`upload`、`pr`、`pr_state` 对已被接替分支的拒绝；登记时存原起点
- `rxdb-admin-template/packages/collaboration/src/server/scope.ts` —— 接替登记的加载与加锁顺序
- `rxdb-admin-template/packages/collaboration/src/server/plan.ts` —— 接替登记的预加载声明
- `rxdb-admin-template/packages/collaboration/src/server/content.ts` —— 按上一条声明读取新起点时的内容与路径
- `rxdb-admin-template/packages/collaboration/src/server/pg-workspace.ts` —— 登记行读写两个新列；读出被谁接替
- `rxdb-admin-template/packages/collaboration/src/server/memory.testing.ts` —— 内存存储同步支持两个新列
- `rxdb-admin-template/packages/collaboration/src/rows.ts` —— 分支行映射带上新列
- `rxdb-admin-template/packages/collaboration/src/reader.ts` —— 待拉取读取函数的结果带上接替分支；按分支范围读「更新前的历史」
- `rxdb-admin-template/supabase/migrations/`（新增一份迁移）—— 登记表两列与唯一索引；改写 `admin_tasks`；待拉取读取函数返回接替分支
- `rxdb-admin-template/deploy/migrations.json` —— 登记新迁移的回滚说明
- `rxdb-admin-template/packages/collaboration/src/messages.ts` —— 确认框、结果提示、停用原因、条目与拒绝原因的词条
- `rxdb-admin-template/packages/collaboration/src/server/engine.spec.ts` —— 接替登记的授权、状态前置、起点校验与幂等
- `rxdb-admin-template/packages/collaboration/src/server/repository.integration.spec.ts` —— 接替登记与推送、新建变更请求并发时的裁决；唯一索引
- `rxdb-admin-template/packages/collaboration/src/server/service-role.integration.spec.ts` —— 登记表仍只追加；重跑迁移后权限逐项不变
- `rxdb-admin-template/packages/collaboration/src/server/read-projections.integration.spec.ts` —— `admin_tasks` 新列的可见性：成员、只读成员、被移出成员、跨空间
- `rxdb-admin-template/packages/collaboration/src/client/team-exchange.integration.spec.ts` —— 真实服务端上的更新分支：重放结果与服务端合并预览一致、另一台设备跟随
- `rxdb-admin-template/packages/collaboration/src/client/team-tasks.spec.ts` —— 重放失败回退、输入变化后重算、结果不确定期间的本机状态
- `rxdb-admin-template/packages/collaboration/e2e/shell/branch-update.spec.ts`（新增）—— 三端同一份浏览器用例；目录由 ADMIN-US-225 建立

## References

- [同步、空间与分支体验重做：方案与实施计划](../../plans/sync-workbench-redesign-tasks.md)
- [协作共享契约](../../collaboration-contract.md#下一版规则)：C09（接替、状态与转换）、C07（显式边界、拉取的落地、并发保护）、C03 的修订、C08 的功能权限表
- [决策 D-14～D-24](../../decisions.md#d-14单一数据通道)：D-20、D-15、D-16
- [ADMIN-EPIC-008](../../epics/ADMIN-EPIC-008.md)
- 前置：[ADMIN-US-255 看得懂的差异与冲突处理](ADMIN-US-255-readable-diff-conflict-resolution.md)
- 前置：[ADMIN-US-230 顶栏显式拉取：主干落地并立即可见](ADMIN-US-230-explicit-pull-visible.md)
- 前置：[ADMIN-US-232 需要处理：分叉、结果不确定与会话过期](ADMIN-US-232-needs-attention-divergence-uncertain-session.md)
- 相关：[ADMIN-US-229 顶栏显式推送](ADMIN-US-229-explicit-push.md)（登记信息、按变更写入口）、[ADMIN-US-235 合并之后的本机落地](ADMIN-US-235-after-merge-local-landing.md)（搬不动的条目）、[ADMIN-US-249 工作分支：保存即有分支与顶栏分支芯片](ADMIN-US-249-working-branch-and-branch-chip.md)（芯片与状态推导）、[ADMIN-US-250 本机一致性保护：多标签页、切换与导入期间不写错分支、撤销边界](ADMIN-US-250-local-consistency-multi-tab-undo-boundary.md)（独占段）
- 相关：[ADMIN-US-227 同步工作台内核、三端同名绑定与顶栏同步组](ADMIN-US-227-sync-workbench-kernel-bindings-header.md)、[ADMIN-US-242 按角色显隐：菜单、路由、顶栏与页面入口同一口径](ADMIN-US-242-role-based-visibility.md)、[ADMIN-US-248 空间规模、配额与保留](ADMIN-US-248-space-scale-quota-retention.md)
- 验证：[ADMIN-US-226 阶段 0 技术验证与平台缺口立项](ADMIN-US-226-tech-validation-platform-gap-stories.md)
- 在本故事之上：[ADMIN-US-257 接替已送审的分支并留痕](ADMIN-US-257-succeed-reviewed-branch-with-trace.md)、[ADMIN-US-261 直接推送到主干](ADMIN-US-261-direct-push-to-main.md)、[ADMIN-US-253 分支管理：列表、改名、归档、恢复与删除](ADMIN-US-253-branch-management.md)、[ADMIN-US-254 团队分支：看见同事在改什么，并能移交](ADMIN-US-254-team-branches-transfer.md)、[ADMIN-US-258 版本历史、对比与恢复](ADMIN-US-258-version-history-compare-restore.md)、[ADMIN-US-260 工作树：为另一条分支开独立编辑位并集中管理](ADMIN-US-260-worktree-parallel-editing-management.md)
- 承接的旧故事：[ADMIN-US-211 三方冲突检测与合并预览](ADMIN-US-211-three-way-conflict-preview.md)
- 相关旧故事：[ADMIN-US-206 草稿云同步、跨设备续作与离线恢复](ADMIN-US-206-draft-sync-offline-recovery.md)（另存为新分支）、[ADMIN-US-218 差量提交与有界命令成本](ADMIN-US-218-delta-commits-bounded-cost.md)、[ADMIN-US-217 协作服务生产部署与运维闭环](ADMIN-US-217-production-deployment-operations.md)、[ADMIN-US-220 协作服务只部署 Supabase 即可运行](ADMIN-US-220-supabase-only-deployment.md)
- 平台能力：[US-306 工作树与提交操作](../../../../requirements/stories/collaboration/US-306-working-tree-commits.md)
- 平台能力：[US-319 导入远端提交：保留提交身份并快进分支头](../../../../requirements/stories/collaboration/US-319-remote-commit-import.md)
- 相关平台能力：[US-314 可写检出位与从提交建分支：对齐 GitHub Desktop 3.6 的 worktree](../../../../requirements/stories/collaboration/US-314-writable-worktrees.md)（只用 `createBranchFromCommit()`）、[US-308 分支隔离与跨 realm 冲突检测](../../../../requirements/stories/collaboration/US-308-branch-isolation-conflict.md)（`removeBranch()`）、[US-312 不切换分支就对比两条分支、预览一次合并（含覆盖标注）](../../../../requirements/stories/collaboration/US-312-branch-compare-merge-preview.md)（不使用，原因见范围边界）
