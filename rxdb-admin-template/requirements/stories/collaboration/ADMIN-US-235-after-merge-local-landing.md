---
id: ADMIN-US-235
title: 合并之后的本机落地
status: Backlog
priority: High
epic: ADMIN-EPIC-006
created: 2026-11-29
updated: 2026-11-29
tags: [admin, sync, merge, branch, needs-attention, collaboration]
dependsOn: [ADMIN-US-212, ADMIN-US-226, ADMIN-US-229, ADMIN-US-230, ADMIN-US-231, ADMIN-US-232, ADMIN-US-234]
capabilities: [rxdb:US-319, rxdb:US-306, rxdb:US-314]
---

# 用户故事：合并之后的本机落地

## 作为/我想要/以便

**作为** 变更请求的作者，或点下「合并到主干」的合并人
**我想要** 合并发生后，我正在看的数据、我所在的分支和我还没推送的修改都有明确去向
**以便** 不会合并完却看不到刚合并的数据，也不会丢掉送审之后继续改的内容

## 背景

- 交付阶段：阶段 2，顺序与出口见[计划](../../plans/sync-workbench-redesign-tasks.md#分阶段交付)；归属 [ADMIN-EPIC-006](../../epics/ADMIN-EPIC-006.md)。阶段 2 的合并仍由沿用的审核界面发起；[ADMIN-US-261](ADMIN-US-261-direct-push-to-main.md)（直接推送）与 [ADMIN-US-263](ADMIN-US-263-single-screen-review-merge-checklist.md)（审核一屏完成）以本故事为前置，复用同一套落地。阶段 1（本故事交付前）计划接受一处空档：作者自己的变更请求被合并后点拉取，落入 [ADMIN-US-230](ADMIN-US-230-explicit-pull-visible.md) 的常驻提示（提示里未并入的那个主干版本就是这次合并；下一步按已合并写：在分支芯片里选「主干」回到主干，还有未推送修改时用「另存为新分支…」继续），拉取即回到主干与修改的搬迁由本故事补上。
- 承接的旧验收：ADMIN-US-207 AC#5（已合并后继续修改的去向）。旧故事保持 Done 留档，本故事交付时在对应旧 AC 旁注明接替关系。服务端「已合并的分支不再接受新版本、已合并的变更请求不能重开」不变，变的是作者手里那些修改的出路。
- 现状（合并人）：合并成功后本机什么都不落地。`merge` 命令的回执带回新的主干头（协作包 `rxdb-admin-template/packages/collaboration/src/` 下的 `server/governance.ts` 的 `merge()`，本节其余路径同此前缀），客户端只重读团队页（`client/controller.ts` 的 `executeCommand()`）。本机主干镜像（`client/team-tasks.ts` 的 `sharedBranchId`）只在某个任务第一次在本机打开时拉取一次（`createTaskBranch()`）；合并人看到的「共享数据」面板直读服务端，自己的编辑数据仍停在旧主干上。
- 现状（作者）：变更请求被合并后，分支仍列在「我的任务」里、可以继续编辑和保存。再点同步时，修改先在本机存成版本，上传被服务端以「已合并任务请开始新任务」拒绝（`server/tasks.ts` 的 `upload()`）。唯一出路是「另存为新任务…」，新任务沿用旧起点（`fork()` 继承原任务的 `base`），之后还要对着已前进的主干再解一次冲突。作者只收到一条不区分事由的「你订阅的 PR 有新动态」（`client/notifications-view.ts`）。
- 为什么要变：合并版本以合并当时的主干头为第一父（`server/governance.ts` 的 `mergeCommit()`），自己合并之后不快进就看不到自己的结果，所以 D-15 把「自己触发的合并或直接推送成功后本机主干快进到该版本」定为显式边界的唯一例外，并要求逐条列出一并落地的他人版本，人物标合并人（契约 C07；哪些合并不在例外之列见技术笔记）。作者一侧则按「拉取之后看得见」「绝不静默覆盖」「每条需要处理都有出路」三条体验原则处理。规则见[决策 D-14～D-24](../../decisions.md#d-14单一数据通道)中的 D-15、D-16、D-20 与[共享契约的下一版规则](../../collaboration-contract.md#下一版规则)中的 C03、C07 与 C09（「已合并」一行与已合并分支的最后一条规则）。

## 范围边界

### In Scope

- 合并人：合并成功后本机主干快进到这次合并，结果提示逐条列出一并落地的他人版本（「合并：〈标题〉」、合并人与时间），当前位置按拉取规则跟上
- 作者没有未推送修改：分支标为已合并并提示拉取；拉取后回到主干、看到合并后的数据
- 作者在已合并的分支上还有未推送修改：一得知合并就在「需要处理」说明这些修改的去向，拉取时搬到一条以最新主干为起点的新分支；这次合并不再计入未读通知
- 搬不动（与主干新版本同字段不一致）时修改原样保留，条目给出导出与放弃两条出路
- 已合并的分支不能再推送：入口停用并说明；绕过界面被服务端拒绝
- 在已合并的分支上继续编辑前确认一次（ADMIN-US-250 遮罩的 `merged` 原因）
- 收到合并事件时不打断未保存输入；离线、快进中断、多标签页下结果相同，不重复落地
- 工作树内的行为：在额外工作树里合并成功后不快进；「搬到新分支」在工作树标签页里停用，在主工作树里对被工作树持有的分支停用，都写明出路

### Out of Scope

- 审核与合并界面本身、合并条件清单、自动合并（[ADMIN-US-263](ADMIN-US-263-single-screen-review-merge-checklist.md)）；「批准并合并」是本人的合并，复用本故事的落地，自动合并不快进
- 直接推送成功后的落地（[ADMIN-US-261](ADMIN-US-261-direct-push-to-main.md)）；它复用本故事的快进与结果提示的渲染，结果提示本身是推送一轮的 `sync-result`
- 拉取本身的三种落地方式与 ↓N 的计算（[ADMIN-US-230](ADMIN-US-230-explicit-pull-visible.md)）
- 同字段冲突的逐项选择界面（[ADMIN-US-255](ADMIN-US-255-readable-diff-conflict-resolution.md)）与「更新分支」（[ADMIN-US-256](ADMIN-US-256-update-branch-local-or-unreviewed.md)）；搬不动的条目上的「逐项选择后搬到新分支」由 ADMIN-US-256 的 AC#7 交付
- 合并结果不确定时的确认与重试（[ADMIN-US-232](ADMIN-US-232-needs-attention-divergence-uncertain-session.md)）；本故事只规定确认成功之前不快进
- 已合并分支收进「已归档」分区、本机副本清理（[ADMIN-US-253](ADMIN-US-253-branch-management.md)）；已合并的分支是终态，不能删除（C09）
- 工作树的新建、移除与工作树内其余动作（[ADMIN-US-260](ADMIN-US-260-worktree-parallel-editing-management.md)）
- 顶栏铃铛（[ADMIN-US-265](ADMIN-US-265-review-inbox-notifications-presence-in-shell.md)）与通知类别：本故事不新增类别，合并通知沿用现有的变更请求类；[ADMIN-US-263](ADMIN-US-263-single-screen-review-merge-checklist.md) 交付后改为「已合并」类别，扣除口径不变
- 变更请求被关闭或退回修改后的本机处理：分支仍可推送，不需要落地动作
- 重开已合并的变更请求、向已合并的分支追加版本：服务端继续拒绝（ADMIN-US-207 AC#5 的服务端部分保留）

### 前置的平台能力

- 已有并直接使用：`workingTree.importCommits()` 把主干版本连同合并带进来的分支版本原样导入并快进，`exportCommits()` 读出某个版本之后的本机版本（[US-319](../../../../requirements/stories/collaboration/US-319-remote-commit-import.md)）；`diff()` 读工作树差异（平台 US-306）；`createBranchFromCommit()` 在主干历史上的某个版本处建分支（平台 US-314 阶段 A）。
- 缺口「导入提交到非激活分支或分支级写保护」（ADMIN-US-226 的缺口 1）：导入只落在激活分支，快进与搬迁都要临时切到主干镜像。平台交付前沿用 ADMIN-US-230 的做法，在 ADMIN-US-250 的独占段内进行，不另做替代。
- 需在 [ADMIN-US-226](ADMIN-US-226-tech-validation-platform-gap-stories.md) 验证：V5，在新起点上重放净变更的结果与服务端合并预览逐字一致（与 ADMIN-US-230 的自动带入是同一项验证）；V2，切到主干镜像、导入、建分支并重放的耗时。V5 不通过时 AC#3 改为「不自动搬、条目给出导出与放弃」并标有保留，其余 AC 不受影响；V2 不通过时按 ADMIN-US-226 对 V2 的处置调整。

## 验收标准

| #   | 前置条件                                                                                                                                                                                      | 操作                                                                               | 预期结果                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | 状态 |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| 1   | 我有合并权，在线，位置是「主干」且没有修改；主干上还有 2 个他人的版本我没拉取（↓2）；同一空间另开着一个标签页；用例在我的合并回执返回之后、本机快进开始之前，让另一位合并人再合并一条变更请求 | 我对同事的变更请求点「合并到主干」并成功                                           | 不需再点拉取：实体页显示这次合并后的数据，本机主干停在这次合并上；顶栏轮次号不变，同步中心的最近活动不新增。结果提示写明已合并，并逐条列出一并落地的 2 个版本，每条是「合并：〈变更请求标题〉」、合并人与时间，没有英文的版本说明。之后的那次合并不在其列、没有落地，↓N 为 1。另一个标签页在遮罩结束后显示同样的数据与计数，只落地一次                                                                                                                                                                        | ⬜   |
| 2   | 我是变更请求的作者，停在该分支上，没有未推送修改；另一位合并人把它合并了                                                                                                                      | 我不刷新观察，然后在遮罩上点「拉取」                                               | 拉取前：页面出现一次遮罩，写明此分支已合并、拉取后回到主干，动作为「拉取」与「继续编辑」；遮罩下列表数据不变；分支芯片标为已合并，上下文条写明同样的内容；↓N 加一；照常收到一条通知。拉取后：芯片显示「主干」，列表出现合并后的数据（含合并时选定的冲突结果）；该分支在芯片下拉的「已合并」分组里只读列出，不能切换                                                                                                                                                                                           | ⬜   |
| 3   | 同 AC#2，但我在该分支上还有 2 项未推送修改（1 项已保存，1 项在上次未完成上传的版本里），与主干新版本没有同字段的不一致                                                                        | 不刷新观察；在遮罩上点「拉取」；关闭需要处理里的那一条                             | 拉取前：芯片标为已合并，遮罩与上下文条写明此分支已合并、2 项修改将在拉取时搬到一条新分支；需要处理出现一条，写明同样的内容；通知列表与未读数不含这次合并。拉取后：2 项修改出现在一条以最新主干为起点的新分支上，名称带原分支名，状态为仅在此设备，↑2；列表同时显示合并后的数据与这 2 项修改；条目改为写明已搬到哪条分支，可查看。关闭后条目消失，这次合并的通知计为已读。另一场景：该分支不是当前分支时，拉取不切换分支，条目给出「搬到新分支」；执行后位置不变，2 项修改出现在新分支上，条目写明去向并可查看 | ⬜   |
| 4   | 同 AC#3，但其中 1 项修改与主干新版本改了同一条记录的同一字段                                                                                                                                  | 点拉取；再点列表顶部的「查看主干」；最后在条目上点「放弃修改」，先取消一次再确认   | 主干照常落地；2 项修改都不搬、不被覆盖，仍在原分支上，↑2 不变。需要处理的那一条改为用记录显示名与字段标签写明哪一项不一致，并写明可先导出清单、回到主干后重新录入需要保留的修改，动作为导出修改清单与放弃修改。列表顶部常驻写明正在显示已合并的分支与我的修改，并给出「查看主干」；点后芯片显示「主干」，列表是合并后的数据，2 项修改仍在原分支上，条目仍在。放弃前列出将丢失的 2 项并二次确认，取消时零变化；确认后条目消失，这 2 项不再计入任何分支的 ↑N，位置仍是「主干」                                  | ⬜   |
| 5   | 我停在自己的分支上，表单里有未保存输入；另一位合并人把这条分支的变更请求合并了                                                                                                                | 观察；在遮罩上点「继续编辑」，不保存先点拉取，再保存；刷新页面后再看               | 收到合并事件时页面不跳转、表单不关闭、输入保留；页面出现一次遮罩，写明此分支已合并、继续保存的修改会在下次拉取时搬到一条新分支，遮罩上的「拉取」因表单有未保存输入而停用并写明原因。点「继续编辑」后遮罩消失，输入仍在；点拉取被拦下并把焦点移到该表单；保存成功并计入 ↑N。刷新后同一分支不再出现这个遮罩                                                                                                                                                                                                     | ⬜   |
| 6   | 分三个场景：合并成功后本机快进完成前标签页被关闭；合并时我的表单有未保存输入；合并的结果不确定                                                                                                | 重新打开应用；或保存、取消输入之后；或在需要处理里确认结果                         | 合并只生效一次，不重复发出。前两种：不再自动落地，↓N 包含这次合并；点拉取（计一轮，结果提示是拉取摘要）后列表数据、本机主干与 ↓N 与 AC#1 相同。结果不确定：确认成功之前不快进，确认成功后按 AC#1 落地，确认未生效则本机不变                                                                                                                                                                                                                                                                                   | ⬜   |
| 7   | 我是作者，离线；离线期间变更请求被合并，我又在该分支保存了 1 项修改                                                                                                                           | 联网后打开应用，再点拉取                                                           | 联网后不自动拉取：分支标为已合并，↓N 重算，上下文条与需要处理条目同 AC#3 的拉取前。拉取后离线期间保存的修改按 AC#3 或 AC#4 处理，不丢。同一条分支在我另一台设备上的未推送修改，由那台设备在它下一次拉取时同样处理                                                                                                                                                                                                                                                                                             | ⬜   |
| 8   | 我的分支已合并，其上还有未推送修改                                                                                                                                                            | 查看推送入口；绕过界面，用我的有效会话直接向该分支上传新版本、并尝试重开该变更请求 | 推送入口保留但停用，读屏读出此分支已合并与下一步（拉取后这些修改搬到一条新分支）。两次直接调用都被服务端拒绝；该分支的云端版本、变更请求与主干都不变，本机修改不受影响                                                                                                                                                                                                                                                                                                                                        | ⬜   |
| 9   | 三端（Angular / React / Vue）                                                                                                                                                                 | 用两个账号运行同一份合并后落地用例（含 AC#3 与 AC#4）                              | 结果、文案与 testid 一致                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | ⬜   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据：尚未实现。交付时按 AC 编号补测试文件与复验命令，三端各有同层证据。

## 交付阶段

1. 步骤一，合并人一侧：限定到这次合并的主干快进、结果提示、跨标签页只落地一次、快进被打断与结果不确定时退回 ↓N。对应 AC#1、AC#6。ADMIN-US-261、ADMIN-US-263 只依赖这一步。
2. 步骤二，作者一侧的检测与回到主干：已合并的检测、芯片与上下文条、`merged` 遮罩、推送停用原因、绕过界面被拒。对应 AC#2、AC#8。
3. 步骤三，搬迁：检测时登记的需要处理条目与通知扣除、无冲突时搬到新分支、有冲突时不搬并给出两条出路、已合并分支上的保存、离线后的同样处理。对应 AC#3、AC#4、AC#5、AC#7。ADMIN-US-226 的重放验证不通过时，AC#3 按上文「前置的平台能力」改为不自动搬。

三步可以分开合入，AC#9 的三端用例随每一步补齐；全部 AC 通过后故事才标 Done。

## 技术笔记

未带前缀的路径相对协作包源码 `rxdb-admin-template/packages/collaboration/src/`；以 `packages/`、`apps/`、`rxdb-admin-template/` 开头的是仓库根路径。

- **合并人一侧的步骤**（内核命令，接在现有 `merge` 命令之后；今天由 `client/pr-view.ts` 的合并按钮经 `controller.run()` 发出）：
  1. 等 `merge` 的回执（`server/governance.ts` 的 `merge()` 返回 `head`、`prId`、`candidateId`、`source`，另有 `policy` 与 `approvals`）。回执不确定时交给 ADMIN-US-232，不进入下一步。
  2. 检查未保存输入；有就停在这里，转入 AC#6。
  3. 进入 ADMIN-US-250 的独占段（共用主工作树的其他标签页起遮罩），执行一次「限定到 `head` 的主干拉取」（调用 ADMIN-US-230 的逐页导入例程 `client/team-tasks.ts` 的 `pull()`，不经内核的 `pull` 命令，所以不计一轮）：以本机主干头为已知版本调用下发函数（`reader.ts` 的 `exchange()`，即 `admin_commit_exchange`），切到主干镜像，`importCommits()`。下发函数没有「到某个版本为止」的参数，只返回到当前主干头；它按父先于子排序、合并带进来的分支版本排在合并版本之前，分页只在第一父链上的版本处断开（`reader.ts` 的 `exchange()` 注释），所以客户端逐页读到含 `head` 的那一页为止，在 `head` 处截断，之后的版本不导入、留给 ↓N；本机记录的主干头记为 `head`，不取下发函数返回的当前头。
  4. 当前位置按 ADMIN-US-230 的规则处理：干净则跟上，仅在此设备且无冲突则自动带入，否则常驻提示。来源分支正是我当前所在的分支时，按作者一侧处理。
  5. 清撤销栈（D-16），重算计数，给出结果提示 `merge-landing-result`。合并后的落地不改轮次、不出 `sync-result`、不进 ADMIN-US-231 的最近活动：ADMIN-US-227 的命令状态机只让推送与拉取计一轮（与 demo 一致）。
- **「一并落地的版本」的口径**：主干第一父链上、本机原主干头之后、这次合并之前的版本，也就是合并前 ↓N 数到的那些。合并带进来的分支版本不单列。主干版本都是服务端的合并版本：说明是英文前缀加变更请求标题，`authorId` 是合并人（`server/governance.ts` 的 `mergeCommit()`）。界面经 ADMIN-US-230 的 `versionLabel()`（`client/format.ts`）写作「合并：〈变更请求标题〉」并标「合并人」，不标「作者」；服务端不改。直接推送进入主干的版本（ADMIN-US-261，阶段 4 起）说明是同一个英文前缀加推送说明：阶段 4～5 之间同样写作「合并：〈推送说明〉」；ADMIN-US-258 交付后，所有经 `versionLabel()` 的界面统一写作「〈推送说明〉 · 直接推送」，人物仍标「合并人」。识别标记由 258 让 230 的读取函数带出，本故事的提示读同一份元数据，不另补读，也不与拉取结果、待拉取清单、历史页与审计页区别对待。提示与 ADMIN-US-230 的拉取结果摘要用同一个部件（`client/pull-view.ts`，230 新增）。
- **哪些合并不快进**（C07）：例外只给本人在这台设备、主工作树里发出并成功返回的合并（合并到主干、ADMIN-US-263 的批准并合并）与直接推送。服务端执行的自动合并（ADMIN-US-263）不快进：开启者与最后一名批准人都按 ↓N 加一处理，拉取后落地；别人合并了我的变更请求走作者一侧。
- **工作树内**（C11，ADMIN-US-260 交付后）：在额外工作树的标签页里合并成功，内核跳过第 2～5 步，结果提示用 ADMIN-US-260 的 `worktree-merged-notice`（不出 `merge-landing-result`），写明已合并、回主工作树拉取后才能在本机看到，并给出「移除此工作树」，这个标签页的 ↓N 加一；内核同时把这条分支记为 `merged` 遮罩已确认。作者一侧的「搬到新分支」要切到主干镜像、建分支并写入：在工作树标签页里停用，写明先移除此工作树、在主工作树拉取时搬走；在主工作树里对被工作树持有的分支同样停用，写明先移除哪个工作树。条目照常显示与计数。工作树标签页里 `merged` 遮罩的出路见下文「在已合并的分支上继续编辑」。
- **快进失败不回滚合并、也不重试合并**。独占段拿不到、导入被拒、标签页关闭时，合并已在服务端生效；本机停在旧主干，↓N 重算后包含这次合并，用户点拉取完成。例外只在自己操作成功的当下生效一次，重开应用后不补做（AC#6）。导入因主干镜像被写脏被拒时走 ADMIN-US-236。
- **作者一侧的检测**不依赖收到广播。内核在收到 `changed`（类别含 `prs` 或 `shared`）、重连、回到前台、每次命令之后，对本机记录里带变更请求的分支读 `admin_prs` 的状态；为已合并时把分支标为已合并，并记下合并预览的来源头（`admin_candidates.source`）。本机记录（`client/task-ledger.ts`）为此增加：分支对应的变更请求标识、已合并标记、来源头、搬迁去向、「修改已放弃」与 `merged` 遮罩已确认。每台设备各自检测、各自处理（AC#7 的另一台设备）。
- **条目从检测时起就存在**。检测到已合并、且此设备在该分支上有未推送修改（口径同 ↑N）时，内核随即登记一条需要处理，内容是「此分支已合并，n 项修改将在拉取时搬到一条新分支」，动作为「搬到新分支」；当前分支就是它时，点拉取也做同一件事。它不是当前分支时，「搬到新分支」在独占段里读完、建好新分支后回到执行前的位置。搬完后条目改写为去向，等用户关闭；搬不动时改写为不一致的那几项与两条出路（AC#4）。条目从检测时起存在，所以通知扣除从同一刻生效，未读数不会先加一再减一（AC#3）。
- **条目的形状与呈现**。存储与最小形状由 ADMIN-US-227 的内核持有，类型登记在 ADMIN-US-232 扩展后的类型表里；搬迁进度只有本机知道，所以是落盘来源（按 用户 × 空间 记进本机记录，跨标签页经 `storage` 事件可见）。`kind` 为 `merged`，`branchId` 为原分支；动作 `move`（搬到新分支）、`open-branch`（查看搬到的分支）、`export`（ADMIN-US-234 的导出，只导这条分支；它不是当前分支时按 234 的多分支导出在独占段内读取）、`discard`（放弃修改）、`dismiss`（关闭）。卡片由 ADMIN-US-232 的数据驱动部件渲染；放弃前的清单用对话框打开，本故事不另画卡片。ADMIN-US-256 交付后再加一个动作 `move-resolve`（逐项选择后搬到新分支）。
- **条目上的「放弃修改」**不是 ADMIN-US-231 的放弃：后者只调平台 `discard()`，退不掉已存成、云端未确认的版本（AC#3 的前置里就有一项）。已合并的分支是终态，不需要把它恢复成什么样子：本机记录把原分支标为「修改已放弃」，这些修改不再计入 ↑N，当前位置是它时按拉取规则回到主干；原分支连同它的工作树与本机版本留在库里，由 ADMIN-US-253 清理。放弃前用对话框列出全部将丢失的项（含版本里的），二次确认。
- **在已合并的分支上继续编辑**（AC#5）：EntityList 与平台核心都没有写入前钩子，做不了保存前拦截。改为进入编辑前确认一次：内核检测到已合并、本页正停在这条分支上时（或之后切到这条分支、重开页面落在它上面时），起 ADMIN-US-250 的遮罩，原因码 `merged`（本故事在 250 的原因表里登记）。遮罩写明此分支已合并与修改的去向，动作「拉取」（本页有未保存输入时停用并写明原因，等同顶栏拉取）与「继续编辑」。表单的 DOM 与输入在遮罩下不动。点「继续编辑」后本机记录记下这条分支已确认，此后这台设备不再为它起遮罩；保存不受限，写入进该分支的工作树并计入 ↑N。在额外工作树的标签页里（ADMIN-US-260 交付后）分两种：本标签页自己发出的合并（含 ADMIN-US-263 的批准并合并）成功时，由 260 的 `worktree-merged-notice` 写明已合并与出路，内核把这条分支记为 `merged` 遮罩已确认，不起遮罩；别人合并了所挂的分支时才起这个遮罩，只盖这个标签页；拉取在那里按 `worktree` 停用，所以遮罩上的「拉取」换成「在主工作树打开此页面」（`worktree-goto-main`）与「移除此工作树…」（打开 ADMIN-US-260 的移除对话框），「继续编辑」保留；修改的去向写成「先移除此工作树，在主工作树拉取时搬到一条新分支」。这一形态的浏览器证据随 ADMIN-US-260 的 AC#5 补齐。
- **搬迁的算法**：净变更 = 本机该分支相对本机记录里云端已确认的分支头（`TaskEntry.remoteHead`）的变化，即其后的本机版本加工作树。通常 `remoteHead` 就是合并预览的来源头；我在另一台设备上推送过、而这台设备没取回时它更早，算法不变（另一台设备推送的内容已随合并进了主干，同字段的会判为冲突）。`remoteHead` 之后的本机版本取 `workingTree.exportCommits({ afterCommitId: remoteHead })`，工作树取 `workingTree.diff()`（ADMIN-US-227 补进 `TeamWorkingTree`），按「实体 + 记录标识」折叠；折叠函数由 ADMIN-US-229 交付，本故事调用，不另写。本机记录里有待确认的上传时，先按原幂等键确认结果（ADMIN-US-232）：已被接受的版本已在主干里，不计入净变更。冲突判定用协作包与服务端共用的 `records.ts` 的 `mergeRecords()`（浏览器端已在 `client/pr-view.ts` 里使用）：起点取 `remoteHead` 时的记录，来源取起点加净变更，目标取最新主干；只读净变更涉及的记录。无冲突：在主干镜像上 `createBranchFromCommit(新分支, 最新主干头)`，切过去，用 `TeamDatabase` 的按变更写入入口（新增、按字段修改、删除；ADMIN-US-229 与 ADMIN-US-230 共用，先开工的一方交付）在一个事务里写入。有任何冲突：整批不搬（AC#4）。不基于平台单向覆盖的合并自拼规则（D-20）。
- **搬迁要么完成、要么零变化**。新分支标识在动手前写进本机记录；重放在单个事务里；成功后才把原分支标为「修改已搬到某分支」并把这些修改从原分支的 ↑N 里扣除。中断后重开：记录里有去向而新分支为空时重做，新分支已有内容时只补记录，不产生第二条新分支。原分支上的工作树与本机版本不删除，留给 ADMIN-US-253 清理。
- **新分支**的名字取「原分支名 + 合并后的修改」，可改名；状态为仅在此设备，未登记，第一次推送时按 ADMIN-US-229 登记，起点是最新主干头。
- **推送停用的原因**（AC#8）：停用原因 `branch-closed` 在 ADMIN-US-227 的停用原因表里，已合并一句分两期：阶段 1 写「此分支已合并，不能再推送；在分支芯片里选「主干」回到主干，还有未推送的修改时它们留在这条分支上，可用上下文区的「另存为新分支…」继续」（`client/sync-reasons.ts`，ADMIN-US-230 常驻提示的已合并写法用同一组词条）；本故事交付时改为「拉取后这些修改搬到一条新分支；没有未推送修改时拉取后回到主干」。本故事接入判定（本机记录的已合并标记），ADMIN-US-249 上下文条「已合并」一种的后续指引与 `merged` 遮罩用同一组词条。拉取后判定搬不动（AC#4）时，同一原因码的下一步换成另一句「这些修改与主干新版本不一致，在需要处理里导出或放弃」，词条按本机记录的搬迁状态选，不新增原因码。
- **AC#2 在 ADMIN-US-253 交付后换定位**：253 交付后顶栏下拉不再有「已合并」分组，已合并的分支收进分支页的「已归档」分区，状态标签仍是「已合并」。AC#2 最后一句届时改断言分支页里该分支状态为已合并、不可切换，其余断言不变。
- **同一事件只进一个入口**（C07）：合并在服务端给订阅者写通知（`server/engine.ts` 在 `merge` 后调 `notify()`，作者默认订阅，合并人自己不收）。本设备为这次合并登记了需要处理条目时，内核把对应通知从本设备的通知列表与未读数里扣除，条目关闭时用 `read_notice` 标为已读；没有条目时通知照常显示。今天的通知行没有类别，合并通知与此前批准写下的通知长得一样（同一变更请求、同一份合并预览标识），所以扣除口径是「这条变更请求名下、不带讨论标识的全部未读通知」：变更请求已合并，它们都被条目覆盖；带讨论标识的（被提及、讨论有新意见）照常显示。条目登记时把 ADMIN-US-232 形状里可空的对应事件字段 `relatesTo` 填为这条变更请求的标识；扣除按 `relatesTo` 找到对应的通知，即通知的变更请求列（`Notice.prId`）等于它、讨论标识（`threadId`）为空的未读通知。内核的扣除按条目类型取匹配规则：本故事交付这套机制与 `merged` 的规则，ADMIN-US-233 给 `permission` 登记自己的规则。ADMIN-US-233 在阶段 3 加上通知的类别列后，合并通知仍是缺省的变更请求类；ADMIN-US-263 在阶段 6 新增的「已合并」「被退回修改」两类同样在这条变更请求名下、不带讨论标识，口径不用改。扣除按设备判定（通知是账号级事实，别的设备照常收到），机制由先交付的本故事落进 ADMIN-US-227 的内核，ADMIN-US-233 与 ADMIN-US-265 复用。
- **服务端不改**：不新增命令，不新增迁移。AC#8 的拒绝是现有行为：`server/tasks.ts` 的 `upload()` 对名下有已合并变更请求的分支返回 `state`，`pr_state` 对已合并的变更请求返回 `state`。阶段 4 的 ADMIN-US-256 给服务端加「接替」之后，搬到新分支仍是一条普通的新分支，不登记接替关系：原变更请求已经结束，没有需要继承的东西。
- **三端对称**：检测、快进、搬迁都在 ADMIN-US-227 的内核里，三端经同名绑定读取分支状态与计数；结果提示与上下文条文字是协作包的一份原生 DOM，条目由 ADMIN-US-232 的卡片渲染，遮罩是 ADMIN-US-250 的同一个部件。文案进 `messages.ts` 的词条目录。用例用 ADMIN-US-225 的两个预置账号，不依赖计时：合并后的落地等 `merge-landing-result` 的 `data-main-head`，拉取按轮次号等待。
- **testid**（登记进 ADMIN-US-227 的契约，227 已登记）：合并后的结果提示是 `merge-landing-result`（带 `data-main-head`，即落地后的本机主干头；不带轮次），不用 `sync-result`；工作树标签页里的合并结果提示用 ADMIN-US-260 的 `worktree-merged-notice`，不出 `merge-landing-result`；直接推送成功是一轮推送，结果提示是 `sync-result`（ADMIN-US-261），也不出 `merge-landing-result`；一并落地的版本沿用 ADMIN-US-230 的 `pull-version`；芯片沿用 ADMIN-US-249 的 `branch-chip`，`data-branch-state="merged"`；遮罩沿用 `space-gate`，`data-reason="merged"`，动作 `merged-gate-pull`、`merged-gate-continue`，工作树标签页里 `merged-gate-pull` 换成 ADMIN-US-260 的 `worktree-goto-main` 与 `merged-gate-remove-worktree`（打开 `worktree-remove-dialog`）；条目沿用 `attention-item`，`data-kind="merged"`，动作沿用 `attention-action`，`data-action` 取 `move`、`open-branch`、`export`、`discard`、`dismiss`；当前位置是搬出的新分支时，芯片带 `data-moved-from`（原分支标识）。

## 实现文件

- `rxdb-admin-template/packages/collaboration/src/client/controller.ts` —— `merge` 命令成功后的本机落地；`applySignals()` 与 `refresh()` 里增加已合并分支的检测
- `rxdb-admin-template/packages/collaboration/src/client/team-tasks.ts` —— 把 `createTaskBranch()` 里的主干镜像拉取抽成可限定到某个版本的主干快进；新增搬迁（建新分支、重放、记去向）
- `rxdb-admin-template/packages/collaboration/src/client/task-ledger.ts` —— 本机记录增加变更请求标识、已合并标记、合并预览来源头、搬迁去向、「修改已放弃」与 `merged` 遮罩已确认
- `rxdb-admin-template/packages/collaboration/src/client/team-database.ts` —— 不改接口：搬迁复用 ADMIN-US-227 补进 `TeamWorkingTree` 的 `diff()` 与 ADMIN-US-229、ADMIN-US-230 共用的按变更写入入口
- `rxdb-admin-template/packages/collaboration/src/client/pr-view.ts` —— 合并按钮改为调用内核的合并命令并显示结果提示
- `rxdb-admin-template/packages/collaboration/src/client/merge-landing.ts`（新增）—— 合并后的结果提示 `merge-landing-result`（不计轮次）与已合并的上下文条文字的原生 DOM；一并落地版本列表的渲染供 ADMIN-US-261 的直接推送结果提示复用；`merged` 条目的来源与动作；工作树标签页里跳过落地、不出 `merge-landing-result`，本标签页自己合并时记 `merged` 遮罩已确认（ADMIN-US-260 交付后）
- `rxdb-admin-template/packages/collaboration/src/client/attention.ts`（ADMIN-US-227 新增，ADMIN-US-232 扩展形状与类型表）—— 登记 `merged` 类型与它的五个动作；新增按条目类型取匹配规则的通知扣除，`merged` 按条目的 `relatesTo` 匹配
- `rxdb-admin-template/packages/collaboration/src/client/space-gate.ts`（ADMIN-US-250 新增）—— 原因表登记 `merged` 与它的两个动作；工作树标签页里的那一组动作随 ADMIN-US-260 接入
- `rxdb-admin-template/packages/collaboration/src/client/sync-reasons.ts`（ADMIN-US-227 新增）—— `branch-closed` 已合并一句从阶段 1 的文案（在分支芯片里选「主干」回到主干，可用「另存为新分支…」继续）改为「拉取后这些修改搬到一条新分支；没有未推送修改时拉取后回到主干」，并按本机记录的搬迁状态选「搬不动」那句；ADMIN-US-230 常驻提示里阶段 1 的已合并写法随之下线（本故事交付后已合并的分支拉取时回到主干或搬走修改，搬不动时是 AC#4 的常驻说明）
- `rxdb-admin-template/packages/collaboration/src/client/notifications-view.ts` —— 通知列表与未读数取内核扣除之后的结果
- `rxdb-admin-template/packages/collaboration/src/reader.ts` —— 读取本机分支对应变更请求的状态与合并预览来源头
- `rxdb-admin-template/packages/collaboration/src/records.ts` —— `mergeRecords()` 供搬迁复用，不改规则
- `rxdb-admin-template/packages/collaboration/src/messages.ts` —— 结果提示、上下文条、条目与 `merged` 遮罩的词条
- `rxdb-admin-template/packages/collaboration/src/client/controller.spec.ts` —— 合并后的快进、截断到合并版本、快进失败退回 ↓N、离线后的检测
- `rxdb-admin-template/packages/collaboration/src/client/team-tasks.spec.ts` —— 搬迁的无冲突、有冲突与中断续做
- `rxdb-admin-template/packages/collaboration/src/client/team-exchange.integration.spec.ts` —— 真实团队库上导入合并版本并在新起点重放
- `rxdb-admin-template/packages/collaboration/src/server/engine.spec.ts` —— 已合并分支拒绝上传、已合并的变更请求拒绝重开（现有用例按新术语保留）
- `rxdb-admin-template/packages/collaboration/e2e/collaboration.spec.ts` —— 两账号的合并后落地用例，含真实的同字段不一致

## References

- [同步、空间与分支体验重做：方案与实施计划](../../plans/sync-workbench-redesign-tasks.md)
- [协作共享契约](../../collaboration-contract.md)：C03 的修订、C06、C07 的显式边界例外与待办入口分工、C09 的已合并分支
- [决策 D-14～D-24](../../decisions.md#d-14单一数据通道)：D-15、D-16、D-20
- [ADMIN-EPIC-006](../../epics/ADMIN-EPIC-006.md)
- 前置：[ADMIN-US-230 顶栏显式拉取：主干落地并立即可见](ADMIN-US-230-explicit-pull-visible.md)（主干落地、三种落地方式、结果摘要与 `versionLabel()`）
- 前置：[ADMIN-US-232 需要处理：分叉、结果不确定与会话过期](ADMIN-US-232-needs-attention-divergence-uncertain-session.md)（条目与结果不确定）
- 前置：[ADMIN-US-212 有权限合并与原子提交](ADMIN-US-212-authorized-atomic-merge.md)（合并命令与回执）
- 前序阶段：[ADMIN-US-227 同步工作台内核、三端同名绑定与顶栏同步组](ADMIN-US-227-sync-workbench-kernel-bindings-header.md)（条目存储、停用原因 `branch-closed`）、[ADMIN-US-229 顶栏显式推送](ADMIN-US-229-explicit-push.md)（按变更写入入口、分支登记、按记录折叠的函数）、[ADMIN-US-249 工作分支：保存即有分支与顶栏分支芯片](ADMIN-US-249-working-branch-and-branch-chip.md)、[ADMIN-US-250 本机一致性保护：多标签页、切换与导入期间不写错分支、撤销边界](ADMIN-US-250-local-consistency-multi-tab-undo-boundary.md)（独占段、遮罩与 `merged` 原因）
- 同阶段：[ADMIN-US-234 只在此设备的内容：退出拦截、导出与移除](ADMIN-US-234-device-only-content-protection.md)（导出修改清单）、[ADMIN-US-231 同步中心](ADMIN-US-231-sync-center.md)（条目所在的需要处理区块）、[ADMIN-US-236 本机副本自检与修复](ADMIN-US-236-local-copy-self-check-repair.md)
- 后续：[ADMIN-US-255 看得懂的差异与冲突处理](ADMIN-US-255-readable-diff-conflict-resolution.md)、[ADMIN-US-256 更新分支：把主干新版本并进仅在此设备或未送审的分支](ADMIN-US-256-update-branch-local-or-unreviewed.md)（AC#7 给条目加「逐项选择后搬到新分支」）、[ADMIN-US-261 直接推送到主干](ADMIN-US-261-direct-push-to-main.md)、[ADMIN-US-263 审核一屏完成：合并条件清单、批准并合并与自动合并](ADMIN-US-263-single-screen-review-merge-checklist.md)、[ADMIN-US-253 分支管理：列表、改名、归档、恢复与删除](ADMIN-US-253-branch-management.md)（已归档分区与本机副本清理）、[ADMIN-US-260 工作树：为另一条分支开独立编辑位并集中管理](ADMIN-US-260-worktree-parallel-editing-management.md)（工作树内合并不快进）、[ADMIN-US-233 权限变化的即时反馈](ADMIN-US-233-permission-change-feedback.md)、[ADMIN-US-265 变更请求收件箱、通知与在线成员进入外壳](ADMIN-US-265-review-inbox-notifications-presence-in-shell.md)（复用通知扣除）
- 验证：[ADMIN-US-226 阶段 0 技术验证与平台缺口立项](ADMIN-US-226-tech-validation-platform-gap-stories.md)（V5 新起点上的重放、V2 切换与导入的耗时、缺口 1）
- 旧故事：[ADMIN-US-207 数据变更 PR 创建与生命周期](ADMIN-US-207-data-pr-lifecycle.md)（AC#5 的后续去向由本故事接替）
- 平台能力：[US-319 导入远端提交：保留提交身份并快进分支头](../../../../requirements/stories/collaboration/US-319-remote-commit-import.md)
- 平台能力：[US-306 工作树与提交操作](../../../../requirements/stories/collaboration/US-306-working-tree-commits.md)（`diff()`）
- 平台能力：[US-314 可写检出位与从提交建分支：对齐 GitHub Desktop 3.6 的 worktree](../../../../requirements/stories/collaboration/US-314-writable-worktrees.md)（本故事只用阶段 A 的 `createBranchFromCommit()`；可写检出位只在工作树内的行为里涉及）
