---
id: ADMIN-US-235
title: 合并之后的本机落地
status: Backlog
priority: High
epic: ADMIN-EPIC-006
created: 2026-11-29
updated: 2026-11-29
tags: [admin, sync, merge, branch, needs-attention, collaboration]
dependsOn: [ADMIN-US-230, ADMIN-US-232, ADMIN-US-212]
capabilities: [rxdb:US-319]
---

# 用户故事：合并之后的本机落地

## 作为/我想要/以便

**作为** 变更请求的作者，或点下「合并到主干」的合并人
**我想要** 合并发生后，我正在看的数据、我所在的分支和我还没推送的修改都有明确去向
**以便** 不会合并完却看不到刚合并的数据，也不会丢掉送审之后继续改的内容

## 背景

- 交付阶段：阶段 2，顺序与出口见[计划](../../plans/sync-workbench-redesign-tasks.md#分阶段交付)；归属 [ADMIN-EPIC-006](../../epics/ADMIN-EPIC-006.md)。阶段 2 的合并仍由沿用的审核界面发起；[ADMIN-US-261](ADMIN-US-261-direct-push-to-main.md)（直接推送）与 [ADMIN-US-263](ADMIN-US-263-single-screen-review-merge-checklist.md)（审核一屏完成）以本故事为前置，复用同一套落地。
- 承接的旧验收：ADMIN-US-207 AC#5（已合并后继续修改的去向）。旧故事保持 Done 留档，本故事交付时在对应旧 AC 旁注明接替关系。服务端「已合并的分支不再接受新版本、已合并的变更请求不能重开」不变，变的是作者手里那些修改的出路。
- 现状（合并人）：合并成功后本机什么都不落地。`merge` 命令的回执带回新的主干头（协作包 `rxdb-admin-template/packages/collaboration/src/` 下的 `server/governance.ts` 的 `merge()`，本节其余路径同此前缀），客户端只重读团队页（`client/controller.ts` 的 `executeCommand()`）。本机主干镜像（`client/team-tasks.ts` 的 `sharedBranchId`）只在某个任务第一次在本机打开时拉取一次（`createTaskBranch()`）；合并人看到的「共享数据」面板直读服务端，自己的编辑数据仍停在旧主干上。
- 现状（作者）：变更请求被合并后，分支仍列在「我的任务」里、可以继续编辑和保存。再点同步时，修改先在本机存成版本，上传被服务端以「已合并任务请开始新任务」拒绝（`server/tasks.ts` 的 `upload()`）。唯一出路是「另存为新任务…」，新任务沿用旧起点（`fork()` 继承原任务的 `base`），之后还要对着已前进的主干再解一次冲突。作者只收到一条不区分事由的「你订阅的 PR 有新动态」（`client/notifications-view.ts`）。
- 为什么要变：合并版本以合并当时的主干头为第一父（`server/governance.ts` 的 `mergeCommit()`），自己合并之后不快进就看不到自己的结果，所以 D-15 把「自己触发的合并或直接推送成功后本机主干快进到该版本」定为显式边界的唯一例外，并要求逐条列出一并落地的他人版本（契约 C07）。作者一侧则按「拉取之后看得见」「绝不静默覆盖」「每条需要处理都有出路」三条体验原则处理。规则见[决策 D-14～D-24](../../decisions.md#d-14单一数据通道)中的 D-15、D-16、D-20 与[共享契约的下一版规则](../../collaboration-contract.md#下一版规则)中的 C03、C07。

## 范围边界

### In Scope

- 合并人：合并成功后本机主干快进到这次合并，结果提示逐条列出一并落地的他人版本，当前位置按拉取规则跟上
- 作者没有未推送修改：分支标为已合并并提示拉取；拉取后回到主干、看到合并后的数据
- 作者在已合并的分支上还有未推送修改：拉取时搬到一条以最新主干为起点的新分支，并在「需要处理」说明去向
- 搬不动（与主干新版本同字段不一致）时修改原样保留，条目给出导出与放弃两条出路
- 已合并的分支不能再推送：入口停用并说明；绕过界面被服务端拒绝
- 收到合并事件时不打断未保存输入；离线、快进中断、多标签页下结果相同，不重复落地

### Out of Scope

- 审核与合并界面本身、合并条件清单、自动合并（[ADMIN-US-263](ADMIN-US-263-single-screen-review-merge-checklist.md)）
- 直接推送成功后的落地（[ADMIN-US-261](ADMIN-US-261-direct-push-to-main.md)）；它复用本故事的快进与结果提示
- 拉取本身的三种落地方式与 ↓N 的计算（[ADMIN-US-230](ADMIN-US-230-explicit-pull-visible.md)）
- 同字段冲突的逐项选择界面（[ADMIN-US-255](ADMIN-US-255-readable-diff-conflict-resolution.md)）与「更新分支」（[ADMIN-US-256](ADMIN-US-256-update-branch-local-or-unreviewed.md)）；它们交付后，搬不动的条目增加「逐项选择后搬到新分支」
- 合并结果不确定时的确认与重试（[ADMIN-US-232](ADMIN-US-232-needs-attention-divergence-uncertain-session.md)）；本故事只规定确认成功之前不快进
- 已合并分支的归档、删除与本机清理（[ADMIN-US-253](ADMIN-US-253-branch-management.md)）
- 「我的变更请求被合并或退回」作为独立通知类型与顶栏铃铛（[ADMIN-US-265](ADMIN-US-265-review-inbox-notifications-presence-in-shell.md)）
- 变更请求被关闭或退回修改后的本机处理：分支仍可推送，不需要落地动作
- 重开已合并的变更请求、向已合并的分支追加版本：服务端继续拒绝（ADMIN-US-207 AC#5 的服务端部分保留）

### 前置的平台能力

- 已有并直接使用：`workingTree.importCommits()` 把主干版本连同合并带进来的分支版本原样导入并快进，`exportCommits()` 读出某个版本之后的本机版本（[US-319](../../../../requirements/stories/collaboration/US-319-remote-commit-import.md)）；`diff()` 读工作树差异（平台 US-306）；`createBranchFromCommit()` 在主干历史上的某个版本处建分支（平台 US-314 阶段 A）。
- 缺口「导入提交到非激活分支或分支级写保护」：导入只落在激活分支，快进与搬迁都要临时切到主干镜像。平台交付前沿用 ADMIN-US-230、ADMIN-US-250 的跨标签页锁加遮罩，不另做替代。
- 需在 [ADMIN-US-226](ADMIN-US-226-tech-validation-platform-gap-stories.md) 验证：在新起点上重放净变更的结果与服务端一致（与 ADMIN-US-230 的自动带入是同一项验证）。不通过时 AC#3 改为「不自动搬、条目给出导出与放弃」，其余 AC 不受影响。

## 验收标准

| #   | 前置条件                                                                                                                          | 操作                                                                               | 预期结果                                                                                                                                                                                                                                                                                                      | 状态 |
| --- | --------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| 1   | 我有合并权，在线，位置是「主干」且没有修改；主干上还有 2 个他人的版本我没拉取（↓2）；同一空间另开着一个标签页                     | 我对同事的变更请求点「合并到主干」并成功                                           | 不需再点拉取：实体页显示合并后的数据，本机主干停在这次合并上，↓N 为 0，轮次号加一。结果提示写明已合并，并逐条列出一并落地的 2 个版本的说明、作者与时间。合并成功之后别人才进入主干的版本不在其列，计入 ↓N。另一个标签页在遮罩结束后显示同样的数据与计数，只落地一次                                           | ⬜   |
| 2   | 我是变更请求的作者，停在该分支上，没有未推送修改；另一位合并人把它合并了                                                          | 我不刷新观察，然后点拉取                                                           | 拉取前：列表数据不变；分支芯片标为已合并，上下文条写明「已合并，拉取后回到主干」；↓N 加一。拉取后：芯片显示「主干」，列表出现合并后的数据（含合并时选定的冲突结果）；该分支留在分支列表里，状态为已合并、只读                                                                                                 | ⬜   |
| 3   | 我的变更请求被合并时，我在该分支上还有 2 项未推送修改（1 项已保存，1 项在上次未完成上传的版本里），与主干新版本没有同字段的不一致 | 点拉取                                                                             | 2 项修改出现在一条以最新主干为起点的新分支上，新分支名带原分支名，状态为仅在此设备，↑2；列表同时显示合并后的数据与这 2 项修改。需要处理出现一条，写明原分支已合并、2 项修改已搬到哪条分支，可查看、可关闭；这次合并不再另计入未读通知。该分支不是当前分支时不自动切换，条目给出「搬到新分支」，执行后结果相同 | ⬜   |
| 4   | 同 AC#3，但其中 1 项修改与主干新版本改了同一条记录的同一字段                                                                      | 点拉取                                                                             | 主干照常落地；2 项修改都不搬、不被覆盖，仍在原分支上可查看。需要处理出现一条，用记录显示名与字段标签写明哪一项不一致，动作为导出修改清单与放弃修改（放弃前列出将丢失的 2 项并二次确认）。列表顶部常驻提示正在显示已合并的旧分支                                                                               | ⬜   |
| 5   | 我停在已被合并的分支上，表单里有未保存输入                                                                                        | 观察；点保存；再点拉取                                                             | 收到合并事件时页面不跳转、表单不关闭、输入保留。保存前提示此分支已合并、保存后的修改会在下次拉取时搬到新分支；确认后保存成功并计入 ↑N，取消则输入保留。有未保存输入时点拉取被拦下并把焦点移到该表单                                                                                                           | ⬜   |
| 6   | 分三个场景：合并成功后本机快进完成前标签页被关闭；合并时我的表单有未保存输入；合并的结果不确定                                    | 重新打开应用；或保存、取消输入之后；或在需要处理里确认结果                         | 合并只生效一次，不重复发出。前两种：不再自动落地，↓N 包含这次合并，点拉取后结果与 AC#1 相同。结果不确定：确认成功之前不快进，确认成功后按 AC#1 落地，确认未生效则本机不变                                                                                                                                     | ⬜   |
| 7   | 我是作者，离线；离线期间变更请求被合并，我又在该分支保存了 1 项修改                                                               | 联网后打开应用，再点拉取                                                           | 联网后不自动拉取：分支标为已合并，↓N 重算，提示与 AC#2 相同。拉取后离线期间保存的修改按 AC#3 或 AC#4 处理，不丢。同一条分支在我另一台设备上的未推送修改，由那台设备在它下一次拉取时同样处理                                                                                                                   | ⬜   |
| 8   | 我的分支已合并，其上还有未推送修改                                                                                                | 查看推送入口；绕过界面，用我的有效会话直接向该分支上传新版本、并尝试重开该变更请求 | 推送入口保留但停用，读屏读出「此分支已合并」。两次直接调用都被服务端拒绝；该分支的云端版本、变更请求与主干都不变，本机修改不受影响                                                                                                                                                                            | ⬜   |
| 9   | 三端（Angular / React / Vue）                                                                                                     | 用两个账号运行同一份合并后落地用例（含 AC#3 与 AC#4）                              | 结果、文案与 testid 一致                                                                                                                                                                                                                                                                                      | ⬜   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据：尚未实现。交付时按 AC 编号补测试文件与复验命令，三端各有同层证据。

## 技术笔记

未带前缀的路径相对协作包源码 `rxdb-admin-template/packages/collaboration/src/`；以 `packages/`、`apps/`、`rxdb-admin-template/` 开头的是仓库根路径。

- **合并人一侧的步骤**（内核命令，接在现有 `merge` 命令之后；今天由 `client/pr-view.ts` 的合并按钮经 `controller.run()` 发出）：
  1. 等 `merge` 的回执 `{ head, prId, candidateId, source }`。回执不确定时交给 ADMIN-US-232，不进入下一步。
  2. 检查未保存输入；有就停在这里，转入 AC#6。
  3. 取 ADMIN-US-250 的跨标签页锁并显示遮罩，执行一次「限定到 `head` 的主干拉取」：以本机主干头为已知版本调用下发函数（`reader.ts` 的 `exchange()`，即 `admin_commit_exchange`），切到主干镜像，`importCommits()`。下发函数没有「到某个版本为止」的参数，只返回到当前主干头；它按父先于子排序、合并带进来的分支版本排在合并版本之前，所以客户端在回执的 `head` 处截断，之后的版本不导入、留给 ↓N。
  4. 当前位置按 ADMIN-US-230 的规则处理：干净则跟上，仅在此设备且无冲突则自动带入，否则常驻提示。来源分支正是我当前所在的分支时，按作者一侧处理。
  5. 清撤销栈（D-16），重算计数，轮次号加一。
- **「一并落地的版本」的口径**：主干第一父链上、本机原主干头之后、这次合并之前的版本，也就是合并前 ↓N 数到的那些。合并带进来的分支版本不单列。说明、作者、时间取自导入的版本本身，提示与 ADMIN-US-230 的拉取结果摘要用同一个部件。
- **快进失败不回滚合并、也不重试合并**。锁被占、导入被拒、标签页关闭时，合并已在服务端生效；本机停在旧主干，↓N 重算后包含这次合并，用户点拉取完成。例外只在自己操作成功的当下生效一次，重开应用后不补做（AC#6）。导入因主干镜像被写脏被拒时走 ADMIN-US-236。
- **作者一侧的检测**不依赖收到广播。内核在收到 `changed`（类别含 `prs` 或 `shared`）、重连、回到前台、每次命令之后，对本机记录里带变更请求的分支读 `admin_prs` 的状态；为已合并时把分支标为已合并，并记下合并预览的来源头（`admin_candidates.source`）。本机记录（`client/task-ledger.ts`）为此增加：分支对应的变更请求标识、已合并标记、来源头、搬迁去向。每台设备各自检测、各自处理（AC#7 的另一台设备）。
- **搬迁的算法**：净变更 = 本机分支头加工作树，相对合并预览的来源头。来源头之后的本机版本取 `workingTree.exportCommits({ afterCommitId: 来源头 })`，工作树取 `workingTree.diff()`，按「实体 + 记录标识」折叠。冲突判定用协作包与服务端共用的 `records.ts` 的 `mergeRecords()`（浏览器端已在 `client/pr-view.ts` 里使用）：起点取来源头时的记录，来源取起点加净变更，目标取最新主干；只读净变更涉及的记录。无冲突：在主干镜像上 `createBranchFromCommit(新分支, 最新主干头)`，切过去，用 ADMIN-US-229 新增的按变更重放写入口在一个事务里写入。有任何冲突：整批不搬（AC#4）。不基于平台单向覆盖的合并自拼规则（D-20）。
- **搬迁要么完成、要么零变化**。新分支标识在动手前写进本机记录；重放在单个事务里；成功后才把原分支标为「修改已搬到某分支」并把这些修改从原分支的 ↑N 里扣除。中断后重开：记录里有去向而新分支为空时重做，新分支已有内容时只补记录，不产生第二条新分支。原分支上的工作树与本机版本不删除，留给 ADMIN-US-253 清理。
- **新分支**的名字取「原分支名 + 合并后的修改」，可改名；状态为仅在此设备，未登记，第一次推送时按 ADMIN-US-229 登记，起点是最新主干头。
- **已合并分支上的保存**（AC#5）：实体页的保存不受分支状态限制，写入仍进该分支的工作树；提示由 ADMIN-US-250 的保存前拦截承载，本故事新增「分支已合并」这一种原因。推送入口的停用原因「分支已合并」已在 ADMIN-US-227 的停用原因表里。
- **同一事件只进一个入口**（C07）：合并在服务端给订阅者写通知（`server/engine.ts` 在 `merge` 后调 `notify()`，作者默认订阅）。本设备为这次合并生成了需要处理条目时，内核把对应通知从本设备的通知列表与未读数里扣除，条目关闭时用 `read_notice` 标为已读；没有条目时通知照常显示。扣除机制与 ADMIN-US-233 共用，由先交付的本故事落在内核里。
- **服务端不改**：不新增命令，不新增迁移。AC#8 的拒绝是现有行为：`server/tasks.ts` 的 `upload()` 对名下有已合并变更请求的分支返回 `state`，`pr_state` 对已合并的变更请求返回 `state`。阶段 4 的 ADMIN-US-256 给服务端加「接替」之后，搬到新分支仍是一条普通的新分支，不登记接替关系：原变更请求已经结束，没有需要继承的东西。
- **三端对称**：检测、快进、搬迁都在 ADMIN-US-227 的内核里，三端经同名绑定读取分支状态与计数；结果提示、上下文条文字与需要处理条目是协作包的一份原生 DOM。testid 登记进 ADMIN-US-227 的契约，文案进 `messages.ts` 的词条目录。用例用 ADMIN-US-225 的两个预置账号，按轮次号等待，不依赖计时。

## 实现文件

- `rxdb-admin-template/packages/collaboration/src/client/controller.ts` —— `merge` 命令成功后的本机落地；`applySignals()` 与 `refresh()` 里增加已合并分支的检测
- `rxdb-admin-template/packages/collaboration/src/client/team-tasks.ts` —— 把 `createTaskBranch()` 里的主干镜像拉取抽成可限定到某个版本的主干快进；新增搬迁（建新分支、重放、记去向）
- `rxdb-admin-template/packages/collaboration/src/client/task-ledger.ts` —— 本机记录增加变更请求标识、已合并标记、合并预览来源头与搬迁去向
- `rxdb-admin-template/packages/collaboration/src/client/team-database.ts` —— `TeamWorkingTree` 补 `diff()`；搬迁复用 ADMIN-US-229 的按变更重放写入口
- `rxdb-admin-template/packages/collaboration/src/client/pr-view.ts` —— 合并按钮改为调用内核的合并命令并显示结果提示
- `rxdb-admin-template/packages/collaboration/src/client/merge-landing.ts`（新增）—— 结果提示、已合并的上下文条文字与需要处理条目的原生 DOM
- `rxdb-admin-template/packages/collaboration/src/reader.ts` —— 读取本机分支对应变更请求的状态与合并预览来源头
- `rxdb-admin-template/packages/collaboration/src/records.ts` —— `mergeRecords()` 供搬迁复用，不改规则
- `rxdb-admin-template/packages/collaboration/src/messages.ts` —— 结果提示、上下文条、条目与保存前提示的词条
- `rxdb-admin-template/packages/collaboration/src/client/controller.spec.ts` —— 合并后的快进、截断到合并版本、快进失败退回 ↓N、离线后的检测
- `rxdb-admin-template/packages/collaboration/src/client/team-tasks.spec.ts` —— 搬迁的无冲突、有冲突与中断续做
- `rxdb-admin-template/packages/collaboration/src/client/team-exchange.integration.spec.ts` —— 真实团队库上导入合并版本并在新起点重放
- `rxdb-admin-template/packages/collaboration/src/server/engine.spec.ts` —— 已合并分支拒绝上传、已合并的变更请求拒绝重开（现有用例按新术语保留）
- `rxdb-admin-template/packages/collaboration/e2e/collaboration.spec.ts` —— 两账号的合并后落地用例，含真实的同字段不一致

## References

- [同步、空间与分支体验重做：方案与实施计划](../../plans/sync-workbench-redesign-tasks.md)
- [协作共享契约](../../collaboration-contract.md)：C03 的修订、C06、C07 的显式边界例外与待办入口分工
- [决策 D-14～D-24](../../decisions.md#d-14单一数据通道)：D-15、D-16、D-20
- [ADMIN-EPIC-006](../../epics/ADMIN-EPIC-006.md)
- 前置：[ADMIN-US-230 顶栏显式拉取：主干落地并立即可见](ADMIN-US-230-explicit-pull-visible.md)（主干落地、三种落地方式、结果摘要）
- 前置：[ADMIN-US-232 需要处理：分叉、结果不确定与会话过期](ADMIN-US-232-needs-attention-divergence-uncertain-session.md)（条目与结果不确定）
- 前置：[ADMIN-US-212 有权限合并与原子提交](ADMIN-US-212-authorized-atomic-merge.md)（合并命令与回执）
- 前序阶段：[ADMIN-US-227 同步工作台内核、三端同名绑定与顶栏同步组](ADMIN-US-227-sync-workbench-kernel-bindings-header.md)、[ADMIN-US-229 顶栏显式推送](ADMIN-US-229-explicit-push.md)（重放写入口、分支登记）、[ADMIN-US-249 工作分支：保存即有分支与顶栏分支芯片](ADMIN-US-249-working-branch-and-branch-chip.md)、[ADMIN-US-250 本机一致性保护：多标签页、切换与导入期间不写错分支、撤销边界](ADMIN-US-250-local-consistency-multi-tab-undo-boundary.md)（锁、遮罩、保存前拦截）
- 同阶段：[ADMIN-US-234 只在此设备的内容：退出拦截、导出与移除](ADMIN-US-234-device-only-content-protection.md)（导出修改清单）、[ADMIN-US-231 同步中心](ADMIN-US-231-sync-center.md)（放弃修改）、[ADMIN-US-236 本机副本自检与修复](ADMIN-US-236-local-copy-self-check-repair.md)
- 后续：[ADMIN-US-255 看得懂的差异与冲突处理](ADMIN-US-255-readable-diff-conflict-resolution.md)、[ADMIN-US-256 更新分支：把主干新版本并进仅在此设备或未送审的分支](ADMIN-US-256-update-branch-local-or-unreviewed.md)、[ADMIN-US-261 直接推送到主干](ADMIN-US-261-direct-push-to-main.md)、[ADMIN-US-263 审核一屏完成：合并条件清单、批准并合并与自动合并](ADMIN-US-263-single-screen-review-merge-checklist.md)、[ADMIN-US-253 分支管理：列表、改名、归档、恢复与删除](ADMIN-US-253-branch-management.md)
- 验证：[ADMIN-US-226 阶段 0 技术验证与平台缺口立项](ADMIN-US-226-tech-validation-platform-gap-stories.md)（新起点上的重放）
- 旧故事：[ADMIN-US-207 数据变更 PR 创建与生命周期](ADMIN-US-207-data-pr-lifecycle.md)（AC#5 的后续去向由本故事接替）
- 平台能力：[US-319 导入远端提交：保留提交身份并快进分支头](../../../../requirements/stories/collaboration/US-319-remote-commit-import.md)
- 相关平台能力：[US-306 工作树与提交操作](../../../../requirements/stories/collaboration/US-306-working-tree-commits.md)（`diff()`）
- 相关平台能力：[US-314 可写检出位与从提交建分支：对齐 GitHub Desktop 3.6 的 worktree](../../../../requirements/stories/collaboration/US-314-writable-worktrees.md)（只用阶段 A 的 `createBranchFromCommit()`，不用可写检出位）
