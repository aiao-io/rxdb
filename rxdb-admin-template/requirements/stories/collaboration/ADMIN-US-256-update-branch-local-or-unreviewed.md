---
id: ADMIN-US-256
title: 更新分支：把主干新版本并进仅在此设备或未送审的分支
status: In Progress
priority: High
epic: ADMIN-EPIC-008
created: 2026-11-29
updated: 2026-12-03
tags: [admin, branch, merge, conflict, collaboration]
dependsOn: [ADMIN-US-226, ADMIN-US-230, ADMIN-US-232, ADMIN-US-235, ADMIN-US-255, ADMIN-US-242]
capabilities: [rxdb:US-306, rxdb:US-319, rxdb:US-314, rxdb:US-308]
---

# 用户故事：更新分支：把主干新版本并进仅在此设备或未送审的分支

## 作为/我想要/以便

**作为** 正在分支上修改的编辑者
**我想要** 拉取后带不进来的主干新版本，点一下就并进我的分支，撞在同一字段上的逐项选
**以便** 看到的始终是最新主干加我的修改，冲突在我手里尽早解决，不拖到审核时

## 背景

- 交付阶段：阶段 4，顺序与出口见[计划](../../plans/sync-workbench-redesign-tasks.md#分阶段交付)；归属 [ADMIN-EPIC-008](../../epics/ADMIN-EPIC-008.md)。与 [ADMIN-US-255](ADMIN-US-255-readable-diff-conflict-resolution.md) 同批交付；[ADMIN-US-257](ADMIN-US-257-succeed-reviewed-branch-with-trace.md)、[ADMIN-US-261](ADMIN-US-261-direct-push-to-main.md) 以本故事为前置。
- 现状：分支没有办法跟上主干。服务端的分支起点登记后不变（协作包 `rxdb-admin-template/packages/collaboration/src/`，本节路径同此前缀；`server/tasks.ts` 的 `task` 命令写 `base: state.head`，`server/state-changes.ts` 的 `taskChanges()` 只放行头的变化）；客户端没有任何把主干新版本并进分支的动作，主干前进只在生成合并预览时以冲突的形式暴露（`client/pr-view.ts` 的 `previewControls()`）。[ADMIN-US-230](ADMIN-US-230-explicit-pull-visible.md) 交付后，拉取在以下情况只给常驻提示：分支已推送（含审核中），有已存成、未上传的版本，与主干新版本有同字段冲突，或自动带入的重放被本机拒绝；提示只说明合并时这些主干版本会在合并预览里一并并入，没有让分支现在就跟上的出路。
- 做法是「接替」，不在原分支上原地合并（[D-14～D-24](../../decisions.md#d-14单一数据通道) 中的 D-20；[共享契约的下一版规则](../../collaboration-contract.md#下一版规则)中 C09 的接替）。以最新主干为起点建一条新分支，把原分支的净变更重放上去，同字段冲突由所有者逐项选择。仅在此设备的分支全程在本机完成；已推送的分支由服务端登记接替关系：新分支继承名称与所有者，原分支变为「已被接替」、只读留档。版本的形状因此不变：分支上的版本仍只有一个父版本，主干上的合并版本仍必带合并预览（迁移 `202611180002_exchange_commits.sql` 的 `commits_exchange_shape`）；分支登记表仍只追加。
- 判定同源：冲突用两端共用的 `records.ts` 的 `mergeRecords()` 判定，重放的内容是「合并结果相对最新主干的差」，与服务端生成合并预览时存下的内容是同一个算法（`server/governance.ts` 的 `makeCandidate()`）。不用平台 `versionManager.previewMerge()` 与 `mergeBranch()`：它们是单向覆盖，不做三方合并。
- 与相邻故事的分工：常驻提示与落后数来自 ADMIN-US-230，冲突处理面板来自 ADMIN-US-255，本故事交付提示上的「更新分支」及其全部后续。有进行中变更请求的分支归 ADMIN-US-257（阶段 5）；在它交付之前，这类分支的入口停用并写明原因，冲突仍在变更请求里处理。规则依据另见 C07（更新分支是显式的进，更新已推送的分支是明示包含推送的出；在跨标签页的锁下进行）、C03 修订的第 ④ 项、C08 的功能权限表（更新分支需要 edit，且是该分支的所有者）。
- 承接的旧验收：ADMIN-US-211 AC#3（冲突裁决可前移到更新分支，合并预览阶段的裁决保留）。旧故事保持 Done 留档，本故事交付时在对应旧 AC 旁注明接替关系。[ADMIN-US-211](ADMIN-US-211-three-way-conflict-preview.md) AC#3 本身不作废：没有更新分支就送审的分支，冲突照旧在合并预览里由所有者或有合并权的成员处理。

## 范围边界

### In Scope

- 常驻提示与分支芯片下拉上的「更新分支」；在线时先取回云端主干的新版本再并入，离线时只并入本机已有的主干版本
- 主干位置（直接推送空间里有合并权的成员，看不到分支）上的同一入口用用户的话：入口叫「处理冲突」，只在这个位置上次推送因冲突（或双方改动合计超限）被拒后出现；常驻提示、确认框与结果提示说「你的修改」与「主干上的新版本」，不出现分支名与「更新前的历史」。浏览器层的断言随 [ADMIN-US-261](ADMIN-US-261-direct-push-to-main.md) AC#3
- 没有冲突时确认后直接完成；有同字段冲突时打开冲突处理面板，取消后零变化
- 仅在此设备的分支：本机完成，离线可用，名称与状态不变，不产生任何云端记录
- 已推送、没有进行中变更请求的分支：确认框写明会一并推送、推送到哪条分支、谁能看到、其中几项是未推送、只存在于此设备的修改；完成后云端登记接替，新分支继承名称与所有者，原分支只读留档。更新后与主干相同（分支的修改主干上都已有）时照常登记接替，确认框写明更新后这条分支没有修改
- 「更新前的历史」：原分支各版本的说明、作者与时间只读可查
- 同一条分支在我的另一台设备上：没有未推送修改时拉取即跟到更新后的分支；有未推送修改时进「需要处理」，出路为搬到更新后的分支、另存为新分支
- 结果不确定与重试：不产生重复的分支或版本，本机修改不丢
- 更新做不成时零变化并写明原因：未保存输入、本机拒绝写入、分支有分叉或待确认的条目、离线（已推送的分支）、分支有进行中的变更请求、没有编辑权
- [ADMIN-US-235](ADMIN-US-235-after-merge-local-landing.md) 里搬不动的未推送修改：条目增加「逐项选择后搬到新分支」
- 服务端：接替登记命令（登记与上传一次完成、幂等）、分支登记表的两个新列（接替自、原起点）、读取投影、对已被接替分支的拒绝；仅在此设备时更新过的分支首次推送时声明原起点（只存不算）
- 分支状态「已被接替」接入状态推导；被接替后的 ↓N 口径

### Out of Scope

- 有进行中变更请求的分支：[ADMIN-US-257](ADMIN-US-257-succeed-reviewed-branch-with-trace.md)
- 「覆盖了主干的更新」标注与更新前后的净变更比对：ADMIN-US-257。本故事只把原起点与接替关系存下来，供它计算
- 冲突处理面板与差异表本身：[ADMIN-US-255](ADMIN-US-255-readable-diff-conflict-resolution.md)
- 拉取、三种落地方式、常驻提示与落后数：[ADMIN-US-230](ADMIN-US-230-explicit-pull-visible.md)。没有冲突的仅在此设备分支仍由拉取自动带入，不需要点更新分支
- 分支页「已归档」分区里列出已被接替的分支（[ADMIN-US-253](ADMIN-US-253-branch-management.md)）；分支版本列表顶部的入口（[ADMIN-US-258](ADMIN-US-258-version-history-compare-restore.md)）
- 接替时把审核资格名单并入新分支：名单由 [ADMIN-US-254](ADMIN-US-254-team-branches-transfer.md) 引入，并入由 ADMIN-US-257 完成
- 额外工作树里的更新分支与条目出路：停用，随 [ADMIN-US-260](ADMIN-US-260-worktree-parallel-editing-management.md) 交付接入（它的动作表，C11）；停用的位置与文案见技术笔记「工作树内的行为」
- 直接推送空间里主干位置上的推送或合并到主干被冲突拦下时的结果提示与「拉取并处理冲突」的引导、被拒时写下「上次以冲突被拒」的标记（ADMIN-US-261）。之后的处理走本故事：没有上传过的修改走「仅在此设备」的同一条路，已上传、尚未进入主干的走「已推送」那条路，写法见技术笔记「主干位置上的写法」
- 逐个重放原来的各个版本（变基）、手动压缩版本、只更新部分记录、把同事的分支并进来：不提供。更新后的分支上是一个包含全部净变更的版本；超过单个版本上限时按 C02 的分批拆成几个版本
- 自动更新分支：不做（D-15）

### 前置的平台能力

- 已有并直接使用：`workingTree.status()`、`diff()`、`commit()`、`exportCommits()`（[US-306](../../../../requirements/stories/collaboration/US-306-working-tree-commits.md)、[US-319](../../../../requirements/stories/collaboration/US-319-remote-commit-import.md)）；`importCommits()`（US-319）；`createBranchFromCommit()`（[US-314](../../../../requirements/stories/collaboration/US-314-writable-worktrees.md)）；history 插件的 `switchBranch()`、`removeBranch()`、`resetSessionState()`（[US-308](../../../../requirements/stories/collaboration/US-308-branch-isolation-conflict.md)）。
- 不使用：`versionManager.previewMerge()`、`mergeBranch()`（[US-312](../../../../requirements/stories/collaboration/US-312-branch-compare-merge-preview.md)）。它们的合并是单向覆盖。
- 缺口「导入提交到非激活分支或分支级写保护」（计划的平台缺口表）：读主干内容与建新分支都要临时把主检出位切到主干镜像。平台交付前沿用 [ADMIN-US-250](ADMIN-US-250-local-consistency-multi-tab-undo-boundary.md) 的跨标签页锁与遮罩。
- 需在 [ADMIN-US-226](ADMIN-US-226-tech-validation-platform-gap-stories.md) 验证：本机重放的结果与服务端合并预览逐字一致（含带选择的同字段冲突，V5）；万级数据下「切到主干镜像、重放、切回」的延迟（V2，与拉取的切换步骤同一项数据）。V5 不通过时本故事标 Blocked、整体改期，不做部分降级：更新分支的每一条路径都依赖同一个重放（计划「风险」一节）。

## 验收标准

| #   | 前置条件                                                                                                                                                                                                                               | 操作                                                                                                                                                                                      | 预期结果                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | 状态 |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| 1   | 我是编辑者；分支「调价」已推送 2 个版本、没有变更请求，此设备另有 1 项未推送修改；主干有 3 个新版本与它不冲突，我已拉取，常驻提示与分支芯片都写明落后 3；同一空间开着第二个标签页                                                      | 点常驻提示上的「更新分支」；先取消一次，再确认；期间观察第二个标签页。另用一份数据再做一次：主干的新版本已含这条分支的全部修改，取值相同                                                  | 确认框写明：会把主干的 3 个版本并进分支并一并推送；推送到「调价」；本空间有查看权的成员都能看到；其中 1 项是未推送、只存在于此设备的修改；原来的 2 个版本收进「更新前的历史」，更新后的分支从 1 个版本开始。取消后零变化。确认后不刷新：列表是最新主干加我的全部修改；芯片为「分支：调价 · 已推送」，不再显示落后，↑N 为 0，常驻提示消失；出现更新分支的结果提示，写明并入了主干的 3 个版本、已推送到「调价」，并给出「更新前的历史」入口；顶栏轮次号不变，同步中心的最近活动没有新增。进行中第二个标签页的保存与命令被挡住并写明正在更新分支，结束后不刷新即显示同样的数据与芯片。主干没有变化，另一账号的 ↓N 不变。另一份数据：确认框写明更新后这条分支没有修改；确认后照常接替，芯片为「分支：调价 · 已推送」，↑N 为 0，云端的接替分支以最新主干为起点、没有版本 | ⚠️   |
| 2   | 分别处于：分支仅在此设备、设备离线；分支已推送且没有变更请求、在线。两种情况下分支都有 4 项修改，主干新版本与其中 2 项在同一字段上取值不同，另有 1 条记录我与同事改了不同的字段                                                        | 点「更新分支」；在冲突处理里 1 处选「用我的」、1 处选「用主干的」；先取消一次，再重新进入并确认。已推送的那种另做一次：选好之后、确认之前，主干又多一个版本，并在另一个标签页拉取，再确认 | 冲突处理恰好列出这 2 处。取消后列表、↑N、芯片与常驻提示都不变。确认后列表是最新主干加我的修改：选「用我的」的那处是我的值，选「用主干的」的那处是主干的值，改了不同字段的那条两人的修改都在；不再显示落后；撤销不能回到更新之前。仅在此设备：全程不发云端请求，分支名与状态不变，↑N 等于仍与主干不同的记录数。已推送：云端这条分支以最新主干为起点、只有 1 个版本，↑N 为 0；随后送审并生成合并预览，没有冲突，改动恰好是我的修改。本机主干在确认前又前进的那次：确认不直接完成，重新计算后回到冲突处理，取值没变的两处保留选择并标「待重新确认」，逐项确认后完成，分支的起点是新的那个主干版本，云端只有一条接替分支                                                                                                                                                | ⬜   |
| 3   | 已推送的分支「调价」完成了一次更新，更新前有 2 个版本                                                                                                                                                                                  | 从更新结果提示或分支芯片下拉打开「更新前的历史」；另一名成员经读取接口读这条分支与原分支；我绕过界面向原分支上传一个版本，并为原分支新建变更请求                                          | 「更新前的历史」只读列出原来 2 个版本的说明、作者与时间，可展开看各自的改动，没有任何编辑入口。另一名成员经读取接口读到：分支名称不变，版本从更新后的那一个开始，它的说明写明并入了主干的几个版本，作者是我；原分支的全部版本仍读得到，状态为已被接替。两次直接调用都被服务端拒绝并写明分支已被接替，原分支不变                                                                                                                                                                                                                                                                                                                                                                                                                                                     | ⚠️   |
| 4   | 同一账号的两台设备都打开过分支「调价」；设备一完成了更新。设备二分别处于：没有未推送修改；有 2 项未推送修改，其中 1 项与更新后的分支在同一字段上取值不同                                                                               | 设备二不刷新先观察，再点拉取；有修改时在「需要处理」里先后走两条出路（各用一份独立的数据）                                                                                                | 拉取前：↓N 增加，芯片状态为「已被接替」并写明此分支已在另一台设备更新，列表数据不变；有修改时推送已停用并读出原因，「需要处理」已有一条，写明分支名与 2 项修改，动作为「把修改搬到更新后的分支」与「另存为新分支」。没有修改：拉取后跟到更新后的分支，名称不变，列表是最新数据，不产生条目。有修改：拉取后修改原样保留，条目仍是一条，重复拉取不重复计数。选搬过去：取值不同的那 1 项进入冲突处理，完成后 2 项修改在更新后的分支上、未推送，条目消失。选另存：修改进入一条新分支，更新后的分支不受影响，条目消失                                                                                                                                                                                                                                                    | ⬜   |
| 5   | 更新已推送的分支，确认之后分别注入：请求发出时网络中断、服务端没有收到；请求已被服务端接受但回应丢失                                                                                                                                   | 查看结果；关闭标签页后重开；前者恢复联网后先观察，再点「重试」；后者点「确认结果」                                                                                                        | 两种情况都不显示成功，停在更新前的分支上，本机修改一项不少。「需要处理」出现一条更新结果未确认的条目，重开后仍在，另一个标签页同样显示；该分支的推送与再次更新停用并指向这一条，保存与其他分支的操作不受影响。前者恢复联网后条目自动查询一次结果，写明服务端没有收到，不自动重发。重试或确认后完成更新，结果与 AC#1 相同。云端这个名称下始终只有一条未被接替的分支，更新后的版本只有 1 个，原分支只被接替一次                                                                                                                                                                                                                                                                                                                                                       | ⚠️   |
| 6   | 分别处于：表单有未保存输入；重放时本机拒绝写入（我新建的分类与主干新增的分类名称相同，用例可注入）；分支有分叉或结果不确定的条目；分支已推送而设备离线；分支有进行中的变更请求（审核中，或升级前留下的未送审）；我在此期间失去了编辑权 | 点或聚焦「更新分支」；有进行中的变更请求时，再绕过界面以有效会话直接调用接替登记                                                                                                          | 未保存输入：被拦下并把焦点移到该表单。本机拒绝写入：停在原分支，列表、↑N、芯片与常驻提示都不变，提示用记录标题与字段标签写明哪一项与主干的哪条记录撞了、改掉其中一方后再更新，并能跳到那条记录。分叉或结果不确定、离线、有进行中的变更请求：入口保留、可聚焦，读屏读出原因与出路（先处置那一条；联网后再试；在变更请求里处理冲突，或先撤回），点击不发请求、不产生条目。直接调用接替登记被服务端拒绝，变更请求仍指向原分支，云端没有新分支。失去编辑权：入口不出现，未推送修改保留                                                                                                                                                                                                                                                                                  | ⚠️   |
| 7   | 我的变更请求已被合并；此设备在该分支上还有 2 项未推送修改，其中 1 项与主干新版本在同一字段上取值不同，「需要处理」里已有那条搬不动的条目                                                                                               | 在条目上点「逐项选择后搬到新分支」；先取消一次，再进入，选「用我的」并确认                                                                                                                | 冲突处理列出这 1 处。取消后零变化，条目与原有的导出、放弃两条出路都在。确认后 2 项修改出现在一条以最新主干为起点、仅在此设备的新分支上，列表是最新主干加这 2 项修改，条目消失。已合并的分支与它的变更请求不变，云端没有登记任何接替                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | ⬜   |
| 8   | 只读成员、只有审核权的审核者、不是所有者的编辑者、管理员各一名；我名下有一条已推送的分支、一条已被接替的原分支、一条已合并的分支                                                                                                       | 前两人查找「更新分支」入口；四人各自绕过界面，以有效会话对我的已推送分支直接调用接替登记；我自己对已被接替的原分支、已合并的分支调用同一登记，再用一个不在主干历史上的版本作新起点调用    | 没有编辑权的两人界面上没有「更新分支」入口。全部调用被服务端拒绝：不是所有者的一律被拒，管理员也不例外。云端没有新分支、没有新版本；我的分支名称、状态与所有者不变；审计里没有接替记录                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | ⚠️   |
| 9   | 三端（Angular / React / Vue），两个账号                                                                                                                                                                                                | 运行同一份更新分支用例：没有冲突、含真实冲突、另一台设备、结果不确定；界面语言中文与英文各一遍，其中一遍只用键盘                                                                          | 三端的入口、确认框、冲突处理、结果提示、testid 与最终数据一致；只用键盘可以走完，停用的入口读屏读出原因；没有未翻译的文字；任一端缺入口即失败                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | ⬜   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据（进行中：步骤一服务端已交付——接替登记命令、迁移与投影、对已被接替分支的拒绝、首次登记声明原起点；步骤二、三与三端用例未开始。交付时按 AC 编号补测试文件与复验命令，三端各有同层证据。AC#3、AC#6、AC#8 的服务端拒绝与 AC#5 的幂等、只接替一次，还要在真栈（Supabase 加命令入口）上断言（`e2e/shell/branch-update.spec.ts`，未建）；接替与推送、送审的并发裁决已在真实 PostgreSQL 的集成层断言；单测或浏览器层通过不算）：

- 复验入口：单测在 `rxdb-admin-template/packages/collaboration` 下 `../../../node_modules/.bin/vitest run src/server/branch-succession.spec.ts src/server/input.spec.ts src/server/pg-workspace.spec.ts src/server/space-features.contract.spec.ts src/approval.spec.ts src/reader.spec.ts src/glossary.spec.ts`；集成层（一次性 PostgreSQL 容器，需 Docker）`../../../node_modules/.bin/vitest run --config vitest.integration.config.mts src/server/repository.integration.spec.ts src/server/service-role.integration.spec.ts src/server/read-projections.integration.spec.ts src/server/leave.integration.spec.ts`；两个入口由专用角色执行全部命令（含接替登记）：`src/server/contract.integration.spec.ts` 的「专用角色能执行全部 24 种命令，每条改变状态的命令都经私有频道广播」。
- AC#1 ⚠️：只有服务端部分（云端的接替分支以新起点为起点、版本链为空时没有版本）：`src/server/branch-succession.spec.ts` 的「版本链为空时接替分支的头等于新起点，名称与所有者继承，原起点取被接替分支的原起点或起点；原分支的登记行不变（AC#1）」与「版本链走 acceptChain 全部校验：父不接新起点、作者不是调用者、前像不符都拒绝，云端没有新分支与新版本；合格的版本链成为接替分支的版本」。确认框、重放、芯片与结果提示属步骤二。
- AC#3 ⚠️：只有服务端部分：`src/server/branch-succession.spec.ts` 的「已被接替的分支：upload、submit、pr、pr_state 重开与一键合并都以 state 拒绝并带接替分支标识，原分支的版本仍读得到；fork 照常，不继承接替关系（AC#3）」；被接替与推送同时到达时推送读到刚提交的接替：`src/server/repository.integration.spec.ts` 的「接替登记与推送同时到达：先提交的一方生效，后到的推送以 state 或接替以 diverged 被拒，原分支在接替之后不会多出版本」；读取接口带出接替关系：`src/reader.spec.ts` 的「分支行带出接替三列（ADMIN-US-256）：接替自、原起点与只读投影现算的被谁接替，团队页与全部分支的列表里都有」、`src/server/read-projections.integration.spec.ts` 的「admin_tasks 的接替列：成员与只读成员可见，被移出成员与其他工作台不可见」。「更新前的历史」与芯片状态属步骤三。
- AC#5 ⚠️：只有服务端部分：`src/server/branch-succession.spec.ts` 的「同一幂等键返回原回执；换幂等键重发同一新分支标识得到 exists，原分支只被接替一次；失去编辑权之后同一幂等键也被拒（AC#5）」；只接替一次在真实 PostgreSQL 上：`src/server/repository.integration.spec.ts` 的「两次接替同一分支：只放行一次，后到的一次以 state 被拒；锁外写进的接替撞上唯一部分索引，命令重试后同样以 state 被拒」。结果不确定的条目、重试与确认属步骤三。
- AC#6 ⚠️：只有服务端部分（绕过界面直接调用接替登记被拒）：`src/server/branch-succession.spec.ts` 的「名下有审核中或未送审的变更请求以 state 拒绝，变更请求仍指向原分支；撤回之后可以接替（AC#6）」；与送审同时到达：`src/server/repository.integration.spec.ts` 的「接替登记与送审同时到达：只成一方，送审成功时接替以 state 被拒，变更请求仍指向原分支」。入口停用与读屏原因属步骤二。
- AC#8 ⚠️：只有服务端部分：`src/server/branch-succession.spec.ts` 的「只读成员、审核者、不是所有者的编辑者与管理员调用接替登记一律 forbidden，分支、版本与审计不变（AC#8）」「已被接替、已合并的分支再接替以 state 拒绝，已被接替的详情带接替分支（AC#8、AC#3）」「新起点不在主干第一父链上或早于原起点以 ancestry 拒绝（AC#8）」；权限矩阵 `src/server/space-features.contract.spec.ts` 的「「更新分支」一行（ADMIN-US-256，C08：需要 edit 且是分支所有者）：32 种权限组合里接替登记判为可用当且仅当服务端放行；没有编辑权的以 forbidden 拒绝」。入口不出现与 `e2e/shell/role-bypass.spec.ts` 的绕过界面探针随功能权限表的「更新分支」一行补（见下条）。
- 步骤一另交付（不对应单条 AC）：更新分支计入来源链深度上限，第 101 次更新以 `limit` 拒绝（见技术笔记的默认做法）：`src/server/branch-succession.spec.ts` 的「来源链深度上限对更新分支同样生效（默认做法，待产品确认）：更新 100 次的分支照常一键合并；第 101 次更新以 limit 拒绝、写明不能再更新，没有新分支、新版本与审计；来源链在取锁之前一次读完」。
- 步骤一另交付（不对应单条 AC）：已被接替的分支不算成员名下进行中的分支（ADMIN-US-241 移除成员的确认框、ADMIN-US-272 退出与遗留通知的两个数）：`src/server/branch-succession.spec.ts` 的「退出时名下进行中的分支不计已被接替的分支（ADMIN-US-272 的口径）：更新过两次、没有合并只算接替到最后的一条；一键合并接替分支之后一条也不算，不写遗留通知」，`src/reader.spec.ts` 的「已被接替的分支不计入进行中（ADMIN-US-256，同已合并是终态）：更新过两次只算接替到最后的一条，已被接替的不再按标识核对是否合并」，真实 PostgreSQL 上 `src/server/leave.integration.spec.ts` 的「名下的分支更新过两次（ADMIN-US-256 接替登记）：已被接替的两条不计入，只算接替到最后的一条，遗留通知同样写 1 条分支」。
- 步骤一未做：功能权限表 `space-features.ts` 的「更新分支」一行（键 `update-branch`，入口 `branch-update`）没有登记——表里每一行的入口标识必须已在源码里出现，隐藏的每条命令必须在 `e2e/shell/role-bypass.spec.ts` 有探针，两者都随步骤二的入口一起补；在此之前契约矩阵用上面那条用例里的同形行断言。待拉取读取函数返回接替分支（ADMIN-US-230 的读取函数尚未建）随步骤三。

## 交付阶段

1. 步骤一，服务端：接替登记命令、迁移与投影、对已被接替分支的拒绝、首次登记声明原起点、待拉取读取函数返回接替分支。不改客户端，现有用例照常通过。对应 AC#8，以及 AC#3、AC#5 的服务端部分。
2. 步骤二，本机重放与两条主路径：入口与停用原因、确认框、锁与输入核对、冲突处理、仅在此设备与已推送两种分支的更新、失败回退。对应 AC#1、AC#2、AC#6。ADMIN-US-261 依赖这一步的「仅在此设备」路径。
3. 步骤三，延伸路径：「更新前的历史」、另一台设备、结果不确定、ADMIN-US-235 条目的新出路、超限分批。对应 AC#3、AC#4、AC#5、AC#7。

三步可以分开合入；AC#9 在每一步对已交付的 AC 都要成立，全部 AC 通过后故事才标 Done。

## 技术笔记

未带前缀的路径相对协作包源码 `rxdb-admin-template/packages/collaboration/src/`；以 `packages/`、`apps/`、`rxdb-admin-template/` 开头的是仓库根路径。服务端代码里分支仍叫 task，界面只出现「分支」。

- **净变更与重放**（扩展 ADMIN-US-230 的 `client/pull-landing.ts`，自动带入已用同一套推导，本故事加上冲突选择）：
  1. 三方内容只取「分支改过的记录」并上「主干在分支起点之后改过的记录」。分支一侧来自工作树条目（`workingTree.diff()`）与起点之后本机版本的变更（`exportCommits({ afterCommitId })`）；主干一侧来自主干镜像上起点之后各版本的变更。共同起点 B 是分支起点时这些记录的内容，S 是分支当前内容，T 是本机主干镜像头的内容；推导用两端共用的 `changes.ts`（`applyChanges()`、`revertChanges()`、`diffRecords()`）。
  2. `mergeRecords(B, S, T, 选择, systemFieldOf(清单))`。冲突清单为空或每处都有选择之后，`diffRecords(T, 合并结果)` 就是要重放的内容。
  3. 在主干镜像头用 `createBranchFromCommit()` 建新分支、切过去，用阶段 1 给 `client/team-database.ts` 的 `TeamDatabase` 补的按变更写入口（ADMIN-US-229、ADMIN-US-230 共用）重放（新增、按字段修改、删除；被引用的实体在前）。任一步失败：删除新分支（`versionManager.removeBranch()`）、切回原分支。原分支在成功之前不动，这就是「取消与失败零变化」的来源。
  4. 成功后 `versionManager.resetSessionState()` 清撤销栈（D-16），重算计数。AC#2 的「撤销不能回到更新之前」与 ADMIN-US-250 撤销边界那条 AC 同一前提，按 ADMIN-US-226 的 V7 结论读：通过时清栈即代替撤销开关，这一项照常交付；不通过时三端 `EntityList` 没有撤销开关，这一项随 250 标有保留，直到平台交付缺口「EntityList 外部只读入参、撤销开关与行装饰位」，其余照常交付。
- **锁与输入核对**（ADMIN-US-250 的 `client/space-lock.ts`，两次独占段，遮罩原因写「正在更新分支」）。第一段计算三方内容：要切到主干镜像读 T；在线时先按 ADMIN-US-230 的拉取步骤把主干镜像带到云端头，结果提示一并列出取回的版本；离线时只用镜像已有的版本并在提示里写明。更新分支不改轮次（ADMIN-US-227 的命令状态机只给推送与拉取计轮）：第一段里的取回主干是更新分支的一部分，不单独计一轮拉取；不出 `sync-result`，不进 ADMIN-US-231 的最近活动；结果只用本故事的 `branch-update-result`，用例等它，不等 `data-sync-round`。面板打开期间不持锁。第二段从确认开始：先核对分支的本机头、工作树修订号与主干镜像头和计算时相同，有变化就结束这一段、重算并回到面板，走 ADMIN-US-255 的重新确认；相同则重放、存成版本，已推送的分支接着发接替登记，收到回执后切到新分支再结束；结果不确定时切回原分支结束这一段，之后确认成功时的改指与切换是一次普通的切换分支。超限时第一批之后的续传走推送段，不挡保存。共用主工作树的其他标签页按 250 的跟随规则处理，这是 C07 显式边界允许的「另一个标签页显式切换分支」；工作树标签页不受遮罩。
- **仅在此设备的分支**。不调用服务端。本机记录（`client/task-ledger.ts`）把分支名、名称来源与未登记状态转给新分支，起点改为新起点，并记下「原起点」：第一次更新之前的起点，之后的更新不改它。有已存成、从未被云端接受的版本时，它们的变更算进净变更，重放后成为新分支上的修改，原来的待上传记录作废。该分支有结果不确定的登记或上传时不允许更新（它可能已在云端登记），先按 ADMIN-US-232 确认。重放结果为空（分支的修改主干上都已有相同取值）时同样完成，之后按 ADMIN-US-249「修改清零」的同一判定处理：系统起名的回到「主干」位置，用户起名的保留、不带未推送数；确认框写明更新后这条分支没有修改。直接推送空间里停在主干位置的修改（ADMIN-US-261）：没有上传过的是同一种未登记的工作分支，走这条路；已上传、尚未进入主干（`trunk-pending`）的是一条已登记的普通分支（分批推送时以推送说明登记，不是隐式的；隐式分支由直接推送的复合命令一次建出，在同一个事务里就已合并，不会停在这个状态），走下一条「已推送的分支」。接替登记确认成功后，261 的本机记录随之改指接替分支：分支标识、已上传到的版本与已上传项数随之改指，进入主干的幂等键重新生成，旧键绑定的是原分支，不再重试。两种情形在界面上的写法见「主干位置上的写法」。
- **已推送的分支**。重放后 `commit()` 成一个版本，作者是我，说明自动生成（并入了主干的几个版本，按起点到新起点的第一父链计），再发接替登记命令。收到回执后本机记录改指新分支（分支标识、起点、云端头），当前位置切过去；原本机分支留在库里不再引用（平台不改写历史）。此设备未推送的修改已含在这个版本里，所以确认框要写明其中几项是未推送、只存在于此设备的修改。重放结果为空（分支的修改主干上都已有相同取值，或冲突全部选了「用主干的」）时不存版本（C02 修订第 ③ 项：不产生空版本），接替登记照常发出，版本链为空，接替分支的头等于新起点，名称与所有者照常继承；确认框写明更新后这条分支没有修改。服务端明确拒绝时删除本机新分支、留在原分支，分支、↑N 与常驻提示都不变，结果提示写明原因与下一步：`diverged`（另一台设备此间推送过）登记分叉条目（C03 的修订）；`limit`（配额超限）写明超限项、用量与配额，「需要处理」里有一条（C10，ADMIN-US-248）；其余拒绝（此间新建了变更请求、分支被移交或删除等）写明原因，入口按新状态重新判定。
- **超过单个版本上限**。单个版本上限是协作包的两条限制，不是平台限制：`records.ts` 的 `maxChanges`（10000 项）与 `commit.ts` 的 `requestBodyLimit`（单个请求体 4 MiB）（C02 修订第 ④ 项）。净变更超过它时，确认框写明会分 k 批：按 ADMIN-US-229 的分批拆成 k 个版本，第一批随接替登记发出，其余按普通推送续传，未到达云端的仍计入 ↑N，可从失败的那一批重试（与 ADMIN-US-232 给 `fork` 定的「首批随命令、其余续传」相同）。接替关系在第一批被接受时成立，此后的批次是接替分支上的普通推送。
- **服务端：接替登记**（`model.ts` 的 `Command`、`server/input.ts`、`server/tasks.ts`）。新命令带：新分支标识、被接替分支的标识与预期头（另一台设备此间推送过就按 `diverged` 拒绝）、新起点、版本链。裁决：`server/access.ts` 的 `editTask()`（有 edit 且是被接替分支的所有者）；被接替分支没有已合并的变更请求、没有被接替过、没有进行中的变更请求（最后一条由 ADMIN-US-257 放开）；新起点在主干第一父链上，否则 `ancestry`（沿用 ADMIN-US-229 给登记加的预加载，`CommitStore.path()` 的 `reached`）；版本链走 `acceptChain()` 的全部校验（普通版本、单父且第一个接在新起点上、作者是调用者、指纹复算、前像核对）；版本链可以为空（重放结果与最新主干相同）：此时不调用 `acceptChain()`（它要求 1～100 个版本，`demand(commits.length > 0 …)`），也没有要判定的配额，接替分支的头等于新起点。接替登记写入新版本，所以和 `upload`、`fork` 一样在调用 `acceptChain()` 之前调用 ADMIN-US-248 的配额判定函数（248 把它放在各命令里 `acceptChain()` 之前，不在 `acceptChain()` 里）；两条同在阶段 4，后合入的一方接上这一处。同一事务里插入新分支的登记行与引用行并接受版本链；新行的名称与所有者取被接替分支的，接替自写被接替分支，原起点取被接替分支的原起点，没有则取它的起点。ADMIN-US-253 交付后：名称与所有者改取被接替分支状态行里的当前值；接替分支的状态行由 253 在 `admin_private.tasks` 上的插入后触发器统一建立，本故事不另建；已归档、已删除的分支同样拒绝接替，由 253 加进这条裁决。命令结果带新旧分支标识与新旧起点，`server/engine.ts` 的 `execute()` 写下的那条审计因此自足；`client/pr-view.ts` 的 `auditLabels` 补词条。
- **幂等**。同一幂等键返回原回执（`engine.ts` 的 `receipt()`，与 `upload`、`fork` 一样先核对编辑权）；请求指纹与它们一样只取版本标识与内容指纹（`requestFingerprint()`）。换一个幂等键重发同一个新分支标识得到 `exists`，所以重试必须复用幂等键、新分支标识与那个版本。
- **迁移**（一份新迁移）。`admin_private.tasks` 加两列：接替自（可空，外键指向本表，加唯一的部分索引，一条分支至多被接替一次）与原起点（可空，外键指向版本表）。两列都在插入时写定，表仍只追加，专用角色对它仍只有 `SELECT, INSERT`（`202611180001_service_role.sql`）。「已被接替」不存列，由「是否有登记行的接替自指向它」现算。`public.admin_tasks`（`202611170004_supabase_native.sql`）末尾追加这两列与「被谁接替」。全部语句可重复执行；登记进 `rxdb-admin-template/deploy/migrations.json`。[ADMIN-US-217](ADMIN-US-217-production-deployment-operations.md) 的迁移幂等与结构导出比对、[ADMIN-US-220](ADMIN-US-220-supabase-only-deployment.md) AC#4 的权限清单随本故事复验（授权不变，只多两列）。
- **首次登记可声明原起点**。ADMIN-US-229 的登记信息（随 `upload` 命令）增加原起点，不声明时为 null（不声明时 `server/input.ts` 的 `parseCommand()` 补成 null，见下文默认做法）：必须在主干第一父链上且不晚于起点，否则 `ancestry`；存进新列。只有这一处由客户端声明，因为仅在此设备时的更新从未到过云端；已登记分支的接替由服务端自己带过去，命令里没有这个字段。它供 ADMIN-US-257 计算「覆盖了主干的更新」，本故事只存不算。
- **对已被接替分支的拒绝**。`upload`、`pr`、`pr_state` 的重开与再次接替，以及 ADMIN-US-262 的 `submit` 与 `merge_branch`，对已被接替的分支按 `state` 拒绝，`details` 带接替分支的标识（`successorId`）；`fork` 不拒绝（「另存为新分支」走它），另存出来的分支不继承接替自与被谁接替。`server/pg-workspace.ts` 读分支时在取得引用行锁之后另发一条不加锁的查询读被谁接替：READ COMMITTED 下若与加锁的那条语句同读，等在锁上的推送、送审拿到的是语句开始时的快照，看不到刚提交的接替（接替不改原分支的引用行），原分支会在接替之后又被推进；集成层的推送、送审并发用例在这一处改回同一语句时变红。两次接替由原分支引用行锁串行，唯一部分索引兜住锁外的写入（23505，命令整体重试后读到已被接替）。
- **默认做法（待产品确认）：退回修改与必须处理的讨论沿接替关系延续**。接替分支与另存出来的分支一样，按来源链继承被接替分支上仍生效的退回修改与未解决的必须处理讨论（ADMIN-US-262 AC#13、AC#14）：来源链沿 `origin_task_id` 或 `succeeded_from` 走（`approval.ts` 的 `originOf()`、`lineageOf()`，`server/pg-workspace.ts` 的 `lineageSelect`，`server/memory.testing.ts` 的 `taskLineage()`，`reader.ts` 的 `lineage()`）。理由：不继承的话，撤回 → 更新分支 → 在接替分支上合并就绕过了退回修改。界面上「另存前的原分支上还有未解除的退回修改」这类说法对接替分支同样出现，措辞随步骤二调整。
- **默认做法（待产品确认）：更新分支计入来源链的深度上限，到上限时拒绝更新**。来源链沿接替关系走（上一条），每次更新多一层；深度上限是为另存定的 100 层（`approval.ts` 的 `lineageLimit`，RV-01a239c809df74599b501219fa5b274d：合并与一键合并在取锁之前读完来源链，读的行数只与上限有关），超过上限的分支永远无法合并。所以接替分支的来源链会超过上限时（被接替分支已有 100 条来源分支），接替登记以 `limit` 拒绝，说法是「来源链已达 100 层上限，不能再更新：更新后的分支将无法合并」，`details.limit` 写上限。被接替分支的来源链在取锁之前一次读完（`server/scope.ts` 的 `taskLineage()`，同一键合并），判定在 `server/tasks.ts` 的 `succeedGuards()`。理由：不拒绝的话，第 101 次更新得到一条永远无法合并、也回不去的分支，合并被拒时的说法还写着「另存」；拒绝更新时，正好 100 层的原分支仍能送审，在变更请求里处理冲突后合并。已知限制：同一条分支累计更新 100 次之后不能再更新。另一种做法是只按另存层数计上限，接替层数另设更高的读取上限。它要同时改合并与一键合并的判定（`server/governance.ts`、`merge-conditions.ts`），等产品确认后再定。
- **已被接替的分支不算进行中**（C09：已被接替与已合并一样是终态）。成员名下进行中的分支数（ADMIN-US-241 移除成员的确认框、ADMIN-US-272 退出与遗留通知）去掉已被接替的分支：`server/pg-workspace.ts` 的 `ownedWork()` 加一个条件，没有接替自指向它的登记行（走唯一部分索引 `tasks_succeeded_once`）；`server/memory.testing.ts` 同口径；浏览器 `reader.ts` 的 `ownedWork()` 读 `admin_tasks` 的 `succeeded_by`，去掉非空的。否则每更新一次就多算一条，退出时会给管理者写出并不存在的遗留。
- **默认做法（待产品确认）：首次登记不声明原起点时按 null 收下**。登记信息里的原起点可以不带，`parseCommand()` 补成 null，请求指纹对缺省与 null 相同（`server/engine.ts` 的 `requestFingerprint()` 不把空的原起点算进去，升级前写下的回执照常重放）。理由：客户端声明原起点随步骤二交付，在此之前现有的客户端、`e2e/support/elsewhere.ts` 与各浏览器用例的登记字面量不用同批改；声明了就按上文核对。
- **默认做法（待产品确认）：另存出来的分支继承原分支的原起点**。原起点描述的是内容最早从主干哪一处起步，另存不改变这一点；接替自与被谁接替不继承。
- **默认做法（待产品确认）：「已被接替」的英文是 Superseded**（`glossary.ts` 的 `branchStateWords` 与 `messages.ts`）。
- **加锁顺序**（`server/scope.ts`）。治理行共享锁 → 不加锁地一次读完被接替分支的来源链（`taskLineage()`，同一键合并；分支不存在时到此为止，不再取锁）→ 被接替分支名下的变更请求（`lockTaskPrs()`，与 `upload` 相同）→ 主干引用共享锁（核对起点与推导父内容期间主干不能推进）→ 被接替分支的引用 `FOR UPDATE` → 新分支标识判重；之后确认这期间没有新建变更请求，否则 `RetryCommand`。与 `upload`、`pr` 同序，「接替时没有进行中的变更请求」不会被并发的新建打破。`server/plan.ts` 增加一种预加载：新版本改动到的记录在新起点时的内容，与起点是否在第一父链上；`server/content.ts` 用 `derive.ts` 的 `sharedRecordsAt()` 读取（新起点可以早于当前主干头）。
- **写回与广播**。新登记行是新增，被接替分支的行不变，`server/state-changes.ts` 的 `taskChanges()` 不用改（它只放行头的变化）：引擎在事务内只写新行的接替自，不回写原分支对象上的「被谁接替」，后者只在读取时带出；`server/signal.ts` 的 `broadcastOf()` 在有新登记时已标 `tasks` 类，其他设备与成员靠现有的 `applySignals()` 重读。
- **另一台设备**。分支被接替后，这条分支在别的设备上的「云端新版本数」按接替分支的版本计：ADMIN-US-230 的待拉取读取函数在分支有接替者时返回接替分支的标识、头与版本数。拉取时，本机该分支没有未推送内容就从新起点另起本机分支并导入接替分支的版本（ADMIN-US-232「放弃本机修改并跟上」用的那段另起分支逻辑），本机记录改指；有未推送内容就不动，由「本机记录里的分支在云端有接替者」加「本机有未推送内容」派生一条条目：经 ADMIN-US-232 的派生来源接口登记，各标签页各自算出，不落盘；类型登记在 232 扩展后的类型表里，`kind` 为 `succeeded`，`branchId` 为原分支，动作 `move-successor`（把修改搬到更新后的分支）与 `fork`（另存为新分支，沿用 232 的动作）。条目存储与最小形状由 ADMIN-US-227 的内核持有（`client/attention.ts`）。接替分支已经合并时，沿接替关系找到最终那条分支，按 ADMIN-US-235 的已合并规则处理。
- **搬到更新后的分支**。三方是：本机记录里原分支的云端已确认头（`TaskEntry.remoteHead`）时的内容（共同起点）、本机原分支当前内容、接替分支云端头的内容。不取原分支的云端头：原分支在别的设备上又推送过、这台设备没取回时，云端头不在本机历史里；以 `remoteHead` 为起点时，那些版本已随接替进了接替分支，同字段的判为冲突，与 ADMIN-US-235 的搬迁同一口径。同一套 `mergeRecords()`、面板（两侧称呼为「我的」与「更新后的分支」）与重放，结果是接替分支上的未推送修改。「另存为新分支」沿用 `fork` 命令：不是接替，不继承任何东西（C03）。
- **ADMIN-US-235 的新出路**。在 235 的 `merged` 条目上加动作 `move-resolve`（逐项选择后搬到新分支）。三方与 235 的搬迁相同：本机记录里已合并分支的云端已确认头 `remoteHead` 时的内容、本机该分支当前内容、最新主干；只读净变更涉及的记录。区别只是冲突交给面板逐项选择，而不是整批不搬。结果是一条以最新主干为起点、仅在此设备的新分支，不登记接替（原变更请求已经结束）。
- **结果不确定**。接替登记走 ADMIN-US-232 的待确认记录，条目是 232 的 `uncertain`，命令类型为接替登记，带被接替分支的标识，声明为会拦同分支命令的类型（拦推送、再次更新、另存、放弃并跟上与合并）；只存幂等键、新分支标识与版本范围，重试时从本机库重新导出。确认之前本机记录仍指原分支、当前位置停在原分支，建好的本机新分支与那个版本保留。确认成功后才改指并切过去；确认之前在原分支上新保存的修改，按「搬到更新后的分支」的同一条路处理。确认的结果是被拒时按「已推送的分支」一条的拒绝处理。联网恢复后自动「确认结果」一次，不自动重发，重发由用户在条目上点（C01 修订、232）。离线时内核先判在线，直接给出停用原因，不写待确认记录。
- **状态、入口与权限表**。`client/branch-state.ts` 增加「已被接替」，状态取值 `succeeded`（与 ADMIN-US-253 的分支行同一取值）。停用原因在 ADMIN-US-227 的可扩展原因表（`client/sync-reasons.ts`）里登记，不在界面里另写提示：本故事把「更新分支」加进以下已有原因码的适用命令，次序沿用表中的位置：`session-expired`、`offline`（这两条只对已推送的分支；仅在此设备的分支离线时只用本机已有的主干版本）、`grants-unknown`、`schema-mismatch`、`local-copy`、`running`、`pending-request`、`diverged`（232）；`restore-unreconciled` 由 ADMIN-US-268 登记时已含更新分支；新增原因码 `change-request-open`（分支有进行中的变更请求，审核中与带未送审变更请求的已推送共用一条，位置在 `diverged` 之后，出路写在变更请求里处理冲突或先撤回；ADMIN-US-257 交付时删除）；`worktree` 由 ADMIN-US-260 登记。推送对已被接替的分支停用：沿用 `branch-closed`，情形加上已被接替，下一步写「在需要处理里把修改搬到更新后的分支，或另存为新分支」（AC#4）。没有编辑权不是停用原因：入口不出现。空间归档期间授权快照不含 `edit`，按同一规则处理，「更新分支」不出现，由空间布局顶部的归档说明解释（ADMIN-US-242、ADMIN-US-271 的归档判定），不登记 `space-archived`。未保存输入不是停用原因：点击时、进入第一段之前拦下并定位表单（ADMIN-US-250 独占段的第 1 步，现 `client/controller.ts` 的 `assertSaved()`）。[ADMIN-US-242](ADMIN-US-242-role-based-visibility.md) 的 `space-features.ts` 登记「更新分支」：需要 `edit` 且是该分支的所有者，适用空间为全部，无权时不出现（C08 的功能权限表），对应接替登记命令并带负例标题（AC#8）；接替登记同时加进 `server/space-features.contract.spec.ts` 的命令矩阵。
- **主干位置上的写法**（ADMIN-US-261 交付后出现）。直接推送空间里有合并权的成员停在主干位置，芯片写「主干」，界面上没有分支（D-16、C10）；判定与芯片同源：芯片的 `data-branch-state` 为 `trunk` 且 ↑N 大于 0，含已上传、尚未进入主干（`trunk-pending`）的情形（分批登记的分支有名字，界面仍按主干位置呈现）。流程照走上面两条路，只换写法，界面不出现分支名：
  1. 入口叫「处理冲突」，与 C10 直接推送第 3 条「先拉取并处理冲突」同词；常驻提示与芯片下拉同名，`trunk-pending` 条目上的 `update-branch` 动作也用这个名字。入口只在本机记录里这条工作分支记有「上次以冲突被拒」时出现：本故事给本机记录加这个标记，标记带原因字段，取 `conflict` 或 `limit`。ADMIN-US-261 写入：直接推送或 `merge_branch` 以 `conflict` 被拒时记 `conflict`；因双方改过的记录合计超过 10000 条（`mergeRecords()` 末尾的 `assertRecords()`）以 `limit` 被拒时记 `limit`，单次上限与配额的 `limit` 不写标记。推送成功或更新完成时清除。没有这个标记时不给入口，推送时服务端照常把主干新版本一并并入；推送被拒、标记写入后入口随之出现。
  2. 常驻提示的下一步说明换掉 ADMIN-US-230 的那句：「合并时这些主干版本一并并入，同一字段的冲突在合并预览里选择」在这里不成立，直接推送遇到冲突整笔被拒，没有合并预览。按标记的原因选句：原因为 `conflict` 时写「你的修改与主干上的新版本改了同一处，逐项选择后再推送」（不写处数：标记写下之后主干可能又前进，准确的处数在冲突面板里）；原因为 `limit` 时写「主干上的改动太多，先并入主干的新版本再推送」；没有标记时写「主干上有 N 个新版本还没并进你的 n 项修改，推送时一并并入」。n 是 ↑N，N 与芯片的落后数同源。
  3. 确认框写「主干的 N 个新版本将并进你的 n 项修改；完成后这些修改仍未进入主干，再点推送」，两种原因同一句。`trunk-pending` 走「已推送」那条路时补一句「已上传的 m 项与其余修改一起重新上传，本空间成员仍可读」，不写推送到哪条分支，不提「更新前的历史」。冲突面板两侧称呼用 ADMIN-US-255 的默认「我的」与「主干的」。没有要逐项选择的冲突时（原因为 `limit` 时通常如此）确认后直接完成，不打开冲突面板；起点前移后主干一侧的改动不再计入合计，再推送或重试。
  4. 结果提示写「已并入主干的 N 个新版本，n 项修改待推送进入主干」，不给「更新前的历史」入口。
  5. 词条与验收：词条进 `messages.ts`，中文与英文各一份；按位置与标记原因选入口名与词条的单测在 `client/branch-update.spec.ts`。主干位置在 261 交付后才出现，浏览器层的断言放在 ADMIN-US-261 AC#3 的用例里，由 261 补。
- **工作树内的行为**（ADMIN-US-260 交付后，C11）。更新分支只作用于主工作树的当前分支：在额外工作树的标签页里入口停用，原因码 `worktree`，写明先移除此工作树、在主工作树切到这条分支后更新，带「在主工作树打开此页面」。所挂分支在另一台设备被更新时，工作树标签页照常推导出「已被接替」并停用推送；`succeeded` 条目照常显示与计数，`move-successor` 与 `fork` 要导入或切换，停用并写明先移除此工作树；在主工作树里，条目所在分支被某个工作树持有时同样停用，写明先移除哪个工作树。`merged` 条目上的 `move-resolve` 同样处理。主工作树里的更新分支不给工作树标签页加遮罩（C11）。取舍以 260 的动作表为准。
- **「更新前的历史」**。读原分支头到起点（不含）的版本（现有 `reader.history()`，范围取被接替分支的头与起点），只读列表，可沿接替关系一直往前翻。ADMIN-US-258 交付后入口并到分支版本列表顶部。
- **规模**。接替登记的成本与新版本改动的记录数、新起点到主干头的距离有关，与空间总量无关（ADMIN-US-218）。[ADMIN-US-248](ADMIN-US-248-space-scale-quota-retention.md) 的「起点落后的分支必须先更新分支」用的是本故事的入口。
- **三端对称**。入口、确认框、结果提示与「更新前的历史」都是协作包里的原生 DOM，挂在 ADMIN-US-230 的常驻提示（`client/pull-view.ts`）与 ADMIN-US-249 的芯片下拉（`client/branch-chip.ts`）上，命令经 ADMIN-US-227 的内核，三端不各写一份。testid：`branch-update`（带 `data-position`，取 `branch` 或 `trunk`）、`branch-update-confirm`、`branch-update-result`、`branch-prior-history`；芯片 `branch-chip` 的 `data-branch-state` 新增取值 `succeeded`；需要处理条目沿用 ADMIN-US-232 的 `attention-item` 与 `attention-action`，新增 `data-kind` 取值 `succeeded`、`data-action` 取值 `move-successor`、`move-resolve`；停用原因的新取值 `change-request-open`；都登记进 ADMIN-US-227 的契约。文案进 `messages.ts` 的词条目录。

## 实现文件

- `rxdb-admin-template/packages/collaboration/src/client/pull-landing.ts`（ADMIN-US-230 新增）—— 重放加入冲突选择；输入核对；失败回退
- `rxdb-admin-template/packages/collaboration/src/client/branch-update.ts`（新增）—— 更新分支的流程（仅在此设备与已推送两条路径），以及确认框、结果提示与「更新前的历史」的原生 DOM
- `rxdb-admin-template/packages/collaboration/src/client/branch-update.spec.ts`（新增）—— 按位置（分支、主干位置）与标记原因（`conflict`、`limit`）选入口名与词条；主干位置的入口只在记有「上次以冲突被拒」时出现，`limit` 时没有冲突即确认后直接完成，更新完成后清除
- `rxdb-admin-template/packages/collaboration/src/client/team-tasks.ts` —— 建新分支、重放后存成版本、改指与原分支留存；另一台设备上跟到接替分支
- `rxdb-admin-template/packages/collaboration/src/client/task-ledger.ts` —— 本机记录增加原起点、接替登记的待确认信息与改指；主干位置「上次以冲突被拒」的标记，带原因字段 `conflict` 或 `limit`（ADMIN-US-261 在直接推送或 `merge_branch` 以冲突、双方合计超限被拒时写入，推送成功或更新完成时清除）
- `rxdb-admin-template/packages/collaboration/src/client/controller.ts` —— 发起接替登记；`tasks` 类通知后识别被接替的分支
- `rxdb-admin-template/packages/collaboration/src/client/pull-view.ts`（ADMIN-US-230 新增）—— 常驻提示加「更新分支」；主干位置上换成「处理冲突」与对应的下一步说明
- `rxdb-admin-template/packages/collaboration/src/client/branch-chip.ts`（ADMIN-US-249 新增）—— 下拉加「更新分支」与「更新前的历史」，主干位置上为「处理冲突」；「已在另一台设备更新」的呈现
- `rxdb-admin-template/packages/collaboration/src/client/branch-state.ts`（ADMIN-US-249 新增）—— 状态推导加入已被接替
- `rxdb-admin-template/packages/collaboration/src/client/attention.ts`（ADMIN-US-227 新增、ADMIN-US-232 扩展）—— 登记派生的 `succeeded` 条目类型与它的两个动作；接替登记声明为会拦同分支命令的待确认类型；给 ADMIN-US-235 的 `merged` 条目加 `move-resolve`；工作树内停用这些动作（ADMIN-US-260 交付后）
- `rxdb-admin-template/packages/collaboration/src/client/sync-reasons.ts`（ADMIN-US-227 新增）—— 更新分支适用的原因码；新增 `change-request-open`
- `rxdb-admin-template/packages/collaboration/src/client/space-lock.ts`（ADMIN-US-250 新增）—— 独占段的遮罩原因增加「正在更新分支」
- `rxdb-admin-template/packages/collaboration/src/space-features.ts`（ADMIN-US-242 新增）—— 登记「更新分支」所需的权限与适用空间
- `rxdb-admin-template/packages/collaboration/src/server/space-features.contract.spec.ts`（ADMIN-US-242 新增）—— 命令矩阵加入接替登记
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
- `rxdb-admin-template/packages/collaboration/src/messages.ts` —— 确认框、结果提示、停用原因、条目与拒绝原因的词条；主干位置上的入口名、常驻提示、确认框与结果提示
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
- 前置：[ADMIN-US-235 合并之后的本机落地](ADMIN-US-235-after-merge-local-landing.md)（搬不动的 `merged` 条目，AC#7 给它加出路）
- 前置：[ADMIN-US-226 阶段 0 技术验证与平台缺口立项](ADMIN-US-226-tech-validation-platform-gap-stories.md)（V5 重放逐字一致）
- 前置：[ADMIN-US-242 按角色显隐：菜单、路由、顶栏与页面入口同一口径](ADMIN-US-242-role-based-visibility.md)
- 相关：[ADMIN-US-229 顶栏显式推送](ADMIN-US-229-explicit-push.md)（登记信息、按变更写入口、超限分批）、[ADMIN-US-249 工作分支：保存即有分支与顶栏分支芯片](ADMIN-US-249-working-branch-and-branch-chip.md)（芯片与状态推导）、[ADMIN-US-250 本机一致性保护：多标签页、切换与拉取期间不写错分支、撤销边界](ADMIN-US-250-local-consistency-multi-tab-undo-boundary.md)（独占段、推送段与撤销边界）
- 相关：[ADMIN-US-227 同步工作台内核、三端同名绑定与顶栏同步组](ADMIN-US-227-sync-workbench-kernel-bindings-header.md)（停用原因表、需要处理条目的存储、testid 契约）、[ADMIN-US-248 工作台规模、配额与保留](ADMIN-US-248-space-scale-quota-retention.md)（配额判定）
- 在本故事之上：[ADMIN-US-257 接替已送审的分支并留痕](ADMIN-US-257-succeed-reviewed-branch-with-trace.md)、[ADMIN-US-261 直接推送到主干](ADMIN-US-261-direct-push-to-main.md)、[ADMIN-US-253 分支管理：列表、改名、归档、恢复与删除](ADMIN-US-253-branch-management.md)、[ADMIN-US-254 团队分支：看见同事在改什么，并能移交](ADMIN-US-254-team-branches-transfer.md)、[ADMIN-US-258 版本历史、对比与恢复](ADMIN-US-258-version-history-compare-restore.md)、[ADMIN-US-260 工作树：为另一条分支开独立编辑位并集中管理](ADMIN-US-260-worktree-parallel-editing-management.md)
- 承接的旧故事：[ADMIN-US-211 三方冲突检测与合并预览](ADMIN-US-211-three-way-conflict-preview.md)
- 相关旧故事：[ADMIN-US-206 草稿云同步、跨设备续作与离线恢复](ADMIN-US-206-draft-sync-offline-recovery.md)（另存为新分支）、[ADMIN-US-218 差量提交与有界命令成本](ADMIN-US-218-delta-commits-bounded-cost.md)、[ADMIN-US-217 协作服务生产部署与运维闭环](ADMIN-US-217-production-deployment-operations.md)、[ADMIN-US-220 协作服务只部署 Supabase 即可运行](ADMIN-US-220-supabase-only-deployment.md)
- 平台能力：[US-306 工作树与提交操作](../../../../requirements/stories/collaboration/US-306-working-tree-commits.md)
- 平台能力：[US-319 导入远端提交：保留提交身份并快进分支头](../../../../requirements/stories/collaboration/US-319-remote-commit-import.md)
- 平台能力：[US-314 可写检出位与从提交建分支：对齐 GitHub Desktop 3.6 的 worktree](../../../../requirements/stories/collaboration/US-314-writable-worktrees.md)（只用 `createBranchFromCommit()`）
- 平台能力：[US-308 分支隔离与跨 realm 冲突检测](../../../../requirements/stories/collaboration/US-308-branch-isolation-conflict.md)（`switchBranch()`、`removeBranch()`、`resetSessionState()`）
- 相关平台能力：[US-312 不切换分支就对比两条分支、预览一次合并（含覆盖标注）](../../../../requirements/stories/collaboration/US-312-branch-compare-merge-preview.md)（不使用，原因见范围边界）
