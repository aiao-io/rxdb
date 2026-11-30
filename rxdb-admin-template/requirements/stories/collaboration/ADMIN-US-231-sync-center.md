---
id: ADMIN-US-231
title: 同步中心
status: Backlog
priority: High
epic: ADMIN-EPIC-006
created: 2026-11-29
updated: 2026-11-30
tags: [admin, sync, sync-center, shell, a11y, collaboration]
dependsOn: [ADMIN-US-229, ADMIN-US-230, ADMIN-US-239]
capabilities: [rxdb:US-306, rxdb:US-320, rxdb:US-319]
---

# 用户故事：同步中心

## 作为/我想要/以便

**作为** 空间成员（管理员、合并者、编辑者、审核者、只读成员都会用到）
**我想要** 在一个面板里看清我是谁、在哪条分支、会推什么、能拉什么、上次结果如何
**以便** 推拉之前可以自查，不必猜顶栏数字背后是哪些记录、哪些版本

## 背景

- 交付阶段：阶段 2，顺序与出口见[计划](../../plans/sync-workbench-redesign-tasks.md#分阶段交付)；归属 [ADMIN-EPIC-006](../../epics/ADMIN-EPIC-006.md)。承接的旧验收：无。「放弃修改」沿用 [ADMIN-US-221](ADMIN-US-221-task-drafts-on-working-tree.md) AC#3（保留）的行为；阶段 1 它在 [ADMIN-US-238](ADMIN-US-238-team-space-entity-pages.md) 的上下文区里（今天的 `task-view.ts`「放弃草稿」），本故事把入口迁到同步中心，交付时在 ADMIN-US-238 AC#7 旁写明「放弃修改」入口由本故事 AC#8 接替；[ADMIN-US-249](ADMIN-US-249-working-branch-and-branch-chip.md) AC#5、AC#6 的分支名称规则不变。
- 现状：Admin 没有汇总面板。推送前能看到的只有状态条上的计数（`task-view.ts` 的 `stateText()`：「有已保存未提交的改动（N 项）」）和一行版本信息，看不到改了哪些记录、哪些字段；云端有什么可拉没有清单；每次操作的结果只是一条可关闭的提示（`controller.ts` 的 `message` 字段），刷新即失。
- 为什么要变：契约「下一版规则」的 C07 要求每个数字有单位、清单和上次检查时间，徽标数等于清单行数，侧栏各实体的未推送条数之和等于 ↑N。[ADMIN-US-229](ADMIN-US-229-explicit-push.md)、[ADMIN-US-230](ADMIN-US-230-explicit-pull-visible.md) 把 ↑N、↓N 放进顶栏之后，需要一处能逐行核对这两个数。
- 对齐对象：dev-rxdb-supabase 的同步中心（`apps/dev-rxdb-supabase/src/app/sync-center.ts`）自上而下五块：当前本地库（身份、库名、分支、在线）、整机待推待拉（数字、面板内的拉取与推送按钮、按实体的数字）、「推送会带上 N 项」（按页面分组、一个事务一项）、最近一次结果、被拒的推送。宽 768 像素及以上是不挡页面的一栏，更窄是带遮罩的抽屉，Esc 与遮罩关闭、焦点回到打开它的按钮（`side-panel.ts`、`panel-frame.ts`）。Admin 沿用这套形态与开关的 testid，内容换成提交通道的口径（D-14、D-15）：待推送一条记录一行（↑ 按记录），待拉取一个版本一行（↓ 按版本），「最近一次」扩成落盘的最近 20 轮，「被拒的推送」换成带出路的「需要处理」，开关上被拒推送的条数徽标相应换成需要处理数（ADMIN-US-232）。宽窄阈值取 1024 像素，与 ADMIN-US-227 的折叠级别 1 同一个常量：Admin 左侧常驻侧栏，768 像素时再分出一栏，内容区放不下实体列表。
- 分工：数字与命令来自 [ADMIN-US-227](ADMIN-US-227-sync-workbench-kernel-bindings-header.md) 的内核；`TeamWorkingTree.diff()` 由 ADMIN-US-227 补进接口，按记录折叠的函数由 ADMIN-US-229 交付；主干版本说明的格式化函数由 ADMIN-US-230 交付。需要处理条目的最小形状与存储在 ADMIN-US-227 的内核里，条目卡片、动作与同步中心开关上的需要处理数徽标随 [ADMIN-US-232](ADMIN-US-232-needs-attention-divergence-uncertain-session.md) 接入，各类条目由 232、[ADMIN-US-233](ADMIN-US-233-permission-change-feedback.md)、[ADMIN-US-235](ADMIN-US-235-after-merge-local-landing.md)、[ADMIN-US-236](ADMIN-US-236-local-copy-self-check-repair.md) 等登记并处置；本故事只交付承载它们的区块。视口小于 1024 像素时顶栏收起的主动作与在线成员（ADMIN-US-227 的折叠级别 1）落在本故事交付的两个挂载点上：主动作由 [ADMIN-US-261](ADMIN-US-261-direct-push-to-main.md) 建立、[ADMIN-US-262](ADMIN-US-262-one-step-submit-request-merge.md) 扩充，在线成员由 [ADMIN-US-265](ADMIN-US-265-review-inbox-notifications-presence-in-shell.md) 接入，入口与验收归它们。数据模式清单的落盘由前置故事 [ADMIN-US-239](ADMIN-US-239-first-load-offline-import-local.md) 交付，本故事读它。
- 同步中心开关在阶段 1 的顶栏上没有：ADMIN-US-227 只留了面板登记点，没有面板登记时开关不渲染。本故事交付 `mountSyncCenter()` 并向同步组登记面板，开关随之出现。

## 范围边界

### In Scope

- 面板的两种形态：视口宽 1024 像素及以上时是空间页面右侧的一栏，更窄时是带遮罩的抽屉；Esc、遮罩与关闭按钮都能关闭，焦点回到开关
- 「身份与位置」区块：账号、角色、空间、分支及其状态、在线状态、上次检查时间
- 「身份与位置」之下的两个挂载点：先主动作，后在线成员；视口小于 1024 像素时承载顶栏收起的这两个部件，没有部件登记时不渲染
- 「待推送」区块：按实体分组的记录清单、字段改前→改后、跳到记录、面板内的「推送」按钮、分批载入；清单与「放弃修改」按有没有未推送修改呈现，不按角色（降权后仍保留修改的成员照常列出）
- 「上次未完成上传的版本」区块：只在存在时出现，可重试
- 「待拉取」区块：按版本的清单（主干与当前分支分组）、面板内的「拉取」按钮、分批载入
- 「需要处理」区块的容器：标题与数量（与同步中心开关上的需要处理数徽标同一个数）、空态、条目列表的挂载点
- 「最近活动」区块：本机最近 20 轮推送与拉取的落盘记录，只读
- 「放弃修改」：整体放弃当前分支已保存、尚未存成版本的修改；入口从上下文区迁到同步中心
- 空间侧栏实体菜单上的未推送条数

### Out of Scope

- 需要处理条目的形状、存储、条目卡片、开关上的需要处理数徽标、产生与处置：最小形状与存储归 [ADMIN-US-227](ADMIN-US-227-sync-workbench-kernel-bindings-header.md)；形状扩展、条目卡片、开关上的徽标（`sync-attention-count`）与分叉、结果不确定归 [ADMIN-US-232](ADMIN-US-232-needs-attention-divergence-uncertain-session.md)；权限变化归 [ADMIN-US-233](ADMIN-US-233-permission-change-feedback.md)，合并后的搬迁归 [ADMIN-US-235](ADMIN-US-235-after-merge-local-landing.md)，本机副本异常归 [ADMIN-US-236](ADMIN-US-236-local-copy-self-check-repair.md)
- 「未推送 n 项，只存在于此设备」的标识、导出未推送修改、长期未推送提醒：归 [ADMIN-US-234](ADMIN-US-234-device-only-content-protection.md)
- 挂进两个挂载点的主动作与在线成员本身：归 [ADMIN-US-261](ADMIN-US-261-direct-push-to-main.md)、[ADMIN-US-262](ADMIN-US-262-one-step-submit-request-merge.md)、[ADMIN-US-265](ADMIN-US-265-review-inbox-notifications-presence-in-shell.md)
- 逐条放弃与勾选式部分推送：平台的放弃与存版本都作用于整棵工作树，不在本轮
- 直接推送空间里「已上传、尚未进入主干」的呈现：归 [ADMIN-US-261](ADMIN-US-261-direct-push-to-main.md)
- 跨空间汇总：同步中心只显示当前空间，各空间的数字在空间切换器（[ADMIN-US-237](ADMIN-US-237-space-switcher-routes-restore.md)）
- 行级未推送标记：依赖 EntityList 的行装饰位（平台缺口），不在本轮
- 本机数据路由下的同步中心：同步组在那里不出现（[ADMIN-US-227](ADMIN-US-227-sync-workbench-kernel-bindings-header.md)）
- 跨标签页的计数跟随机制本身：归 [ADMIN-US-250](ADMIN-US-250-local-consistency-multi-tab-undo-boundary.md)，本故事只读它重算后的结果

### 前置的平台能力

- 已有，可直接用：`workingTree.diff()`（当前头 ↔ 工作树，实体粒度可按 `entities` 过滤、按游标分页，同一条记录多次保存只有一个条目）与 `discard()`（工作树整体退回当前头，业务表逐行一起退回），见平台 US-306、US-320；`exportCommits()`（云端已确认头之后的本机版本），见平台 US-319。团队库交给协作包的子集 `TeamWorkingTree` 今天不含 `diff()`，由 ADMIN-US-227 补入。
- 平台缺口「工作树变更流与分支汇总」：没有按实体分组的未推送计数。平台交付前由内核在本机写入后聚合，做法见技术笔记。
- 平台缺口「外壳右侧面板插槽」（[计划](../../plans/sync-workbench-redesign-tasks.md)的平台缺口表，非阻塞）：三端 `AdminLayout` 没有右侧面板插槽。平台交付前面板放在空间布局的路由出口一层，做法见技术笔记；交付后改挂插槽，验收不变。

## 验收标准

| #   | 前置条件                                                                                                | 操作                                                                                     | 预期结果                                                                                                                                                                                                                                                                                                                          | 状态 |
| --- | ------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| 1   | 视口宽 1280 像素；编辑者在团队空间里有 2 条修改                                                         | 点同步中心开关                                                                           | 面板在页面右侧占一栏，页面内容不被遮挡、仍可操作；自上而下为身份与位置、待推送、待拉取、需要处理、最近活动；身份与位置里的账号、角色、空间、分支与在线状态和顶栏一致，并显示上次检查时间；待推送列出 2 行，「放弃修改」可用                                                                                                       | ⬜   |
| 2   | 视口宽 1000 像素，当前没有修改，面板已关闭                                                              | 只用键盘聚焦开关并回车；在面板内点「拉取」完成一轮；按 Esc；再打开一次后点遮罩           | 面板以抽屉盖在页面上并带遮罩，读屏识别为对话框，焦点进入面板标题；面板内的拉取完成后顶栏的 `data-sync-round` 加一；面板内与顶栏的「推送」读出同一条停用原因（没有可推送的修改）；按 Esc 与点遮罩都关闭面板，焦点回到开关，开关的 `aria-expanded` 随开合变化                                                                       | ⬜   |
| 3   | 当前分支有 3 条修改：新增 1 条；修改 1 条，先后保存了两个字段；删除 1 条                                | 打开面板                                                                                 | 待推送按实体分组，一条记录一行，共 3 行，行上是记录显示名并标明新增、修改或删除；行数等于顶栏 ↑3，也等于侧栏各实体徽标之和                                                                                                                                                                                                        | ⬜   |
| 4   | 一次推送已把 2 条修改存成 1 个版本，发出上传之前设备断网                                                | 打开面板；恢复联网后点「上次未完成上传的版本」里的「重试」                               | 待推送下方出现「上次未完成上传的版本」，列出这个版本的说明、存成时间与所含记录数 2 条；这 2 条仍在待推送清单里并计入 ↑N；重试成功后该区消失，云端这条分支只多出这 1 个版本，↑N 减 2；没有这类版本时该区不出现                                                                                                                     | ⬜   |
| 5   | 在线，当前分支已推送、没有修改；主干有 2 个新版本，当前分支在我的另一台设备上多了 1 个版本              | 打开面板查看待拉取；点面板内的「拉取」                                                   | 待拉取分「主干」「当前分支」两组共 3 行，等于顶栏 ↓3；每行有版本说明与时间，主干版本写作「合并：〈变更请求标题〉」并标合并人，不出现英文的版本说明前缀，分支版本标作者；显示上次检查时间；拉取之前实体页数据不变。拉取完成后该区显示「已是最新」与新的检查时间，最近活动最上面多出这一轮                                          | ⬜   |
| 6   | 当前分支有 2 条修改，离线前检查到 ↓2；然后设备离线                                                      | 打开面板，展开一条修改；逐一聚焦面板内的「拉取」「推送」                                 | 身份与位置显示离线与上次检查时间；待推送的 2 行与字段标签、改前→改后照常显示，「放弃修改」可用；待拉取显示离线前检查到的 2 行并标明检查时间；「拉取」「推送」保留、可聚焦，读屏读出离线原因；整个过程不发出任何云端请求                                                                                                           | ⬜   |
| 7   | 当前分支同一实体有 150 条修改；主干有 120 个新版本；本机已完成 21 轮推拉，其中 1 轮失败                 | 刷新页面后打开面板；在待推送与待拉取的末尾各点一次「继续载入」                           | 待推送首批 100 行，继续载入后 150 行，区块标题与顶栏都是 ↑150；待拉取首批 100 行并写明另有 20 个更早的版本，继续载入后 120 行，等于 ↓120；最近活动只读列出最近 20 轮，最新的在前，每轮有日期与时间、方向（推送或拉取）、数量与单位（推送按记录条数、拉取按版本个数）、所在分支与结果，失败的那轮写明可读原因；最早的 1 轮不再出现 | ⬜   |
| 8   | 当前分支有 3 条尚未存成版本的修改，另有 1 个上次未完成上传的版本（含另外 2 条记录）；没有未保存的输入   | 点「放弃修改」，先取消一次，再确认                                                       | 确认框写明将丢失 3 条记录的修改并逐条列出记录显示名，写明上次未完成上传的版本不受影响；取消后零变化；确认后实体页与表单回到该分支最近一个版本的数据，待推送清单与 ↑N 从 5 变为 2，侧栏徽标随之变化，「上次未完成上传的版本」原样保留，芯片上的分支名不变（这条分支仍有已存成的版本）；整个过程不发出云端请求                      | ⬜   |
| 9   | 三端                                                                                                    | 以 Angular、React、Vue 三个应用为目标运行同一份同步中心用例                              | 区块顺序、文案、testid 与 AC#1～AC#8、AC#10～AC#16 的结果一致；任一端缺开关、面板、面板内按钮或侧栏徽标即失败                                                                                                                                                                                                                     | ⬜   |
| 10  | 视口宽 1280 像素；只读成员甲从未有过编辑权；只读成员乙由编辑者降权而来，降权前保存的 2 条修改仍在此设备 | 两个账号各自打开同步中心，聚焦面板内的「推送」                                           | 甲：待推送是空态并写明只读成员不能修改数据，没有「放弃修改」。乙：待推送照常列出 2 行，行数等于顶栏 ↑2，写明恢复编辑权后可以推送，「放弃修改」可用。两人面板内的「推送」都保留、可聚焦并读出没有编辑权的原因                                                                                                                      | ⬜   |
| 11  | 同 AC#3                                                                                                 | 点修改那一行行首的展开按钮；再点删除那一行的展开按钮                                     | 修改那一行展开后列出两个字段的标签与改前→改后，页面不跳转；删除那一行展开后列出删除前的值，它的记录显示名不是链接                                                                                                                                                                                                                 | ⬜   |
| 12  | 同 AC#3                                                                                                 | 分别点新增与修改那两行的记录显示名                                                       | 每次都进入该记录所在的实体页并只筛出这一条记录，筛选可以清除；面板里的清单不变                                                                                                                                                                                                                                                    | ⬜   |
| 13  | 同 AC#3；同一空间、同一分支另开着一个标签页                                                             | 在另一个标签页再保存 1 条新记录                                                          | 按 ADMIN-US-226 V3 的结论：两个标签页可以同时编辑时，本页不刷新即为 4 行、↑4，侧栏徽标随之变化；降级为同一空间同一时刻只有一个标签页可编辑时（ADMIN-US-250），另一个标签页被遮住、保存不了，本页仍是 3 行、↑3                                                                                                                     | ⬜   |
| 14  | 当前分支有 2 条尚未存成版本的修改；表单里有未保存的输入                                                 | 点「放弃修改」                                                                           | 被拦下并定位到表单，不弹确认框；2 条修改与表单里的输入都不变                                                                                                                                                                                                                                                                      | ⬜   |
| 15  | 上次未完成上传的版本里改过记录甲的字段 A，工作树里又改了记录甲的字段 B；另有 1 条只在工作树里的修改     | 点「放弃修改」并确认                                                                     | 确认框列出 2 条记录，写明记录甲在上次未完成上传的版本里另有修改、放弃后仍计入待推送；确认后 ↑N 从 2 变为 1，记录甲仍在待推送清单里，展开只剩字段 A 的改前→改后                                                                                                                                                                    | ⬜   |
| 16  | 视口宽 760 像素（ADMIN-US-227 的折叠级别 2），当前没有修改，面板已关闭                                  | 只用键盘展开同步组的合并按钮，进入同步中心开关并回车；在面板内点「拉取」完成一轮；按 Esc | 面板以抽屉盖在页面上并带遮罩，读屏识别为对话框，焦点进入面板标题；面板内的拉取完成后 `data-sync-round` 加一；按 Esc 关闭面板后焦点回到合并按钮                                                                                                                                                                                    | ⬜   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据：尚未实现。交付时按 AC 编号补测试文件与复验命令，三端各有同层证据。

## 交付阶段

1. 步骤一，面板与清单：`mountSyncCenter()`、两种形态、身份与位置及其下的两个挂载点、待推送（含展开、跳到记录与分批）、待拉取、需要处理的容器、「放弃修改」的入口迁移、侧栏徽标。对应 AC#1、AC#2、AC#3、AC#5、AC#8、AC#10～AC#16，以及 AC#7 的两份清单。
2. 步骤二，落盘与出错：最近活动的落盘与留存、「上次未完成上传的版本」、离线时的呈现（含数据模式清单落盘）。对应 AC#4、AC#6，以及 AC#7 的最近活动。

两步可以分开合入；AC#9 在每一步对已交付的 AC 都要成立，全部 AC 通过后故事才标 Done。步骤一合入到步骤二合入之间，「最近活动」区块显示本次载入以来的轮次、不跨刷新。

## 技术笔记

- **落点与三端对称。** 面板是一份原生 DOM：新增 `mountSyncCenter(host, options)`，约定同 ADMIN-US-227 的 `mountSyncGroup()` 与现有的 `mountAccount()`（`translate`、`subscribeLanguage`，返回卸载函数）；数据全部读 ADMIN-US-227 的内核 `syncWorkbench()`（状态快照里的 `pushable`、`pullable`、`checkedAt`、`lastResult`、`attention` 与 `push`、`pull` 命令），开合读写快照的 `centerOpen` 与 `toggleCenter`，面板自己不算数。平台 `AdminLayout` 三端只有顶栏前后两个扩展位与菜单项附加内容（React `headerStart` / `headerEnd` / `renderMenuExtra`，Angular `[headerStart]` / `[headerEnd]` / `menuExtra`，Vue `header-start` / `header-end` / `menu-extra`），没有右侧面板插槽（计划平台缺口表的「外壳右侧面板插槽」，非阻塞）。面板因此挂在 ADMIN-US-237 新增的空间布局里、路由出口这一层（三端 `apps/*/src/app/shell/`）：空间布局把页面出口与面板宿主包成两栏容器，窄屏时面板宿主改为固定定位的抽屉。空间布局本身是懒加载的，可以直接导入协作包主入口，外壳根组件不导入面板代码（外壳只能从轻量入口 `@rxdb-admin-template/collaboration/auth` 静态导入）。开关是 ADMIN-US-227 顶栏同步组里的 `sync-center-toggle`：`mountSyncCenter()` 挂载时经 ADMIN-US-227 的面板登记点登记（面板元素的标识与开合回调），开关随之渲染、`aria-controls` 指向面板；卸载时撤销登记，开关随之消失。开关与面板只经快照的 `centerOpen` 联系。
- **两个挂载点。** 「身份与位置」区块之下依次留主动作与在线成员两个挂载点，紧挨分支状态，排在待推送之前：主动作（`sync-main-action`，ADMIN-US-261 建立、ADMIN-US-262 加入送审与请求合并）决定的正是当前分支往哪里去，放在分支状态旁边读起来连贯。视口小于 1024 像素时顶栏不渲染这两个部件（ADMIN-US-227 的折叠级别 1），由面板在挂载点上渲染同一个部件、读同一份快照；视口不小于 1024 像素或没有部件登记时挂载点不渲染。本故事只交付挂载点的位置与登记方式，用例在 261、262、265 里按 `sync-center` 内的 `sync-main-action` 与在线成员断言。
- **侧栏徽标。** 侧栏在空间布局的 Provider 之外渲染，不能用 `useRxDB()` 取库（ADMIN-US-238 的技术笔记）。徽标经三端的 `useSyncWorkbench()` 读内核：键清单新增 `pushableByEntity`（实体标识 → 未推送记录数），登记进 ADMIN-US-227 的键清单与对称性测试。宿主挂在根 `AdminLayout` 的菜单附加内容上，写法同 ADMIN-US-227 的同步组宿主：静态部分不导入内核，位置信号变为某个空间时才动态导入。空间菜单今天没有记录数徽标（ADMIN-US-238 阶段 1 不带），未推送条数是这个位置唯一的徽标，为 0 时不渲染。
- **待推送清单的数据。** 与顶栏 ↑N、推送确认条（ADMIN-US-229）、导出（ADMIN-US-234）是同一份：工作树条目取 `workingTree.diff()`（每条带 `entity`、`entityId`、`operation`、`patch`、`inversePatch`；`TeamWorkingTree` 的 `diff()` 由 ADMIN-US-227 补进接口），已存成版本但云端未确认的部分取 `exportCommits({ afterCommitId })`（参数是本机记录的 `TaskEntry.remoteHead`），两者按「实体 + 记录标识」折成一行，折叠函数由 ADMIN-US-229 交付，内核的 ↑N 取它的行数。本故事不另写一遍折叠，只在同一次读取的结果上渲染。把字段改回原值的记录仍占一行并标明没有字段差异（平台不做值级归零，C07 计 1 条），保证行数等于徽标数。未上传的版本里新增、工作树里又删除的记录同样占一行，按 ADMIN-US-229 折叠规则的标注写「新增后删除」，展开写明推送后云端不留这条记录。清单与「放弃修改」只看有没有未推送修改，不看角色：降为只读成员或审核者之前保存的修改仍列出（ADMIN-US-233），只有从来没有修改的只读成员看到「只读成员不能修改数据」的空态（AC#10）。当前分支的版本图损坏时 `exportCommits()` 被平台的损坏守卫拒绝，内核保留上一次的 ↑N；改用 `listCommits()` 加逐个版本 `commitChanges()` 的读取由 ADMIN-US-236 接入，清单读同一份结果。
- **渲染。** 复用 `diff-table.ts` 的 `changeTable()` 及其依赖（字段标签 `labels.ts` 的 `fieldText()`、取值与记录显示名 `records-view.ts` 的 `cellText()`、`titleOf()`）。表头沿用 ADMIN-US-229 已改为可传入的写法（ADMIN-US-255 同样沿用），待推送行展开时传入本故事的表头文字「改前 / 改后」；本故事不改 `diff-table.ts`。数据模式清单今天只缓存在内存（`controller.ts` 的 `schemas`，一个 `ContentCache`）；离线打开空间时没有团队摘要，`schema()` 返回 undefined。AC#6 要求离线也能显示字段标签，清单需随本机副本落盘；落盘由前置故事 ADMIN-US-239 交付（离线浏览与离线导入的预览读同一份），本故事只读它。
- **跳到记录。** 实体页只有实体级路由（`/entities/:namespace/:name`），没有记录级路由。按 ADMIN-US-238 的约定，地址查询参数 `filter` 原样交给三端 `EntityList` 的 `initialFilter`，筛出这一条记录的标识；用户可以清除筛选。展开与跳转分在两个控件上：行首的展开按钮只展开字段差异（`aria-expanded` 随之变化）；记录显示名是链接，点它才跳转。已删除的记录显示名不是链接，只能展开看删除前的值。窄屏时点链接先关闭抽屉再跳转。
- **规模。** 单个版本的上限是协作包的两条限制：`records.ts` 的 `maxChanges`（10000 项）与 `commit.ts` 的 `requestBodyLimit`（单个请求体 4 MiB），不是平台限制。每个实体分组首批渲染 100 行，其余经 `diff()` 的 `entities` 过滤加游标继续载入；已存成版本那一路的记录数受单个版本上限约束，一次读全。合计数取内核的 ↑N，不数 DOM 行。按实体的未推送条数平台没有分组计数（`status()` 只有 `entryCount` 与按来源的 `byOrigin`），内核在 ↑N 重算的同一次读取里按实体聚合，口径同折叠函数。耗时并入 ADMIN-US-227 的重算度量（1 万个条目一次重算超过 16 毫秒即改为增量维护），本故事不另设预算。
- **待拉取。** 读 ADMIN-US-230 交付的只读读取函数，一次读取、一份快照：云端主干头、主干新版本总数与最近至多 100 个版本的元数据，当前分支的云端头、新版本数与最近至多 100 个新版本的元数据。每行的说明与人名经 ADMIN-US-230 新增的 `format.ts` 的 `versionLabel()` 呈现：合并版本写作「合并：〈变更请求标题〉」并标「合并人」，分支上的版本原样显示说明并标「作者」，显示名用同文件的 `personName()`；服务端的版本说明不改。直接推送进入主干的版本（ADMIN-US-261）的呈现跟随这个函数，口径见 ADMIN-US-230，清单不另写。任一组超过 100 个时先列这 100 行并写明另有多少个更早的版本，点「继续载入」经现有的 `CollaborationReader.history()` 往前读；合计数始终取内核的 `pullable`。仅在此设备的分支在云端没有登记，没有「当前分支」一组。分支被接替后（ADMIN-US-256），读取函数返回接替分支的版本，「当前分支」一组列接替分支的版本并写明接替分支名，与 ↓N 的口径相同。离线时显示内核缓存的上一次结果与检查时间，不发请求。
- **最近活动。** 每轮推拉结束、`data-sync-round` 加一的同一时刻追加一条：时间、方向、数量与单位、分支名、结果、可读原因。存进本机记录（`task-ledger.ts` 的 `TaskLedger`，`localStorage`）里单独一个键（ADMIN-US-249 的分键规则：空间级字段不与分支条目共用一个键），按 用户 × 空间 保留最近 20 条，不存任何记录取值；其他标签页经 `storage` 事件读到。失败原因的文案规则见 ADMIN-US-232。
- **放弃修改。** 沿用 `controller.discardDraft()` → `TeamTasks.discard()` → 平台 `workingTree.discard()`；`discardDraft()` 开头的 `assertSaved()` 就是 AC#8 第一次点击被拦下的来源，改为拦下并定位到表单（ADMIN-US-238 的定位函数）。平台的放弃作用于整棵工作树、不动已存成的版本，所以确认框的条数取工作树条目数，不取 ↑N；同一条记录在未上传的版本与工作树里各有改动时，放弃后它仍按版本里的那份计入 ↑N，确认框逐条写明这类记录（AC#15）。未上传的版本在本故事里只有「重试」，其他出路在别处：分叉时是 ADMIN-US-232 的「放弃本机修改并跟上」，结果不确定时是 232 条目上的确认与重试，失去编辑权时是 ADMIN-US-233 条目上的「放弃修改」，分支已合并时是 ADMIN-US-235 的搬迁与放弃。放弃之后分支名称与芯片按 ADMIN-US-249 的规则处理：仅在此设备、系统起名、又没有已存成版本的分支回到「主干」；入口迁移后 ADMIN-US-249 AC#5、AC#6 改用同步中心里的入口复验。平台把一次放弃记成撤销栈上的一步（撤销即取回，ADMIN-US-250 的撤销边界里放弃不清栈）；是否向用户提示「可撤销」取决于 ADMIN-US-226 V7 的结论，结论出来之前确认框按「不可恢复」措辞。
- **上次未完成上传的版本。** 数据是云端已确认的头之后的本机版本（今天 `TaskView` 的 `unpushed` 与 `uploads`）。「重试」调用内核的推送，按 `PendingUpload.operationId` 原样重发（ADMIN-US-229 的幂等规则）。请求已经发出但没有回执时属于结果不确定：该行只显示状态并指向「需要处理」里的条目，「确认结果」「重试」在条目上（ADMIN-US-232），同一件事不出现两个处置入口。AC#4 用「存成版本之后、发出上传之前断网」制造结果明确的未完成上传，由内核的测试注入点触发。
- **需要处理区块。** 只交付容器：区块的位置、标题与数量、空态，以及条目列表的挂载点；数量取快照 `attention` 的条目数，与 ADMIN-US-232 在同步中心开关上接入的需要处理数徽标（`sync-attention-count`，不进顶栏状态标识的文字）是同一个数。条目的最小形状（`id`、`kind`、可空的 `branchId`、`createdAt`、原因、出路）与存储由 ADMIN-US-227 的内核持有，ADMIN-US-230 在阶段 1 已经往里登记分叉条目；形状的扩展、条目卡片与动作由 ADMIN-US-232 交付并挂到这个挂载点。本故事合入到 ADMIN-US-232 合入之间是阶段 2 内部的中间状态、不单独发布：区块按最小形状逐条列出原因与出路的文字，不带动作，数量等于行数。
- **无障碍与 testid。** 面板内不可用的按钮用 `aria-disabled` 加原因，不用原生 `disabled`（`elements.ts` 的 `button()` 今天用原生 `disabled`，不可聚焦，ADMIN-US-227 补保留焦点的写法）；停用原因取 ADMIN-US-227 的原因表，与顶栏同一条。窄屏抽屉 `role="dialog"`、`aria-modal="true"`，宽屏一栏 `role="complementary"`，与 demo 的 `panel-frame.ts` 相同。testid：开关 `sync-center-toggle`（ADMIN-US-227 交付；开关上的需要处理数徽标 `sync-attention-count` 由 ADMIN-US-232 交付）；面板 `sync-center`、遮罩 `sync-center-backdrop`；区块 `sync-center-whoami`（「身份与位置」整块）、`sync-center-pending`、`sync-center-unfinished`、`sync-center-incoming`、`sync-center-attention`、`sync-center-activity`；按钮 `sync-center-pull`、`sync-center-push`、`sync-center-discard`、`sync-center-retry`、`sync-center-load-more`（带 `data-list`）；行 `sync-center-pending-row`（带 `data-entity`、`data-record-id`），行首展开按钮 `sync-center-pending-expand`，记录显示名链接 `sync-center-pending-open`（已删除的记录没有）、`sync-center-incoming-row`（带 `data-version-id`）、`sync-center-activity-row`；侧栏徽标 `menu-pushable-count`（带 `data-entity`）。
- **与 demo 同义的标识。** 「身份与位置」区块里有三格与 demo（`apps/dev-rxdb-supabase/src/app/sync-center.ts`）一一对应，指同一类元素：`sync-center-identity` 只放账号（显示名与邮箱），`sync-center-branch` 的文字只是分支名（位置是主干时为「主干」；另带 `data-branch-state`，取值同 ADMIN-US-249 的芯片），`sync-center-online` 的文字只取「在线」「离线」（与顶栏 `sync-status` 读同一个连接信号；会话是否过期只在 `sync-status` 表达）。角色、空间与上次检查时间是区块里的另外几格，不单设标识，用例读 `sync-center-whoami` 的文字。与 demo 同义的 `sync-center` 开头的标识共七个：`sync-center`、`sync-center-toggle`、`sync-center-pull`、`sync-center-push`、`sync-center-identity`、`sync-center-branch`、`sync-center-online`；其余 `sync-center-` 开头的是 Admin 自有。demo 另有的 `sync-center-repositories`、`sync-center-pending-group`、`sync-center-pending-empty`、`sync-center-last-result`、`sync-center-rejections` 等 Admin 不使用，也不拿这些名字指别的元素。以上名字连同这份同义清单并入 ADMIN-US-227 的 testid 契约。
- 面板的宽窄阈值取 ADMIN-US-227 同步组导出的 1024 像素常量。新文案全部登记到 `src/messages.ts`（`messages.spec.ts` 强制检查），用词受 ADMIN-US-228 的停用词门禁约束。不新增服务端命令与迁移，不依赖平台新能力；待拉取依赖 ADMIN-US-230 新增的读取函数与 `versionLabel()`。

## 实现文件

- `rxdb-admin-template/packages/collaboration/src/client/sync-center.ts`（新增）—— `mountSyncCenter()`：面板框、各区块、两种形态与分批载入；挂载时向同步组登记面板
- `rxdb-admin-template/packages/collaboration/src/client/diff-table.ts` —— 不改：沿用 ADMIN-US-229 已改为可传入的表头，待推送行展开时传入本故事的表头文字「改前 / 改后」
- `rxdb-admin-template/packages/collaboration/src/client/team-tasks.ts` —— 待推送清单按实体的分批读取（`diff()` 的 `entities` 与游标）；`discard()` 的条数交给结果提示
- `rxdb-admin-template/packages/collaboration/src/client/task-ledger.ts` —— 最近活动的落盘（单独一个键，按 用户 × 空间 最近 20 轮）
- `rxdb-admin-template/packages/collaboration/src/client/controller.ts` —— `discardDraft()` 改由同步中心调用，未保存输入改为拦下并定位，提示换成新词汇
- `rxdb-admin-template/packages/collaboration/src/client/task-view.ts` —— 「放弃草稿」按钮与确认框下线，入口迁到同步中心
- `rxdb-admin-template/packages/collaboration/src/client/sync-workbench.ts`（ADMIN-US-227 新增）—— 快照增加 `pushableByEntity`，与 ↑N 同一次读取聚合
- `rxdb-admin-template/packages/collaboration/src/messages.ts` —— 新文案词条
- `rxdb-admin-template/packages/collaboration/src/index.ts` —— 导出 `mountSyncCenter`
- `rxdb-admin-template/apps/react/src/app/shell/`、`rxdb-admin-template/apps/angular/src/app/shell/`、`rxdb-admin-template/apps/vue/src/app/shell/` —— ADMIN-US-237 新增的空间布局里加两栏容器与面板宿主；新增侧栏徽标宿主
- `rxdb-admin-template/apps/react/src/app/app.tsx` —— `renderMenuExtra` 在空间菜单项上挂侧栏徽标宿主
- `rxdb-admin-template/apps/angular/src/app/app.ts` —— 同上，走 `menuExtra` 模板
- `rxdb-admin-template/apps/vue/src/app/app-layout.vue` —— 同上，走 `menu-extra` 插槽
- `rxdb-admin-template/packages/collaboration/e2e/shell/`（ADMIN-US-225 新增）—— 三端同一份同步中心用例

## References

- [同步、空间与分支体验重做：方案与实施计划](../../plans/sync-workbench-redesign-tasks.md)
- [协作共享契约](../../collaboration-contract.md#下一版规则)（C07）
- [决策 D-14～D-24](../../decisions.md#d-14单一数据通道)（D-14、D-15）
- [ADMIN-EPIC-006](../../epics/ADMIN-EPIC-006.md)
- 前置：[ADMIN-US-229 顶栏显式推送](ADMIN-US-229-explicit-push.md)（按记录折叠的函数）
- 前置：[ADMIN-US-230 顶栏显式拉取：主干落地并立即可见](ADMIN-US-230-explicit-pull-visible.md)（待拉取读取函数、`versionLabel()`）
- 前置：[ADMIN-US-239 首次载入、离线浏览与从本机数据导入](ADMIN-US-239-first-load-offline-import-local.md)（数据模式清单随本机副本落盘）
- 相关：[ADMIN-US-227 同步工作台内核、三端同名绑定与顶栏同步组](ADMIN-US-227-sync-workbench-kernel-bindings-header.md)（内核、面板登记点、需要处理条目的最小形状与存储、`diff()`）
- 相关：[ADMIN-US-226 阶段 0 技术验证与平台缺口立项](ADMIN-US-226-tech-validation-platform-gap-stories.md)（V7 决定「放弃修改」的确认框措辞；外壳右侧面板插槽的立项）
- 相关：[ADMIN-US-256 更新分支：把主干新版本并进仅在此设备或未送审的分支](ADMIN-US-256-update-branch-local-or-unreviewed.md)（被接替后待拉取按接替分支计）
- 相关：[ADMIN-US-261 直接推送到主干](ADMIN-US-261-direct-push-to-main.md)（「已上传、尚未进入主干」的呈现；主动作挂载点上的 `sync-main-action`）、[ADMIN-US-262 一步送审与请求合并](ADMIN-US-262-one-step-submit-request-merge.md)（主动作的送审与请求合并）、[ADMIN-US-265 变更请求收件箱、通知与在线成员进入外壳](ADMIN-US-265-review-inbox-notifications-presence-in-shell.md)（在线成员挂载点）
- 相关：[ADMIN-US-232 需要处理：分叉、结果不确定与会话过期](ADMIN-US-232-needs-attention-divergence-uncertain-session.md)
- 相关：[ADMIN-US-234 只在此设备的内容：退出拦截、导出与移除](ADMIN-US-234-device-only-content-protection.md)
- 相关：[ADMIN-US-237 空间切换器、空间路由与上下文恢复](ADMIN-US-237-space-switcher-routes-restore.md)（空间布局）
- 相关：[ADMIN-US-238 团队空间的实体页](ADMIN-US-238-team-space-entity-pages.md)（上下文区、`filter` 地址参数、侧栏不在空间 Provider 内）
- 相关：[ADMIN-US-249 工作分支：保存即有分支与顶栏分支芯片](ADMIN-US-249-working-branch-and-branch-chip.md)（放弃修改后的分支名称规则）
- 相关：[ADMIN-US-250 本机一致性保护：多标签页、切换与导入期间不写错分支、撤销边界](ADMIN-US-250-local-consistency-multi-tab-undo-boundary.md)（跨标签页计数跟随）
- 相关旧故事：[ADMIN-US-221 团队任务草稿落在 RxDB 工作树](ADMIN-US-221-task-drafts-on-working-tree.md)（AC#3 放弃草稿）
- 平台能力：[US-306 工作树与提交操作](../../../../requirements/stories/collaboration/US-306-working-tree-commits.md)
- 平台能力：[US-319 导入远端提交：保留提交身份并快进分支头](../../../../requirements/stories/collaboration/US-319-remote-commit-import.md)（`exportCommits()`）
- 平台能力：[US-320 放弃与恢复回写业务表](../../../../requirements/stories/collaboration/US-320-discard-restore-projection.md)
- 交互形态的对齐对象：[US-230 dev-rxdb-supabase 顶栏统一推送与拉取](../../../../requirements/stories/adapter/US-230-supabase-header-sync.md)
