---
id: ADMIN-US-253
title: 分支管理：列表、改名、归档、恢复与删除
status: Backlog
priority: High
epic: ADMIN-EPIC-008
created: 2026-11-29
updated: 2026-11-29
tags: [admin, branch, management, archive, collaboration]
dependsOn: [ADMIN-US-249, ADMIN-US-230]
capabilities: [rxdb:US-306, rxdb:US-312]
---

# 用户故事：分支管理：列表、改名、归档、恢复与删除

## 作为/我想要/以便

**作为** 在团队空间里同时有几条分支的编辑者
**我想要** 在「分支」页看全我的每条分支到了哪一步，并能改名、归档、恢复和删除
**以便** 做完或不要的分支收得起来、删得掉，又不会误丢还没推送的修改

## 背景

- 交付阶段：阶段 5，顺序与出口见[计划](../../plans/sync-workbench-redesign-tasks.md#分阶段交付)；归属 [ADMIN-EPIC-008](../../epics/ADMIN-EPIC-008.md)。[ADMIN-US-254](ADMIN-US-254-team-branches-transfer.md)、[ADMIN-US-257](ADMIN-US-257-succeed-reviewed-branch-with-trace.md)、[ADMIN-US-260](ADMIN-US-260-worktree-parallel-editing-management.md) 以本故事为前置。本故事没有承接的旧验收。
- 现状（界面）：分支今天叫「任务」，只能新建和打开。协作包（`rxdb-admin-template/packages/collaboration/src/`，本节路径同此前缀）的 `client/workspace-view.ts` 的 `tasksPanel()` 把本人的任务按新旧列成一串按钮，没有状态、时间、领先与落后，也没有任何整理入口；做完或作废的任务一直留在列表里，多了只能翻「加载更早的任务」（每窗 50 条，`client/controller.ts` 的 `teamWindowSize`）。[ADMIN-US-249](ADMIN-US-249-working-branch-and-branch-chip.md) 把这块面板换成顶栏分支芯片与下拉，并让仅在此设备的分支可以改名；已推送的分支仍改不了名，已合并的分支在阶段 1 只能留在下拉的「已合并」分组里，没有一个能看全、能整理的页面。
- 现状（服务端）：任务行不可变，所以改不了名、归不了档、删不掉。`admin_private.tasks`（迁移 `202611170002_workspace_tables.sql`）只有名称、所有者、起点与另存来源，没有状态列与时间列；专用角色对它只有 `SELECT, INSERT`（`202611180001_service_role.sql`）；引擎写回时（`server/state-changes.ts` 的 `taskChanges()`）任务行除头以外的任何字段变化都按内部错误抛出，行消失同样报错；命令清单（`server/input.ts` 的 `shapes`）里没有改名、归档、删除。
- 规则依据：[共享契约的下一版规则](../../collaboration-contract.md#下一版规则)中的 C09（六个状态、允许的转换、改名归档恢复删除的权限与审计、版本只增不删）与 C08 的功能权限表（管理自己的分支需要 edit）；[D-14～D-24](../../decisions.md#d-14单一数据通道) 中的 D-16（任务升格为分支）、D-20（任务表只追加不变）、D-24（已推送的分支对成员可读）。本故事交付 C09 里的改名、归档、恢复、删除与合并后自动归档。
- 与相邻故事的分工：本故事交付后顶栏下拉只列进行中的分支，ADMIN-US-249 在阶段 1 保留的「已合并」分组下线，已归档、已合并、已删除的分支只在分支页出现。合并之后本机怎样回到主干归 [ADMIN-US-235](ADMIN-US-235-after-merge-local-landing.md)，本故事接手已合并分支的归档与本机副本清理。[ADMIN-US-227](ADMIN-US-227-sync-workbench-kernel-bindings-header.md) 停用原因表里的 `branch-closed`，「已归档」这一种由本故事给出浏览器证据。
- 部署影响：新增一张可改写的表，[ADMIN-US-220](ADMIN-US-220-supabase-only-deployment.md) AC#4 的专用角色权限清单与 [ADMIN-US-217](ADMIN-US-217-production-deployment-operations.md) 的迁移幂等、结构导出比对随本故事复验。

## 范围边界

### In Scope

- 「分支」页：侧栏「协作」分组下的菜单项与空间路由下的地址 `/s/:空间标识/branches`；顶栏分支下拉底部的「管理分支…」通到同一页
- 「我的分支」分区：名称、状态、未推送项数、领先与落后的版本数、最近推送时间、关联的变更请求；用文字标出当前所在的分支
- 「已归档」分区：我归档的分支，以及已合并、已被接替的分支；只读，已推送的版本与逐字段改动可展开查看
- 改名：已推送的分支经服务端命令，其他成员不刷新即看到新名称；仅在此设备的分支沿用 ADMIN-US-249 的本机改名，分支页提供同一个动作
- 归档与恢复；恢复后回到归档前的状态
- 合并后自动归档（含升级前已合并的存量分支），以及已合并分支在本机的副本清理
- 删除（软删除）：确认框写明将丢失的未推送项数；云端已接受的版本与审计保留
- 不能归档或删除时入口停用并写明原因与出路
- 我正在用的分支被我在另一台设备归档或删除时，这台设备的呈现与出路
- 离线：仅在此设备的分支照常管理；云端入口停用并写明原因
- 服务端：分支可变状态表、改名、归档、恢复、删除四条命令、读取投影与列表读取

### Out of Scope

- 同事的分支、移交、成员离开后遗留分支的处置（[ADMIN-US-254](ADMIN-US-254-team-branches-transfer.md)）
- 「工作树」分区，以及「被额外工作树持有的分支不能归档或删除」的判定与呈现（[ADMIN-US-260](ADMIN-US-260-worktree-parallel-editing-management.md)）
- 更新分支与接替（[ADMIN-US-256](ADMIN-US-256-update-branch-local-or-unreviewed.md)、[ADMIN-US-257](ADMIN-US-257-succeed-reviewed-branch-with-trace.md)）；「已被接替」的分支在本故事里只是已归档分区的只读行
- 版本时间线、任意两个版本的对比、恢复到某个版本（[ADMIN-US-258](ADMIN-US-258-version-history-compare-restore.md)）
- 合并后回到主干、未推送修改的搬迁（ADMIN-US-235）；新建与切换分支（ADMIN-US-249）
- 「需要处理」的条目框架与分叉处置（[ADMIN-US-232](ADMIN-US-232-needs-attention-divergence-uncertain-session.md)）；本故事只新增一种条目
- 审计条目的可读文案与筛选（[ADMIN-US-259](ADMIN-US-259-space-audit-log.md)）；本故事只保证每次改名、归档、恢复、删除各留一条审计
- 直接推送产生的隐式分支的保留期（[ADMIN-US-248](ADMIN-US-248-space-scale-quota-retention.md)）；本故事只保证它们不出现在分支页
- 删除已合并或已被接替的分支：不提供，它们是主干历史的来源，只读留档（C09）
- 撤销删除、永久清除云端版本：不提供（C09：版本只增不删）
- 非当前分支的未推送修改逐条预览：不在本轮，只显示项数，原因见技术笔记
- 批量操作、按名称搜索、自定义排序：不在本轮

### 前置的平台能力

- 已有并直接使用：history 插件的 `versionManager.removeBranch()`（[US-308](../../../../requirements/stories/collaboration/US-308-branch-isolation-conflict.md)：同一事务删掉分支引用、工作树与该分支的变更，不删不可变的版本）与 `switchBranch()`；`workingTree.status()`（[US-306](../../../../requirements/stories/collaboration/US-306-working-tree-commits.md)）。
- 缺口「工作树变更流与分支汇总」（计划的平台缺口表）：平台没有不切换就读取另一条分支未提交改动的入口，也没有全部分支的汇总。平台交付前，各分支的未推送项数取内核在离开该分支时记下的值（ADMIN-US-249），领先与落后由产品服务端读取函数返回。

## 验收标准

| #   | 前置条件                                                                                                                                                      | 操作                                                                                                                                           | 预期结果                                                                                                                                                                                                                                                                                                                    | 状态 |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| 1   | 我是编辑者，名下有三条分支：A 仅在此设备、有 3 项未推送修改；B 已推送 2 个版本，之后主干又前进了 1 个版本；C 审核中。空间里另有同事的分支与直接推送产生的记录 | 从侧栏进入「分支」页；再从顶栏分支下拉点「管理分支…」                                                                                          | 两个入口到同一页。「我的分支」恰好三行、新的在上，每行有名称、状态、未推送项数、领先与落后的版本数、最近推送时间、关联的变更请求：A 为「仅在此设备 · 未推送 3」，没有领先、落后与推送时间；B 为「已推送 · 领先 2 · 落后 1」；C 为「审核中」，变更请求可点进。当前所在的分支有文字标记。同事的分支与隐式分支不在这个分区     | ⬜   |
| 2   | A 仅在此设备；B 已推送并关联一条变更请求；我在同一空间开着第二个标签页；另一名成员停在这条变更请求的页面                                                      | 在分支页把 A、B 各改一次名；再把 B 改成只有空格的名称，以及与 A 相同的名称                                                                     | A：芯片、下拉与分支页立即显示新名称，不发云端请求，刷新后仍是新名称；第二个标签页不刷新即显示新名称。B：本机立即生效，另一名成员不刷新即看到来源分支的新名称；B 的状态、所有者、版本与变更请求不变，审计多一条改名记录，带原名称与新名称。空白与重名都被拒并写明原因，名称不变                                              | ⬜   |
| 3   | B 已推送，不是当前分支；A 是当前所在的分支；C 审核中                                                                                                          | 归档 B，查看芯片下拉与两个分区；再恢复 B；分别对 A、C 尝试归档                                                                                 | 归档后 B 从芯片下拉与「我的分支」消失，出现在「已归档」，没有切换与推送入口，已推送的版本与逐字段改动可展开查看；另一名成员不刷新即看到它已归档。恢复后回到「我的分支」，状态仍是「已推送」，可切换并继续推送。A、C 的归档入口停用但可聚焦，读屏读出原因与出路：先切到别的分支；先撤回变更请求                              | ⬜   |
| 4   | C 的变更请求已被合并；我名下另有一条升级前就已合并的存量分支 D，以及一条更新分支后被接替的原分支 E                                                            | 我拉取并回到主干后查看分支页与芯片下拉；再绕过界面，以我的有效会话对 C 直接调用改名、恢复与删除命令                                            | C、D、E 都在「已归档」：C、D 的状态显示「已合并」，E 显示「已被接替」；三者都没有改名、恢复、删除与切换入口，各自的版本与逐字段改动可展开查看；芯片下拉不再列出它们。三条命令都被服务端拒绝，C 的名称与状态不变                                                                                                             | ⬜   |
| 5   | A 仅在此设备、有 3 项未推送修改；B 已推送，此设备另有 2 项未推送修改；两者都不是当前分支；C 审核中                                                            | 删除 A：先取消一次，再确认；删除 B 并确认；对 C 与当前所在的分支尝试删除；再绕过界面对 C 直接调用删除命令                                      | 确认框写明分支名与将丢失的未推送项数（A 为 3 项，B 为 2 项），B 另写明云端已有的版本会保留。取消后零变化。确认后 A、B 从全部分区与芯片下拉消失，另一名成员不刷新也不再看到 B；云端仍保有 B 的全部版本（按分支标识读取版本照常返回），审计多一条删除记录。C 与当前分支的删除入口停用并写明原因；直接调用被服务端拒绝，C 不变 | ⬜   |
| 6   | 设备离线；随后联网，但下一次改名请求的响应丢失                                                                                                                | 离线时对仅在此设备的分支依次改名、归档、恢复、删除，对已推送的分支逐一聚焦同样四个入口；联网后给已推送的分支改名，响应丢失后重试               | 离线时仅在此设备的分支四个动作都成功，刷新后结果仍在；已推送分支的四个入口保留、可聚焦，读屏读出需要联网，不发出云端请求，也不留下待确认请求。响应丢失后界面不显示成功；重试后云端名称只变化一次，审计只有一条改名记录                                                                                                      | ⬜   |
| 7   | 同一账号有两台设备；设备一停在已推送的分支 B 上，另有 2 项未推送修改，并开着同一空间的第二个标签页                                                            | 在设备二依次归档 B、恢复 B、删除 B，每一步后观察设备一的两个标签页，都不刷新；最后在设备一绕过界面向 B 上传                                    | 归档后设备一仍停在 B，2 项修改都在；芯片标明「已归档」，推送停用并写明原因，给出去分支页恢复的入口。恢复后推送重新可用。删除后修改仍在，「需要处理」新增一条，写明分支名与 2 项修改，出路为「另存为新分支」与「放弃修改」；上传被服务端拒绝。两个标签页的状态与条目数始终相同                                               | ⬜   |
| 8   | 一名只读成员；一名不是所有者的编辑者；一名管理员；另有一名编辑者名下有已推送的分支，随后被改为只读成员                                                        | 只读成员打开分支页；前三人各自绕过界面，以有效会话对我的已推送分支直接调用改名、归档、恢复、删除命令；被降权的成员对自己的分支调用同样四条命令 | 只读成员能打开页面，没有任何管理入口。所有命令都被服务端拒绝：非所有者一律被拒，管理员也不例外；所有者失去编辑权后同样被拒。分支的名称、状态与审计没有变化                                                                                                                                                                  | ⬜   |
| 9   | 三端（Angular / React / Vue），两个账号                                                                                                                       | 运行同一份分支管理用例                                                                                                                         | 分区、列、状态词、停用原因、testid 与结果一致；任一端缺入口即失败                                                                                                                                                                                                                                                           | ⬜   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据：尚未实现。交付时按 AC 编号补测试文件与复验命令，三端各有同层证据。

## 技术笔记

未带前缀的路径相对协作包源码 `rxdb-admin-template/packages/collaboration/src/`；以 `packages/`、`apps/`、`rxdb-admin-template/` 开头的是仓库根路径。服务端代码里分支仍叫 task，命令名沿用这个前缀，界面只出现「分支」。

- **状态怎样得出（C09）**。在 ADMIN-US-249 的状态推导（`client/branch-state.ts`）上加入已归档与已被接替。六个状态由本机记录、云端登记、变更请求、归档标记与接替关系现算，不单独存一列：本机记录里有、云端没有登记的是「仅在此设备」；云端已登记、没有进行中的变更请求是「已推送」；有草稿或待审核的变更请求是「审核中」；名下有已合并的变更请求是「已合并」；归档标记是「已归档」；接替关系（ADMIN-US-256、ADMIN-US-257 登记）是「已被接替」。「已合并」不写任何标记，因此升级前已合并的存量分支不需要数据迁移，交付当天就出现在「已归档」。「领先 n」是云端分支头回到分支起点经过的版本数，「落后 n」是云端主干头沿第一父链回到分支起点经过的版本数（C07）。
- **服务端：可变状态另起一张表，任务表保持只追加**（一份新迁移）。新表按分支一行：当前名称、当前所有者、归档时间、删除时间、状态修订号、最后变更时间与操作者。专用角色授 `SELECT, INSERT, UPDATE`，不授 `DELETE`；开启行级安全，只建 `admin_collaboration_service` 策略（`202611180001_service_role.sql` 的循环只覆盖它列出的表，新表要在自己的迁移里建）；`anon`、`authenticated` 没有任何权限。迁移为每条存量任务回填一行（名称与所有者取自任务行，`ON CONFLICT DO NOTHING`），全部语句可重复执行。`admin_private.tasks` 的授权与列不动，其中的名称与所有者此后只表示登记时的值。新迁移登记进 `rxdb-admin-template/deploy/migrations.json`；回滚说明要写明：函数回到上一版后，旧引擎不读状态表，已归档、已删除的分支会重新接受上传。
- **读取面**。`public.admin_tasks`（`202611170004_supabase_native.sql`，`security_barrier` 视图）的名称与所有者改从状态表取，并在末尾追加归档时间、删除时间与状态修订号；可见条件仍只有 `can_read`。已删除的行照常返回：历史与审计按标识读名称时要用，列表查询自己过滤。另加一个只读读取函数，写法同 `202611180002_exchange_commits.sql` 的 `admin_commit_exchange()`（`STABLE`、`SECURITY DEFINER`、`can_read` 判定、不可读返回 NULL、只授权给 `authenticated`）：入参是空间与一批分支标识（每次不超过 50 个），返回每条分支的领先数、落后数、云端分支头版本的时间、名下最近一条变更请求的标识、标题与状态；两个计数各自数到 100 为止，界面显示「99+」。最近推送时间取云端分支头版本的时间（推送把修改存成版本并上传是同一个动作），不为它新增列。
- **服务端：四条命令**。`server/input.ts` 的 `shapes` 与 `model.ts` 的 `Command` 增加改名、归档、恢复、删除，各带分支标识与预期的状态修订号，改名另带名称（服务端校验同 `task` 命令的 `label`：去掉首尾空白后非空、不超过 10000 个字符；「不与我已有的分支重名」沿用 ADMIN-US-249 的规则在本机判定，服务端看不到仅在此设备的分支）。裁决写在 `server/tasks.ts`：全部要求 `editTask()`（有 `edit` 且是当前所有者）；已删除、已合并、已被接替的分支一律拒绝；归档与删除还要求名下没有草稿或待审核的变更请求；恢复只对已归档的分支有效。修订号不符按 `stale` 拒绝。`upload`、`pr`、`pr_state` 的重开对已归档或已删除的分支按 `state` 拒绝；`fork` 不因原分支已归档或已删除而拒绝（AC#7 的「另存为新分支」走它）。
- **写回、广播与审计**。`server/state-changes.ts` 的 `taskChanges()` 今天只放行头的变化：改为把名称、所有者、归档、删除与修订号归入一组新的状态变化，起点与另存来源变化仍按内部错误处理。`server/pg-workspace.ts` 的 `task()` 连同状态行一起读，写回时按修订号比较交换。`server/signal.ts` 的 `broadcastOf()` 在状态有变化时标 `tasks` 类，其他成员靠现有的 `applySignals()` 重读，不新增广播类别。每条命令已由 `server/engine.ts` 的 `execute()` 写一条审计；本故事让命令结果带上变更前后的值（名称、是否归档），审计因此自足，不另建变更日志表。
- **锁顺序**。治理行加共享锁 → 任务引用行 `FOR UPDATE` → 读该任务名下的变更请求 → 状态行。与 `pr` 命令相同（`server/scope.ts` 的 `gatherers.pr`）：建变更请求与重开都先锁任务引用，「归档或删除时没有进行中的变更请求」因此不会被并发打破。
- **本机一侧**。仅在此设备的分支不经服务端：名称与归档时间记在本机记录（`client/task-ledger.ts`）。删除调用 `versionManager.removeBranch()`，经 ADMIN-US-249 给 `client/team-database.ts` 的 `TeamDatabase` 补上的删除出口。平台拒绝删除主干镜像、当前激活的分支、被可写检出位持有的分支与有子分支的分支：前两种界面已先停用，第三种归 ADMIN-US-260；「有子分支」出现在这条分支曾被另存出新分支时（`TeamTasks.adoptFork()` 从原分支的头建新分支），此时只在本机记录里标记删除、不再列出，分支行留到子分支消失后再删。已合并、已删除的分支在此设备没有未推送修改时，本机副本用同一个入口清掉；有未推送修改的已合并分支先由 ADMIN-US-235 搬走。
- **别的设备上的归档与删除**。服务端不知道一条分支正被哪台设备使用，所以「当前所在的分支不能归档或删除」只能由发起的那台设备判定。别的设备靠 `tasks` 类通知与重连后的重读得知：归档时把停用原因 `branch-closed` 置为「已归档」并给出恢复入口；删除且此设备还有未推送修改时，派生一条「需要处理」（新类型，登记进 ADMIN-US-232 的 `client/attention.ts`），出路为「另存为新分支」（现有的 `fork` 命令）与「放弃修改」；没有未推送修改时直接清掉本机副本。当前位置不被强制切走（C07）。
- **不用 `compareBranches()` 预览非当前分支的未推送修改**。平台 `versionManager.compareBranches()`（[US-312](../../../../requirements/stories/collaboration/US-312-branch-compare-merge-preview.md)）对比的是两条分支此刻的状态；拿主干镜像与一条落后的分支相比，结果里会混进主干此后的变化，只有落后数为 0 时才等于这条分支自己的改动。本故事对非当前分支只显示未推送项数，逐条内容在切到它之后由同步中心呈现（ADMIN-US-231）；已推送的部分读云端，与 ADMIN-US-254 的「查看改动」共用同一段推导（`derive.ts` 新增的分支净改动，由先交付的故事实现）。
- **结果不确定**。四条命令走 ADMIN-US-232 的待确认记录：带分支标识，但不属于会拦住同分支推送的类型；重试复用同一幂等键，服务端返回原回执（`server/engine.ts` 的 `receipt()`）。离线时内核先判在线，直接给出停用原因，不写待确认记录。
- **规模**。「我的分支」一次读 50 条（沿用 `teamWindowSize`），「已归档」按页加载更早的；每页的领先、落后与变更请求用上面的读取函数一次取回，不逐行发请求。成本只与页大小和封顶值有关（沿用 ADMIN-US-218 的有界成本）。
- **三端对称**。分支页是协作包里的一份原生 DOM（挂载函数约定同 `mountAccount()`：`translate`、`subscribeLanguage`，返回卸载函数），数据与命令经 ADMIN-US-227 的内核；三端各一个薄宿主页，路由段 `branches` 与菜单项加进 ADMIN-US-237 的路由清单，由它的对称性用例覆盖。testid：页面 `branches-page`，分区 `branches-mine`、`branches-archived`，行 `branch-row`（带 `data-branch-id` 与 `data-branch-state`，取值沿用 ADMIN-US-249 的 `local`、`pushed`、`in-review`、`merged`，新增 `archived`、`succeeded`），行内动作 `branch-row-rename`、`branch-row-archive`、`branch-row-restore`、`branch-row-delete`、`branch-row-changes`（`branch-rename` 已被下拉里的改名占用），下拉底部的入口 `branch-manage`；登记进 ADMIN-US-227 的契约。停用的入口用 `aria-disabled` 加原因，沿用 ADMIN-US-227 给 `client/elements.ts` 补的保留焦点的停用写法。文案进 `messages.ts` 的词条目录。
- **功能权限表**。在 [ADMIN-US-242](ADMIN-US-242-role-based-visibility.md) 的 `space-features.ts` 里登记：分支页的菜单与路由需要 `read`；改名、归档、恢复、删除四个入口需要 `edit`，无权时隐藏，各自对应上面的服务端命令并带负例标题（AC#8）。「是不是所有者」不是权限，由页面按行判定，不进这张表。
- 隐式分支的标记由 [ADMIN-US-261](ADMIN-US-261-direct-push-to-main.md) 在登记时写下，本故事的列表读取按它过滤；ADMIN-US-261 未交付时空间里没有这类分支，AC#1 的这一句不产生断言。

## 实现文件

- `rxdb-admin-template/supabase/migrations/`（新增一份迁移）—— 分支可变状态表、授权与行级策略、存量回填；改写 `admin_tasks`；新增分支概览读取函数
- `rxdb-admin-template/deploy/migrations.json` —— 登记新迁移的回滚说明
- `rxdb-admin-template/packages/collaboration/src/model.ts` —— `Task` 增加归档时间、删除时间与状态修订号；`Command` 增加四条命令；`Task` 的注释去掉「成员私有」
- `rxdb-admin-template/packages/collaboration/src/server/input.ts` —— 四条命令的字段校验
- `rxdb-admin-template/packages/collaboration/src/server/tasks.ts` —— 四条命令的裁决；`upload`、`pr`、`pr_state` 对已归档与已删除分支的拒绝
- `rxdb-admin-template/packages/collaboration/src/server/scope.ts` —— 四条命令的加载与加锁顺序
- `rxdb-admin-template/packages/collaboration/src/server/state-changes.ts` —— `taskChanges()` 放行可变状态的变化并单独交回
- `rxdb-admin-template/packages/collaboration/src/server/pg-workspace.ts` —— 状态行的读取与按修订号的写回
- `rxdb-admin-template/packages/collaboration/src/server/signal.ts` —— 状态变化标 `tasks` 类
- `rxdb-admin-template/packages/collaboration/src/server/memory.testing.ts` —— 内存存储同步支持状态行
- `rxdb-admin-template/packages/collaboration/src/rows.ts` —— 任务行映射带上新列
- `rxdb-admin-template/packages/collaboration/src/reader.ts` —— 分支列表（我的、已归档，分页）与分支概览的读取
- `rxdb-admin-template/packages/collaboration/src/derive.ts` —— 分支净改动：起点到云端分支头之间逐记录、逐字段的差异
- `rxdb-admin-template/packages/collaboration/src/client/branch-list.ts`（新增）—— 云端行与本机记录合成列表行、各动作的可用性与停用原因，纯逻辑可单测
- `rxdb-admin-template/packages/collaboration/src/client/branches-view.ts`（新增）—— 分支页的原生 DOM：两个分区、行内动作、改名与删除的对话框、查看改动面板
- `rxdb-admin-template/packages/collaboration/src/client/task-ledger.ts` —— 本机分支的归档时间、删除标记
- `rxdb-admin-template/packages/collaboration/src/client/team-tasks.ts` —— 本机分支的改名、归档、删除与副本清理
- `rxdb-admin-template/packages/collaboration/src/client/controller.ts` —— 四条命令的发起；`tasks` 类通知后重读分支状态
- `rxdb-admin-template/packages/collaboration/src/client/branch-state.ts`（ADMIN-US-249 新增）—— 状态推导加入已归档与已被接替
- `rxdb-admin-template/packages/collaboration/src/client/branch-chip.ts`（ADMIN-US-249 新增）—— 下拉去掉「已合并」分组、底部加「管理分支…」；当前分支被归档时芯片的状态
- `rxdb-admin-template/packages/collaboration/src/client/attention.ts`（ADMIN-US-232 新增）—— 登记「分支已在另一台设备删除」的条目类型
- `rxdb-admin-template/packages/collaboration/src/space-features.ts`（ADMIN-US-242 新增）—— 登记分支页与四个管理入口
- `rxdb-admin-template/packages/collaboration/src/messages.ts` —— 状态词、列名、确认框、停用原因与拒绝原因的词条
- `rxdb-admin-template/packages/collaboration/src/index.ts` —— 导出分支页的挂载函数
- `rxdb-admin-template/apps/react/src/app/pages/`、`rxdb-admin-template/apps/angular/src/app/pages/`、`rxdb-admin-template/apps/vue/src/app/pages/` —— 各新增一个分支页宿主（新增），写法同现有的 `collaboration-page`
- `rxdb-admin-template/apps/react/src/app/router.tsx`、`rxdb-admin-template/apps/angular/src/app/app.routes.ts`、`rxdb-admin-template/apps/vue/src/app/router.ts` —— 空间路由子树增加 `branches` 段
- `rxdb-admin-template/packages/collaboration/src/server/engine.spec.ts` —— 四条命令的授权、状态前置与幂等
- `rxdb-admin-template/packages/collaboration/src/server/split-state.spec.ts` —— 状态变化的写回，起点与另存来源仍不可变
- `rxdb-admin-template/packages/collaboration/src/server/repository.integration.spec.ts` —— 修订号比较交换；归档、删除与建变更请求并发时的裁决
- `rxdb-admin-template/packages/collaboration/src/server/service-role.integration.spec.ts` —— 任务表仍只追加；新表可改不可删；重跑迁移后权限逐项不变
- `rxdb-admin-template/packages/collaboration/src/server/read-projections.integration.spec.ts` —— `admin_tasks` 新列与概览读取函数的可见性：成员、只读成员、被移出成员、跨空间
- `rxdb-admin-template/packages/collaboration/src/client/team-tasks.spec.ts` —— 本机删除在有子分支时的处理、副本清理
- `rxdb-admin-template/packages/collaboration/e2e/shell/branch-management.spec.ts`（新增）—— 三端同一份浏览器用例；目录由 ADMIN-US-225 建立

## References

- [同步、空间与分支体验重做：方案与实施计划](../../plans/sync-workbench-redesign-tasks.md)
- [协作共享契约](../../collaboration-contract.md#下一版规则)：C09、C08 的功能权限表、C07 的计量
- [决策 D-14～D-24](../../decisions.md#d-14单一数据通道)：D-16、D-20、D-24
- [ADMIN-EPIC-008](../../epics/ADMIN-EPIC-008.md)
- 前置：[ADMIN-US-249 工作分支：保存即有分支与顶栏分支芯片](ADMIN-US-249-working-branch-and-branch-chip.md)
- 前置：[ADMIN-US-230 顶栏显式拉取：主干落地并立即可见](ADMIN-US-230-explicit-pull-visible.md)
- 相关：[ADMIN-US-227 同步工作台内核、三端同名绑定与顶栏同步组](ADMIN-US-227-sync-workbench-kernel-bindings-header.md)（内核、停用原因表、testid 契约）
- 相关：[ADMIN-US-232 需要处理：分叉、结果不确定与会话过期](ADMIN-US-232-needs-attention-divergence-uncertain-session.md)（条目框架、待确认记录）
- 相关：[ADMIN-US-235 合并之后的本机落地](ADMIN-US-235-after-merge-local-landing.md)、[ADMIN-US-237 空间切换器、空间路由与上下文恢复](ADMIN-US-237-space-switcher-routes-restore.md)（路由清单）、[ADMIN-US-251 升级不丢工作：存量任务、本机记录与待确认请求](ADMIN-US-251-upgrade-existing-tasks-ledger-pending.md)（存量已合并分支，对应 AC#4）
- 相关：[ADMIN-US-242 按角色显隐：菜单、路由、顶栏与页面入口同一口径](ADMIN-US-242-role-based-visibility.md)（功能权限表）、[ADMIN-US-261 直接推送到主干](ADMIN-US-261-direct-push-to-main.md)（隐式分支的标记）
- 在本故事之上：[ADMIN-US-254 团队分支：看见同事在改什么，并能移交](ADMIN-US-254-team-branches-transfer.md)、[ADMIN-US-257 接替已送审的分支并留痕](ADMIN-US-257-succeed-reviewed-branch-with-trace.md)、[ADMIN-US-260 工作树：为另一条分支开独立编辑位并集中管理](ADMIN-US-260-worktree-parallel-editing-management.md)
- 旧故事：[ADMIN-US-205 任务草稿与连续编辑](ADMIN-US-205-task-draft-continuous-editing.md)（任务列表的由来）、[ADMIN-US-218 差量提交与有界命令成本](ADMIN-US-218-delta-commits-bounded-cost.md)、[ADMIN-US-220 协作服务只部署 Supabase 即可运行](ADMIN-US-220-supabase-only-deployment.md)（AC#4 复验）、[ADMIN-US-217 协作服务生产部署与运维闭环](ADMIN-US-217-production-deployment-operations.md)（迁移幂等与结构导出复验）
- 平台能力：[US-306 工作树与提交操作](../../../../requirements/stories/collaboration/US-306-working-tree-commits.md)
- 平台能力：[US-312 不切换分支就对比两条分支、预览一次合并（含覆盖标注）](../../../../requirements/stories/collaboration/US-312-branch-compare-merge-preview.md)（使用边界见技术笔记）
- 相关平台能力：[US-308 分支隔离与跨 realm 冲突检测](../../../../requirements/stories/collaboration/US-308-branch-isolation-conflict.md)（`removeBranch()` 的删除范围）
