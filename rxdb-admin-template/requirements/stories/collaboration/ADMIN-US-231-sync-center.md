---
id: ADMIN-US-231
title: 同步中心
status: Backlog
priority: High
epic: ADMIN-EPIC-006
created: 2026-11-29
updated: 2026-11-29
tags: [admin, sync, sync-center, shell, collaboration]
dependsOn: [ADMIN-US-229, ADMIN-US-230]
capabilities: [rxdb:US-306, rxdb:US-320]
---

# 用户故事：同步中心

## 作为/我想要/以便

**作为** 空间成员（管理员、合并者、编辑者、审核者、只读成员都会用到）
**我想要** 在一个面板里看清我是谁、在哪条分支、会推什么、能拉什么、上次结果如何
**以便** 推拉之前可以自查，不必猜顶栏数字背后是哪些记录、哪些版本

## 背景

- 交付阶段：阶段 2，顺序与出口见[计划](../../plans/sync-workbench-redesign-tasks.md#分阶段交付)；归属 [ADMIN-EPIC-006](../../epics/ADMIN-EPIC-006.md)。承接的旧验收：无。「放弃修改」沿用 [ADMIN-US-221](ADMIN-US-221-task-drafts-on-working-tree.md) AC#3（保留）的行为，只换入口位置。
- 现状：Admin 没有汇总面板。推送前能看到的只有状态条上的计数（`task-view.ts` 的 `stateText()`：「有已保存未提交的改动（N 项）」）和一行版本信息，看不到改了哪些记录、哪些字段；云端有什么可拉没有清单；每次操作的结果只是一条可关闭的提示（`controller.ts` 的 `message`），刷新即失。
- 为什么要变：契约「下一版规则」的 C07 要求每个数字有单位、清单和上次检查时间，徽标数等于清单行数。[ADMIN-US-229](ADMIN-US-229-explicit-push.md)、[ADMIN-US-230](ADMIN-US-230-explicit-pull-visible.md) 把 ↑N、↓N 放进顶栏之后，需要一处能逐行核对这两个数。
- 对齐对象：dev-rxdb-supabase 的同步中心（`apps/dev-rxdb-supabase/src/app/sync-center.ts`）自上而下五块——当前本地库、整机待推待拉、推送会带上的修改、最近一次结果、被拒的推送；宽 768 像素以上是不挡页面的一栏，更窄是带遮罩的抽屉（`side-panel.ts`、`panel-frame.ts`）。Admin 沿用这套形态和开关的 testid，内容换成提交通道的口径（D-14、D-15）：↑ 按记录、↓ 按版本，「最近一次」扩成落盘的最近 20 轮，「被拒的推送」换成带出路的「需要处理」。
- 分工：数字与命令来自 [ADMIN-US-227](ADMIN-US-227-sync-workbench-kernel-bindings-header.md) 的内核；「需要处理」里的条目由 [ADMIN-US-232](ADMIN-US-232-needs-attention-divergence-uncertain-session.md)、[ADMIN-US-233](ADMIN-US-233-permission-change-feedback.md)、[ADMIN-US-235](ADMIN-US-235-after-merge-local-landing.md)、[ADMIN-US-236](ADMIN-US-236-local-copy-self-check-repair.md) 登记并处置，本故事只交付承载它们的区块。

## 范围边界

### In Scope

- 面板的两种形态：视口宽 1024 像素及以上时是内容区右侧的一栏，更窄时是带遮罩的抽屉；Esc、遮罩与关闭按钮都能关闭，焦点回到开关
- 「身份与位置」区块：账号、角色、空间、分支及其状态、在线状态、上次检查时间
- 「待推送」区块：按实体分组的记录清单、字段改前→改后、跳到记录、面板内的「推送」按钮，以及只在存在时出现的「上次未完成上传的版本」
- 「待拉取」区块：按版本的清单（主干与当前分支分组）、面板内的「拉取」按钮
- 「需要处理」区块的容器：标题与数量（等于开关上的数字）、空态、条目列表的挂载点
- 「最近活动」区块：本机最近 20 轮推送与拉取的落盘记录，只读
- 「放弃修改」：整体放弃当前分支已保存、尚未存成版本的修改
- 侧栏实体菜单上的未推送条数

### Out of Scope

- 需要处理条目的结构、条目卡片的呈现、产生与处置：结构、呈现与分叉、结果不确定归 [ADMIN-US-232](ADMIN-US-232-needs-attention-divergence-uncertain-session.md)，权限变化归 [ADMIN-US-233](ADMIN-US-233-permission-change-feedback.md)，合并后的搬迁归 [ADMIN-US-235](ADMIN-US-235-after-merge-local-landing.md)，本机副本异常归 [ADMIN-US-236](ADMIN-US-236-local-copy-self-check-repair.md)
- 「仅在此设备」标识、导出未推送修改、长期未推送提醒：归 [ADMIN-US-234](ADMIN-US-234-device-only-content-protection.md)
- 逐条放弃与勾选式部分推送：平台的放弃与存版本都作用于整棵工作树，不在本轮
- 直接推送空间里「已上传、尚未进入主干」的呈现：归 [ADMIN-US-261](ADMIN-US-261-direct-push-to-main.md)
- 跨空间汇总：同步中心只显示当前空间，各空间的数字在空间切换器（[ADMIN-US-237](ADMIN-US-237-space-switcher-routes-restore.md)）
- 行级未推送标记：依赖 EntityList 的行装饰位（平台缺口），不在本轮
- 本机数据路由下的同步中心：同步组在那里不出现（[ADMIN-US-227](ADMIN-US-227-sync-workbench-kernel-bindings-header.md)）

### 前置的平台能力

- 已有，可直接用：`workingTree.diff()`（当前头 ↔ 工作树，实体粒度可按游标分页，同一条记录多次保存折成一行）、`exportCommits()`、`discard()`（业务表逐行退回当前头），见平台 US-306、US-320。
- 平台缺口「工作树变更流与分支汇总」：没有按实体分组的未推送计数。平台交付前由内核在本机写入后聚合，做法见技术笔记。

## 验收标准

| #   | 前置条件                                                                                                | 操作                                                                        | 预期结果                                                                                                                                                                                                                                                                                                 | 状态 |
| --- | ------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| 1   | 编辑者与只读成员各自进入团队空间，视口宽 1280 像素                                                      | 点同步中心开关                                                              | 面板在内容区右侧占一栏，页面内容不被遮挡、仍可操作；自上而下为身份与位置、待推送、待拉取、需要处理、最近活动；身份与位置里的账号、角色、空间、分支与在线状态和顶栏一致；只读成员的待推送区是空态并写明「只读成员不能修改数据」，面板内的「推送」保留、可聚焦并读出同一原因，「放弃修改」只在有修改时出现 | ⬜   |
| 2   | 视口宽 768 像素，面板已关闭                                                                             | 点开关；用面板内的「拉取」完成一轮；按 Esc                                  | 面板以抽屉盖在页面上并带遮罩，读屏识别为对话框；面板内「拉取」「推送」与顶栏同名按钮是同一条命令、同一套停用原因；按 Esc 或点遮罩后关闭，焦点回到开关，开关的展开状态随之变化                                                                                                                            | ⬜   |
| 3   | 当前分支有 3 条已保存的修改：新增 1 条、修改 1 条（先后改了两个字段）、删除 1 条；另一次准备 150 条修改 | 打开面板查看待推送与侧栏；展开并点击修改的那一行；在另一个标签页再保存 1 条 | 按实体分组，一条记录一行，共 3 行，等于顶栏 ↑3 与侧栏各实体徽标之和；行上是记录显示名并标明新增、修改或删除；展开后逐字段显示字段标签与改前→改后；点新增或修改的行跳到该实体页并只筛出这条记录；另一个标签页保存后，本页不刷新即变为 4 行、↑4；150 条时首批只渲染 100 行并可继续载入，合计数仍是 150     | ⬜   |
| 4   | 一次推送已把修改存成版本，上传因网络中断没有完成                                                        | 打开面板；联网后点该区的「重试」                                            | 待推送下方出现「上次未完成上传的版本」，逐行列出版本说明、时间与项数，这些记录仍计入待推送清单与 ↑N；重试成功后该区消失，云端这条分支上每个版本只有一份；没有这类版本时该区不出现                                                                                                                        | ⬜   |
| 5   | 在线，当前没有修改；主干有 2 个新版本，当前分支在我的另一台设备上有 1 个新版本                          | 打开面板查看待拉取；点面板内的「拉取」                                      | 按版本逐行列出说明、作者与时间，分「主干」「当前分支」两组，共 3 行，等于顶栏 ↓3，并显示上次检查时间；拉取之前实体页数据不变；拉取完成后该区显示「已是最新」与检查时间，最近活动新增一行                                                                                                                 | ⬜   |
| 6   | 设备离线，当前分支有修改，离线前检查到 ↓2                                                               | 打开面板，逐一聚焦面板内的按钮                                              | 身份与位置显示离线与上次检查时间；待推送清单、字段差异与「放弃修改」照常可用；待拉取显示离线前检查到的 2 行并标明检查时间；「拉取」「推送」保留、可聚焦，读屏读出离线原因；整个过程不发出云端请求                                                                                                        | ⬜   |
| 7   | 已完成 21 轮推送或拉取，其中 1 轮失败                                                                   | 刷新页面后打开面板查看最近活动                                              | 只读列出最近 20 轮，每轮有日期与时间、方向（推送或拉取）、数量与单位（推送按记录、拉取按版本）、所在分支与结果；失败的那轮写明可读原因；最早的 1 轮不再出现                                                                                                                                              | ⬜   |
| 8   | 当前分支有 3 条已保存、尚未存成版本的修改                                                               | 点「放弃修改」，先取消一次，再确认                                          | 确认框写明将丢失 3 条记录的修改并逐条列出记录显示名；取消后零变化；确认后实体页与表单回到上一个版本的数据，待推送清单与 ↑N 各减 3，侧栏徽标同步；已存成版本、尚未上传完成的内容不受影响；表单有未保存输入时点击被拦下并定位表单                                                                          | ⬜   |
| 9   | 三端                                                                                                    | 运行同一份同步中心用例                                                      | 区块顺序、文案、testid 与结果一致；任一端缺入口即失败                                                                                                                                                                                                                                                    | ⬜   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据：尚未实现。交付时按 AC 编号补测试文件与复验命令，三端各有同层证据。

## 技术笔记

- **落点与三端对称。** 面板是一份原生 DOM：新增 `mountSyncCenter(host, options)`，约定同 ADMIN-US-227 的 `mountSyncGroup()` 与现有的 `mountAccount()`（`translate`、`subscribeLanguage`，返回卸载函数）；数据全部读 ADMIN-US-227 的内核 `syncWorkbench()`（状态快照里的 `pushable`、`pullable`、`checkedAt`、`lastResult`、`attention` 与 `push`、`pull` 命令），开合读写快照的 `centerOpen` 与 `toggleCenter`，面板自己不算数。面板代码在第一次打开时动态导入，不进首屏（外壳只能从轻量入口 `@rxdb-admin-template/collaboration/auth` 静态导入）。平台 `AdminLayout` 三端只有顶栏前后两个扩展位与菜单项附加内容（React `headerStart` / `headerEnd` / `renderMenuExtra`，Angular `[headerStart]` / `[headerEnd]` / `menuExtra`，Vue `header-start` / `header-end` / `menu-extra`），没有右侧面板插槽。右侧一栏因此放在路由出口这一层：三端外壳在出口外包一层两栏容器并挂载面板。侧栏徽标走各端已有的菜单附加内容，与现有的实体数量徽标并排。
- **待推送清单的数据。** 与顶栏 ↑N、推送确认条（ADMIN-US-229）、导出（ADMIN-US-234）是同一份：工作树条目取平台 `workingTree.diff()`（每条带 `entity`、`entityId`、`operation`、`patch`、`inversePatch`；`TeamWorkingTree` 上的 `diff()` 由 ADMIN-US-229 补上），已存成版本但云端未确认的部分取云端已确认头（本机记录的 `remoteHead`）之后的本机版本，两者按「实体 + 记录标识」折成一行，折叠函数由 ADMIN-US-229 交付。本故事不另写一遍折叠，只在同一次读取的结果上渲染。把字段改回原值的记录仍占一行并标明没有字段差异（平台不做值级归零），保证行数等于徽标数。
- **渲染。** 复用 `diff-table.ts` 的 `changeTable()` 及其依赖（字段标签 `fieldText()`、取值 `cellText()`、记录显示名 `titleOf()`），表头从写死的「合并前 / 合并后」改成可传入的「改前 / 改后」。数据模式清单今天只缓存在内存（`controller.ts` 的 `schemas`，离线时 `schema()` 返回 undefined），AC#6 要求离线也能显示字段标签，清单需随本机副本落盘；这一点与 ADMIN-US-239 的离线浏览共用，先交付的故事实现。
- **跳到记录。** 实体页今天没有记录级路由（`/entities/:namespace/:name`）。用三端 `EntityList` 都有的 `initialFilter` 入参按记录标识筛出；空间路由下实体页接收该入参的接线若 ADMIN-US-238 没有提供，在本故事补上。已删除的记录不跳转，只能展开看删除前的值。
- **规模。** 单个版本上限 10000 项。每个实体分组首批渲染 100 行，其余经 `diff()` 的游标继续载入；合计数取内核的 ↑N，不数 DOM 行。按实体的未推送条数平台没有分组计数（`status()` 只有总数与按来源的分布），内核把同一轮里的多次本机写入合并后聚合一次。万级修改下聚合的耗时并入 ADMIN-US-226 的规模验证；超出预算时侧栏徽标改为只在命令结束与打开面板时刷新。
- **待拉取。** 读 ADMIN-US-230 交付的只读读取函数（云端主干头、相对本机已知头的新版本列表与总数、当前分支的云端新版本）。行内容取 `CommitSummary` 的 `message`、`authorId`（经成员表显示名字）、`createdAt`。该读取函数对当前分支只返回云端头与新版本数，「当前分支」一组的逐行元数据用现有的 `reader.history()` 按「云端分支头到本机已知分支头」读取。该读取函数一次最多返回最近 100 个版本的元数据：↓N 超过 100 时先列这 100 行并写明「另有 N 个更早的版本」，点开后经现有的主干历史读取（`reader.history()`）继续载入；合计数始终取内核的 `pullable`。离线时显示内核缓存的上一次结果与检查时间。
- **最近活动。** 每轮推拉结束、`data-sync-round` 加一的同一时刻追加一条：时间、方向、数量、分支名、结果、可读原因。与本机分支记录存在一起（今天是 `task-ledger.ts` 的 localStorage），按 用户 × 空间 保留最近 20 条，不存任何记录取值；其他标签页经 `storage` 事件读到。失败原因的文案规则见 ADMIN-US-232。
- **放弃修改。** 沿用 `TeamTasks.discard()` → 平台 `workingTree.discard()`。平台的放弃作用于整棵工作树、不动已存成的版本，所以确认框的条数取工作树条目数，不取 ↑N。平台把一次放弃记成撤销栈上的一步（撤销即取回）；是否向用户提示「可撤销」取决于 ADMIN-US-250 的撤销边界与 ADMIN-US-226 对撤销栈清理的验证结论，结论出来之前确认框按「不可恢复」措辞。
- **上次未完成上传的版本。** 数据是云端已确认的头之后的本机版本（今天 `TaskView` 的 `unpushed` 与 `uploads`）。「重试」调用内核的推送，按 `PendingUpload.operationId` 原样重发（ADMIN-US-229 的幂等规则）。结果不确定时该行只显示状态并指向「需要处理」里的条目，动作在那里（ADMIN-US-232）：同一件事不出现两个处置入口。
- **需要处理区块。** 只交付容器：区块的位置、标题与数量、空态，以及条目列表的挂载点；数量取快照 `attention` 的条目数，显示在区块标题与开关上，与 ADMIN-US-227 的状态标识是同一个数。条目的数据结构、存储、条目卡片的渲染与登记函数由 ADMIN-US-232 交付；它交付之前 `attention` 为空，区块显示空态。
- **无障碍与 testid。** 面板内不可用的按钮用 `aria-disabled` 加原因，不用原生 `disabled`（`elements.ts` 的 `button()` 今天用原生 `disabled`，不可聚焦）；停用原因取 ADMIN-US-227 的原因表。testid：开关 `sync-center-toggle`（与 demo 同名，ADMIN-US-227 交付）；面板 `sync-center`；区块 `sync-center-identity`、`sync-center-pending`、`sync-center-unfinished`、`sync-center-incoming`、`sync-center-attention`、`sync-center-activity`；按钮 `sync-center-pull`、`sync-center-push`、`sync-center-discard`；行 `sync-center-pending-row`（带 `data-entity`、`data-record-id`）、`sync-center-incoming-row`（带 `data-version-id`）。这些名字并入 ADMIN-US-227 的 testid 契约。
- 面板的宽窄阈值与 ADMIN-US-227 的顶栏折叠阈值共用一份常量（默认 1024 像素）。新文案全部登记到 `src/messages.ts`（`messages.spec.ts` 强制检查）。不新增服务端命令与迁移，不依赖平台新能力。

## 实现文件

- `rxdb-admin-template/packages/collaboration/src/client/sync-center.ts`（新增）—— `mountSyncCenter()`：面板框、五个区块与两种形态
- `rxdb-admin-template/packages/collaboration/src/client/diff-table.ts` —— `changeTable()` 的表头改为可传入，供待推送行展开使用
- `rxdb-admin-template/packages/collaboration/src/client/team-tasks.ts` —— `discard()` 的条数交给确认框与结果提示；待推送清单的分批读取（`diff()` 的游标）
- `rxdb-admin-template/packages/collaboration/src/client/task-ledger.ts` —— 最近活动的落盘（最近 20 轮）
- `rxdb-admin-template/packages/collaboration/src/client/controller.ts` —— `discardDraft()` 改由同步中心调用，提示换成新词汇
- `rxdb-admin-template/packages/collaboration/src/client/task-view.ts` —— 「放弃草稿」按钮与确认框下线，入口迁到同步中心
- `rxdb-admin-template/packages/collaboration/src/client/elements.ts` —— `button()` 支持 `aria-disabled` 与停用原因
- `rxdb-admin-template/packages/collaboration/src/messages.ts` —— 新文案词条
- `rxdb-admin-template/packages/collaboration/src/index.ts` —— 导出 `mountSyncCenter`
- `rxdb-admin-template/apps/react/src/app/app.tsx` —— 路由出口外的两栏容器、挂载面板；`renderMenuExtra` 里加未推送条数
- `rxdb-admin-template/apps/angular/src/app/app.ts` —— 同上，走 `menuExtra` 模板
- `rxdb-admin-template/apps/vue/src/app/app-layout.vue` —— 同上，走 `menu-extra` 插槽
- `rxdb-admin-template/packages/collaboration/e2e/sync-center.spec.ts`（新增）—— 三端同一份用例

## References

- [同步、空间与分支体验重做：方案与实施计划](../../plans/sync-workbench-redesign-tasks.md)
- [协作共享契约](../../collaboration-contract.md#下一版规则)（C07）
- [决策 D-14～D-24](../../decisions.md#d-14单一数据通道)（D-14、D-15）
- [ADMIN-EPIC-006](../../epics/ADMIN-EPIC-006.md)
- 前置：[ADMIN-US-229 顶栏显式推送](ADMIN-US-229-explicit-push.md)
- 前置：[ADMIN-US-230 顶栏显式拉取：主干落地并立即可见](ADMIN-US-230-explicit-pull-visible.md)
- 相关：[ADMIN-US-227 同步工作台内核、三端同名绑定与顶栏同步组](ADMIN-US-227-sync-workbench-kernel-bindings-header.md)
- 相关：[ADMIN-US-232 需要处理：分叉、结果不确定与会话过期](ADMIN-US-232-needs-attention-divergence-uncertain-session.md)
- 相关：[ADMIN-US-234 只在此设备的内容：退出拦截、导出与移除](ADMIN-US-234-device-only-content-protection.md)
- 相关旧故事：[ADMIN-US-221 团队任务草稿落在 RxDB 工作树](ADMIN-US-221-task-drafts-on-working-tree.md)（AC#3 放弃草稿）
- 平台能力：[US-306 工作树与提交操作](../../../../requirements/stories/collaboration/US-306-working-tree-commits.md)
- 平台能力：[US-320 放弃与恢复回写业务表](../../../../requirements/stories/collaboration/US-320-discard-restore-projection.md)
- 交互形态的对齐对象：[US-230 dev-rxdb-supabase 顶栏统一推送与拉取](../../../../requirements/stories/adapter/US-230-supabase-header-sync.md)
