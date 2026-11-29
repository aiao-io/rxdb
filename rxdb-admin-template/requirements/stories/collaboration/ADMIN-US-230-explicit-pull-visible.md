---
id: ADMIN-US-230
title: 顶栏显式拉取：主干落地并立即可见
status: Backlog
priority: High
epic: ADMIN-EPIC-006
created: 2026-11-29
updated: 2026-11-29
tags: [admin, sync, pull, collaboration]
dependsOn: [ADMIN-US-227, ADMIN-US-249, ADMIN-US-250, ADMIN-US-206, ADMIN-US-219]
capabilities: [rxdb:US-319, rxdb:US-306]
---

# 用户故事：顶栏显式拉取：主干落地并立即可见

## 作为/我想要/以便

**作为** 空间成员（含只读成员）
**我想要** 在顶栏看到云端有多少新版本，点拉取后马上在正在看的列表里看到
**以便** 看到的不是过期数据，也不会在编辑中途被悄悄改掉

## 背景

- 交付阶段：阶段 1，顺序与出口见[计划](../../plans/sync-workbench-redesign-tasks.md#分阶段交付)；归属 [ADMIN-EPIC-006](../../epics/ADMIN-EPIC-006.md)。与 [ADMIN-US-227](ADMIN-US-227-sync-workbench-kernel-bindings-header.md)、[ADMIN-US-249](ADMIN-US-249-working-branch-and-branch-chip.md)、[ADMIN-US-250](ADMIN-US-250-local-consistency-multi-tab-undo-boundary.md)、[ADMIN-US-229](ADMIN-US-229-explicit-push.md) 同批交付。
- 现状：主干的新版本到不了本机数据（协作包 `rxdb-admin-template/packages/collaboration/src/`，本节路径同此前缀）。团队库里的主干镜像分支（`client/team-tasks.ts` 的 `sharedBranchId`）只在首次打开某个任务时拉取一次（`createTaskBranch()`）；此后别人合并进主干的数据不会进入本机，任务里看到的一直是「任务起点加我的修改」。协作页的主干只读面板另走一条路，直读服务端（`client/controller.ts` 的 `sharedRecords()`）。
- 现状：「拉取远端版本」（`client/controller.ts` 的 `fetchRemote()`、`client/team-tasks.ts` 的 `fastForward()`）只把同一账号在别的设备上传的版本快进到本机；按钮只在云端分支头与本机记录不同时出现，没有数字；本机有任何修改或未上传的版本时被拒。实时通知只刷新元数据：`client/controller.ts` 的 `applySignals()` 收到 `shared`、`tasks` 类通知后重读团队页，不导入版本；没有上次检查时间，也没有回到前台时的重算（`client/mount.ts` 只监听 `online` 与 `offline`）。
- 平台约束：`importCommits()` 只写当前激活的分支，要求工作树干净，只沿第一父链快进，只在主检出位可用（`packages/rxdb-plugin-working-tree/src/working-tree/import-command.ts`）。拉取主干因此要把主检出位临时切到主干镜像；所有成员常驻主干头上的一条本机子分支（D-16，[ADMIN-US-249](ADMIN-US-249-working-branch-and-branch-chip.md)），切换期间的写入由 [ADMIN-US-250](ADMIN-US-250-local-consistency-multi-tab-undo-boundary.md) 的锁与遮罩挡住。
- 规则依据：[D-14～D-24](../../decisions.md#d-14单一数据通道) 中的 D-15（显式边界与 ↓N）、D-16（主干镜像与工作分支）、D-20（重放与共用的字段级合并）；[共享契约的下一版规则](../../collaboration-contract.md#下一版规则)中的 C07（↓N 定义、拉取的三种落地方式）与 C02 修订保留的「拉取到的变化不能记成拉取者的版本」。
- 承接的旧验收：ADMIN-US-206 AC#2、AC#6；ADMIN-US-219 AC#7（数据面改为显式拉取）。旧故事保持 Done 留档，本故事交付时在对应旧 AC 旁注明接替关系。[ADMIN-US-219](ADMIN-US-219-supabase-native-read-realtime.md) AC#7 的「恢复后补齐」此后只指元数据与 ↓N，数据由用户点拉取取回。

## 范围边界

### In Scope

- ↓N：云端主干领先本机主干的版本数，加上当前分支在云端领先本机的版本数，不按作者排除；随实时通知增加，在重连、回到前台、每次命令后重算，并显示上次检查时间
- 拉取主干：把云端主干的新版本导入本机主干，版本的标识、作者、说明与云端一致
- 落地方式「跟上」：当前没有修改时，列表立即显示最新主干
- 落地方式「自动带入」：分支仅在此设备、与主干新版本没有冲突时，把我的修改挪到最新主干上
- 落地方式「常驻提示」：分支已推送或有冲突时，修改原样保留，常驻说明还有几个主干版本未并入，并给出查看主干的入口
- 当前分支的跨设备快进；本机与云端各有新版本时不覆盖，并记一条分叉的「需要处理」条目
- 拉取结果摘要：拉取了几个版本、作者与说明、涉及几条记录，可筛出本次更新的记录
- 不该拉取时不拉取：有未保存输入、离线；中途失败不丢数据，可续拉
- 旧「刷新团队状态」按钮下线，由拉取的检查取代

### Out of Scope

- 常驻提示上的一键「更新分支」与已推送分支的更新（[ADMIN-US-256](ADMIN-US-256-update-branch-local-or-unreviewed.md)）、已送审分支的接替（[ADMIN-US-257](ADMIN-US-257-succeed-reviewed-branch-with-trace.md)）
- 冲突的逐项选择界面（[ADMIN-US-255](ADMIN-US-255-readable-diff-conflict-resolution.md)）
- 分叉条目的处置动作（[ADMIN-US-232](ADMIN-US-232-needs-attention-divergence-uncertain-session.md)）；本故事只生成条目并计数
- 自己的变更请求被合并后回到主干、未推送修改的搬迁，以及自己触发合并后的主干自动快进（[ADMIN-US-235](ADMIN-US-235-after-merge-local-landing.md)）；阶段 1 内已合并的分支按「已推送」落地
- 同步中心的待拉取清单（[ADMIN-US-231](ADMIN-US-231-sync-center.md)）
- 跨标签页的锁、遮罩、分支跟随与撤销边界（ADMIN-US-250）
- 本机主干被写入、导入前像不符时的修复流程（[ADMIN-US-236](ADMIN-US-236-local-copy-self-check-repair.md)）；本故事只保证检测到后停止导入、不写入
- 首次进入空间的全量载入与进度（[ADMIN-US-239](ADMIN-US-239-first-load-offline-import-local.md)）
- 拉取其他成员的分支（[ADMIN-US-254](ADMIN-US-254-team-branches-transfer.md)）
- 自动拉取、定时拉取：不做（D-15）

### 前置的平台能力

- 已有并直接使用：`importCommits()`（[US-319](../../../../requirements/stories/collaboration/US-319-remote-commit-import.md)）；`status()`、`diff()`（[US-306](../../../../requirements/stories/collaboration/US-306-working-tree-commits.md)）；`createBranchFromCommit()`（[US-314](../../../../requirements/stories/collaboration/US-314-writable-worktrees.md)）；history 插件的 `switchBranch()` 与 `resetSessionState()`。
- 缺口「导入提交到非激活分支或分支级写保护」：由 [ADMIN-US-226](ADMIN-US-226-tech-validation-platform-gap-stories.md) 在根需求立项。平台交付前每次拉取多两次分支切换，靠 ADMIN-US-250 的锁与遮罩保护。

## 验收标准

| #   | 前置条件                                                                                                     | 操作                                                                       | 预期结果                                                                                                                                                                                                                                | 状态 |
| --- | ------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| 1   | 我停在团队空间的实体列表，本机主干与云端一致；另一账号的修改刚进入主干，我的页面没有刷新                     | 观察顶栏与列表                                                             | 「拉取」徽标变为 ↓1，上次检查时间更新；列表数据、↑N 与分支芯片不变，没有任何数据自动落到本机                                                                                                                                            | ⬜   |
| 2   | ↓2（两个版本，作者是两位同事），当前没有修改，芯片显示「主干」                                               | 点拉取                                                                     | 不刷新页面，列表出现这两个版本带来的新增、修改与删除；提示写明拉取了 2 个版本、各自的作者与说明、涉及几条记录，点「查看本次更新」后当前列表只显示本次更新涉及的记录；↓ 归零，芯片仍为「主干」，↑N 仍为 0，轮次号加一                    | ⬜   |
| 3   | 当前分支仅在此设备、有 3 条修改；主干新版本与它没有冲突，其中一条记录我与同事改了不同字段                    | 点拉取                                                                     | 列表同时出现同事的变化与我的 3 条修改，那条记录上两人改的字段都在；提示「你的 3 项修改已挪到最新主干上」；↑3 不变，分支名不变，芯片不显示落后；刷新后结果相同                                                                           | ⬜   |
| 4   | 分别处于：当前分支已推送；当前分支仅在此设备，但与主干新版本有冲突（同一字段各改各的，或一方删除另一方修改） | 点拉取，再刷新页面                                                         | 我的修改与分支上的版本原样保留，没有字段被覆盖；↓ 归零，芯片显示落后的版本数；实体页顶部常驻提示「正在显示旧主干加你的修改，还有 N 个主干版本未并入」，N 与芯片一致，刷新后仍在。点提示上的「查看主干」能看到新数据，切回分支后修改都在 | ⬜   |
| 5   | 当前分支在我的另一台设备上推送了新版本；本机该分支分别处于：没有修改；也有修改或有未上传的版本               | 点拉取，再点一次                                                           | 没有修改：分支一并快进，新版本的标识、作者、说明与云端一致，↑N 仍为 0，第二次拉取不产生任何新版本。也有修改：主干照常落地，本机与云端的分支都不被覆盖；提示写明两边各有对方没有的版本，顶栏「需要处理」加 1，第二次拉取不重复计数       | ⬜   |
| 6   | 分别处于：↓0；实时连接中断期间主干前进了 2 个版本，随后连接恢复或页面回到前台；设备离线                      | 点拉取；只观察；点拉取                                                     | ↓0：执行一次检查，提示「已是最新」并更新上次检查时间，本机数据不变。恢复或回到前台：不需操作，↓N 重算为 2。离线：入口停用并写明原因，徽标保留上次的数值并标明上次检查时间                                                               | ⬜   |
| 7   | 分别处于：表单有未保存输入；拉取途中断网，或本机拒绝导入                                                     | 点拉取；联网后再点拉取                                                     | 未保存输入：被拦下并把焦点移到该表单，输入、列表与 ↓N 不变。中途失败：仍停在拉取前的位置（主干或同一条分支），已保存的修改不丢，已落地的版本不回退，↓N 显示剩余数量并提示原因；再次拉取只补齐剩余版本，每个版本只落地一次               | ⬜   |
| 8   | 只读成员的有效会话；另有一个已被移出空间的账号                                                               | 只读成员点拉取；被移出的账号绕过界面直接调用版本下发与待拉取计数的读取函数 | 只读成员拉取成功并看到新数据，过程不产生任何修改，↑N 仍为 0。被移出账号的调用不返回任何版本、计数或分支头                                                                                                                               | ⬜   |
| 9   | 三端（Angular / React / Vue），两个账号                                                                      | 运行同一份拉取用例                                                         | 结果一致；三端界面都不再出现「刷新团队状态」按钮                                                                                                                                                                                        | ⬜   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据：尚未实现。交付时按 AC 编号补测试文件与复验命令，三端各有同层证据。

## 技术笔记

未带前缀的路径相对协作包源码 `rxdb-admin-template/packages/collaboration/src/`；以 `packages/`、`apps/`、`rxdb-admin-template/` 开头的是仓库根路径。

- **↓N 的口径（C07）**：主干部分是云端主干头沿第一父链回到本机主干镜像头经过的版本数（被合并进来的分支版本不单独计数）；分支部分只在当前分支已登记时有，是云端分支头回到本机记录的已确认头（`client/task-ledger.ts` 的 `TaskEntry.remoteHead`）经过的版本数。两部分相加，不按作者排除。主干镜像只经导入前进，本机主干头一定在云端主干的第一父链上（服务端合并版本以当时的主干头为第一父，见 `server/governance.ts`）。
- **服务端：新增只读读取函数**（一份新迁移）。写法与 `rxdb-admin-template/supabase/migrations/202611180002_exchange_commits.sql` 的 `admin_commit_exchange()` 相同：`STABLE`、`SECURITY DEFINER`、`admin_private.can_read()` 判定、不可读返回 NULL、只授权给 `authenticated`、只读不加锁。入参是空间、本机主干头、可选的分支标识与本机已知的分支头；返回云端主干头、主干新版本总数与最近至多 100 个版本的元数据（标识、作者、说明、时间）、分支的云端头与新版本数、分支落后主干的版本数（主干头回到分支起点）。现有的 `admin_commit_history()` 每次最多 100 个且不给总数，`reader.ts` 的 `version()` 只给主干头，凑不出总数。成本只与新版本数有关（沿用 ADMIN-US-218 的有界成本）。分支落后数同时供 ADMIN-US-249 的芯片与 ADMIN-US-229 AC#4 使用，元数据列表供 ADMIN-US-231 的待拉取清单使用。新迁移按 ADMIN-US-217 的要求登记进 `rxdb-admin-template/deploy/migrations.json`。
- **重算时机**：`client/controller.ts` 的 `applySignals()` 处理到 `shared` 或 `tasks` 类通知之后；`onFeedStatus()` 恢复订阅后的 `catchUp()`；`reconnect()`；页面回到可见（`visibilitychange`，新增）；每次命令与每轮推拉之后。每次重算记下时间，作为「上次检查时间」。计数与时间由 ADMIN-US-227 的内核持有，本故事提供读取函数与这些调用点。
- **拉取的步骤**（新增在 `client/team-tasks.ts`；现有的 `pull()`、`importPage()`、`fastForward()`、`branchAt()` 直接复用）：
  1. 检查未保存输入；取 ADMIN-US-250 的跨标签页锁并起遮罩。
  2. 重读空间元数据（现 `refresh()`），取代旧的「刷新团队状态」（`client/chrome.ts`）。
  3. 记下当前分支，`switchBranch(sharedBranchId)`。此时 `status().entryCount` 必须为 0；不为 0 说明主干镜像被写入，停止并交给 ADMIN-US-236。`pull()` 逐页导入主干：每页一个事务，分页只在第一父链的版本处断开，中途失败时主干镜像停在一个完整的版本上。失败后对已导入的部分照常执行第 4 步落地，再报告剩余数量；下次以主干镜像的头为已知头续拉。平台拒绝导入（返回值，零写入）时不落地，直接切回并提示。
  4. 按当前分支的情况落地（见下一条）。
  5. 当前分支已登记且云端分支头有变化：本机该分支干净、没有未上传的版本时按现有 `fastForward()` 导入；否则不导入，记一条分叉条目。
  6. `versionManager.resetSessionState()`：导入在撤销栈上是一步，撤销它会把拉取到的版本变成我的未推送修改。然后释放锁、重算计数、轮次号加一、给出结果摘要。
- **三种落地方式**：
  - 跟上：分支未登记、没有修改。在新的主干头 `createBranchFromCommit()` 建新的常驻子分支并切过去，旧子分支随 ADMIN-US-249 的重建规则清理。
  - 自动带入：分支未登记、有修改、没有已存成的版本。取分支起点、分支当前内容、最新主干三方在「我改过的记录与主干新版本改过的记录」上的取值，用 `records.ts` 的 `mergeRecords()` 判定（客户端已在 `client/pr-view.ts` 用同一个函数，系统字段判定用 `systemFieldOf()`）。没有冲突时在新的主干头建分支、切过去、重放我的净变更（新增、按字段修改、删除），成功后把分支名与本机记录转给新分支。重放任一步失败（例如被唯一约束拒绝）就删除新分支、切回原分支，按常驻提示处理；原分支在成功之前不动。
  - 常驻提示：其余情况（已登记、有已存成未上传的版本、有冲突）。切回原分支，不改任何内容。提示里的 N 是分支落后主干的版本数，与芯片同源。阶段 4 起提示上增加「更新分支」（ADMIN-US-256）。
- 重放需要团队库新增按变更写入的入口：`client/team-database.ts` 的 `writeRecords()` 今天只会按给定标识新增（`instantiate()` 加 `saveMany()`），不会按字段修改与删除。这个入口与 ADMIN-US-229 的超限分批共用。
- 「拉取到的变化不能记成拉取者的版本」：平台保证导入前后工作树干净、导入的变化不进工作树，所以 AC#2、AC#5、AC#8 断言 ↑N 不变；自动带入重放出来的只有我自己的修改。
- 结果摘要的数据来自本次导入的交换记录本身（`message`、`authorId`、`createdAt` 与各变更的实体和记录标识），作者显示名用成员列表（`client/format.ts` 的 `personName()`）。「查看本次更新」把这些记录标识交给实体页，实体页用三端 EntityList 都有的 `fixedQuery` 入参筛选，由 ADMIN-US-238 接入。
- 分叉条目在阶段 1 就会产生，早于 ADMIN-US-232：条目存进本机记录（刷新后仍在），顶栏状态标识按它计数；处置动作由 ADMIN-US-232 提供，此前沿用现有的「另存为新分支」（`client/controller.ts` 的 `fork()`）。
- 需在 ADMIN-US-226 验证：重放结果与服务端生成的合并预览逐字一致（删除与修改交叉、唯一键、关联记录）；万级数据下「切到主干镜像、导入、重建或重放、切回」的延迟；双标签页共用主检出位时的切换。第一项不通过时「自动带入」不交付，该情形并入「常驻提示」，AC#3 标有保留并由产品负责人确认。
- 旧实现的去向：`client/controller.ts` 的 `fetchRemote()` 删除（「拉取远端版本」按钮的下线在 ADMIN-US-229 AC#9 验收）；`fastForward()` 里「已另存之后从云端头另起分支」的逻辑保留给 ADMIN-US-232。提示语「实时连接暂不可用，可刷新团队状态」（`client/controller.ts` 的 `realtimeUnavailable`）改为指向拉取。
- **三端对称**：拉取动作、结果提示与常驻提示是协作包里的一份原生 DOM，挂到 ADMIN-US-227 的顶栏同步组与 ADMIN-US-249 的上下文条，三端不各写一份。拉取按钮与徽标沿用 dev-rxdb-supabase 的 testid `sync-pull`、`sync-pullable-count`（`apps/dev-rxdb-supabase/src/app/app-header.ts`）；结果提示与常驻提示的 testid 登记进 ADMIN-US-227 的契约。文案进 `messages.ts` 的词条目录。

## 实现文件

- `rxdb-admin-template/packages/collaboration/src/client/team-tasks.ts` —— 新增拉取主干与三种落地；复用 `pull()`、`importPage()`、`fastForward()`、`branchAt()`
- `rxdb-admin-template/packages/collaboration/src/client/controller.ts` —— 删除 `fetchRemote()`；在 `applySignals()`、`catchUp()`、`reconnect()` 之后触发 ↓N 重算；`realtimeUnavailable` 文案改指拉取
- `rxdb-admin-template/packages/collaboration/src/client/team-database.ts` —— `TeamDatabase` 增加按变更重放（新增、按字段修改、删除）的写入口
- `rxdb-admin-template/packages/collaboration/src/client/task-ledger.ts` —— 本机记录增加分叉条目与自动带入后的分支改指
- `rxdb-admin-template/packages/collaboration/src/client/chrome.ts` —— 删除「刷新团队状态」按钮
- `rxdb-admin-template/packages/collaboration/src/client/pull-landing.ts`（新增）—— 三种落地方式的判定与重放，纯逻辑可单测
- `rxdb-admin-template/packages/collaboration/src/client/pull-view.ts`（新增）—— 拉取结果提示与常驻提示的原生 DOM
- `rxdb-admin-template/packages/collaboration/src/records.ts` —— `mergeRecords()` 原样复用，不改规则
- `rxdb-admin-template/packages/collaboration/src/reader.ts` —— 新读取函数的调用与结果解析
- `rxdb-admin-template/supabase/migrations/`（新增一份迁移）—— 待拉取计数与分支落后数的只读读取函数及授权
- `rxdb-admin-template/deploy/migrations.json` —— 登记新迁移的回滚说明
- `rxdb-admin-template/packages/collaboration/src/messages.ts` —— 结果提示、常驻提示、「已是最新」与停用原因的词条
- `rxdb-admin-template/packages/collaboration/src/server/read-projections.integration.spec.ts` —— 新读取函数的可见性矩阵：成员、只读成员、被移出成员、跨空间
- `rxdb-admin-template/packages/collaboration/src/client/team-exchange.integration.spec.ts` —— 真实服务端上的拉取、三种落地与分叉
- `rxdb-admin-template/packages/collaboration/src/client/team-tasks.spec.ts` —— 中途失败续拉、落地方式判定、重放失败回退
- `rxdb-admin-template/packages/collaboration/e2e/collaboration.spec.ts` —— 「跨设备续作」「Realtime 断开恢复」等用例改到顶栏拉取，补两账号的拉取可见用例

## References

- [同步、空间与分支体验重做：方案与实施计划](../../plans/sync-workbench-redesign-tasks.md)
- [协作共享契约](../../collaboration-contract.md)：C07 与 C02 的修订
- [决策 D-14～D-24](../../decisions.md#d-14单一数据通道)：D-15、D-16、D-20
- [ADMIN-EPIC-006](../../epics/ADMIN-EPIC-006.md)
- 前置：[ADMIN-US-227 同步工作台内核、三端同名绑定与顶栏同步组](ADMIN-US-227-sync-workbench-kernel-bindings-header.md)
- 前置：[ADMIN-US-249 工作分支：保存即有分支与顶栏分支芯片](ADMIN-US-249-working-branch-and-branch-chip.md)
- 前置：[ADMIN-US-250 本机一致性保护：多标签页、切换与导入期间不写错分支、撤销边界](ADMIN-US-250-local-consistency-multi-tab-undo-boundary.md)
- 前置：[ADMIN-US-206 草稿云同步、跨设备续作与离线恢复](ADMIN-US-206-draft-sync-offline-recovery.md)
- 前置：[ADMIN-US-219 协作读取、实时与身份校验改用 Supabase 原生能力](ADMIN-US-219-supabase-native-read-realtime.md)
- 同批：[ADMIN-US-229 顶栏显式推送](ADMIN-US-229-explicit-push.md)（重放写入口共用，旧按钮下线）
- 同批：[ADMIN-US-238 团队空间的实体页](ADMIN-US-238-team-space-entity-pages.md)（「查看本次更新」的筛选、未保存输入的定位）
- 旧故事：[ADMIN-US-221 团队任务草稿落在 RxDB 工作树](ADMIN-US-221-task-drafts-on-working-tree.md)、[ADMIN-US-218 差量提交与有界命令成本](ADMIN-US-218-delta-commits-bounded-cost.md)
- 后续：[ADMIN-US-231 同步中心](ADMIN-US-231-sync-center.md)、[ADMIN-US-232 需要处理：分叉、结果不确定与会话过期](ADMIN-US-232-needs-attention-divergence-uncertain-session.md)、[ADMIN-US-235 合并之后的本机落地](ADMIN-US-235-after-merge-local-landing.md)、[ADMIN-US-236 本机副本自检与修复](ADMIN-US-236-local-copy-self-check-repair.md)、[ADMIN-US-256 更新分支：把主干新版本并进仅在此设备或未送审的分支](ADMIN-US-256-update-branch-local-or-unreviewed.md)
- 验证：[ADMIN-US-226 阶段 0 技术验证与平台缺口立项](ADMIN-US-226-tech-validation-platform-gap-stories.md)
- 平台能力：[US-319 导入远端提交：保留提交身份并快进分支头](../../../../requirements/stories/collaboration/US-319-remote-commit-import.md)
- 平台能力：[US-306 工作树与提交操作](../../../../requirements/stories/collaboration/US-306-working-tree-commits.md)
- 相关平台能力：[US-314 可写检出位与从提交建分支：对齐 GitHub Desktop 3.6 的 worktree](../../../../requirements/stories/collaboration/US-314-writable-worktrees.md)（只用其中的 `createBranchFromCommit()`）
