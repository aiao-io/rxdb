---
id: ADMIN-US-227
title: 同步工作台内核、三端同名绑定与顶栏同步组
status: Backlog
priority: High
epic: ADMIN-EPIC-006
created: 2026-11-29
updated: 2026-11-29
tags: [admin, sync, shell, a11y, angular, react, vue]
dependsOn: [ADMIN-US-225, ADMIN-US-221, ADMIN-US-223]
capabilities: [rxdb:US-306, rxdb:US-237]
---

# 用户故事：同步工作台内核、三端同名绑定与顶栏同步组

## 作为/我想要/以便

**作为** 基于模板二次开发的开发者
**我想要** 三端用同名、同签名的绑定拿到当前空间、分支、待推送与待拉取计数、授权和推拉命令，并在外壳顶栏得到一组现成的「拉取 / 推送 / 同步中心」部件
**以便** 三端成员在任何页面看到同样的位置、文案与停用原因；替换界面时不用重写计数、命令与权限规则

## 背景

- 交付阶段：阶段 1，顺序与出口见[计划](../../plans/sync-workbench-redesign-tasks.md#分阶段交付)；归属 [ADMIN-EPIC-006](../../epics/ADMIN-EPIC-006.md)。不承接旧验收；它是 ADMIN-US-229、ADMIN-US-230、ADMIN-US-231、ADMIN-US-232、ADMIN-US-237、ADMIN-US-249 的共同前置。
- 现状：同步入口只在协作页里。[`mountCollaboration`](../../../packages/collaboration/src/client/mount.ts) 在页面挂载时新建 `CollaborationController`，页面卸载即释放；「同步」「拉取远端版本」在任务状态条（[task-view.ts](../../../packages/collaboration/src/client/task-view.ts)），在线 / 离线标识与「刷新团队状态」在协作页页头（[chrome.ts](../../../packages/collaboration/src/client/chrome.ts)）。离开 `/collaboration` 后，外壳上看不到有没有未推送的修改、是否在线、上一次结果如何。
- 外壳顶栏今天只挂了账号菜单一个产品部件：React `headerEnd={<AccountMenu />}`（[app.tsx](../../../apps/react/src/app/app.tsx)）、Angular `<app-account-menu headerEnd />`（[app.ts](../../../apps/angular/src/app/app.ts)）、Vue `#header-end`（[app-layout.vue](../../../apps/vue/src/app/app-layout.vue)），三端各放一个 `span` 宿主调用同一份原生 DOM 的 [`mountAccount`](../../../packages/collaboration/src/client/account-menu.ts)。三端 `AdminLayout` 都有顶栏扩展位 `headerStart` / `headerEnd`（Vue 为 `header-start` / `header-end` 插槽）：两者都排在弹性占位之后，`headerStart` 在平台部件区（搜索、主题等）之前，`headerEnd` 在其后（[header.tsx](../../../../packages/rxdb-admin-react/src/layout/header.tsx)）。
- 交互形态对齐 dev-rxdb-supabase 的顶栏同步组（[app-header.ts](../../../../apps/dev-rxdb-supabase/src/app/app-header.ts)）：容器 `workbench-sync-group` 带 `data-sync-round`，按钮 `sync-pull`、`sync-push`、`sync-center-toggle`，不可用时用 `aria-disabled` 保留焦点并写明原因；每轮结束（成功或失败）轮次加一（[sync-commands.ts](../../../../apps/dev-rxdb-supabase/src/app/sync-commands.ts)）。只对齐形态与 testid，数据仍走提交交换一条通道（[D-14](../../decisions.md#d-14单一数据通道)）。demo 的同步组只有 Angular 一端，Admin 要三端。
- 平台的三端绑定不够用：`useSyncState`（rxdb-angular / react / vue）是日志同步口径；`useWorkingTree`（rxdb-plugin-working-tree-angular / react / vue）是命令式入口，状态只在命令后更新，没有变更流，也没有全部分支的汇总。因此由产品内核统一封装，再给三端各一层薄绑定；这是计划「待产品负责人确认的决策」第 15 项的推荐做法。
- 规则来源：计量与显式边界见契约 C07，授权来源见 C08（[下一版规则](../../collaboration-contract.md#下一版规则)）；用户词汇、顶栏布局与折叠优先级见计划「用户词汇」「信息架构」；方向见 D-15、D-17、D-18（[决策](../../decisions.md)）。

## 范围边界

### In Scope

- 应用级同步工作台内核（与框架无关）：按接口前缀单例，持有协作控制器；对外是一份只读状态快照（空间、分支、在线、会话、进行中的命令、轮次、↑N、↓N、上次检查时间、最近一轮结果、需要处理数）加 `push` / `pull` 两个命令的状态机
- ↑N 的计算（当前分支尚未推送的修改涉及的记录数）与重算时机：本机写入、每轮命令结束、实时通知、恢复联网、回到前台；↓N 的来源接口
- 角色常量：五个角色预设到六项权限的映射与反查，不等于任何预设时为「自定义」；界面、服务端校验与种子引用同一份
- 停用原因表：九种情形各自的原因码、适用的命令、文案与优先级，纯函数
- 三端绑定 `useSyncWorkbench()` / `useSpaceAccess()`：同名、零入参、同返回键，附带负例的对称性测试
- 顶栏同步组（一份原生 DOM，挂三端 `headerEnd`、排在账号菜单之前）：状态标识、拉取、推送、同步中心开关、每轮的结果提示；位置标识挂 `headerStart`
- 折叠规则：三个级别及其阈值，供之后进入顶栏的部件沿用
- testid 契约文档、契约用例与三端各一份替换示例
- 新增文案进入协作词条目录（中文与英文）

### Out of Scope

- 推送确认条、首次推送登记分支、超限分批，以及旧「同步」「拉取远端版本」按钮下线（ADMIN-US-229）
- 主干落地、拉取结果摘要与 ↓N 的服务端读取函数（ADMIN-US-230）；本故事交付时 ↓N 为未知，不显示徽标
- 同步中心面板的内容（ADMIN-US-231）；本故事只交付开关按钮与开合状态
- 需要处理条目、会话过期后的恢复入口、待确认请求按分支收窄（ADMIN-US-232）
- 空间切换器、空间路由与刷新恢复（ADMIN-US-237）；分支芯片与上下文条（ADMIN-US-249）
- 跨标签页的锁、遮罩与计数跟随（ADMIN-US-250）
- 功能权限表与菜单、路由显隐（ADMIN-US-242）；成员管理里的角色下拉（ADMIN-US-241）
- 顶栏的条件主动作（ADMIN-US-261、ADMIN-US-262）、通知铃铛与在线成员（ADMIN-US-265）
- 各端原生重写顶栏组件：不做，只提供替换示例
- 平台包内的通用 hook：不在本轮，缺口由 ADMIN-US-226 在根 requirements 立项

### 前置的平台能力

- 三端 `AdminLayout` 的顶栏扩展位 `headerStart` / `headerEnd`：已有，三端同名。
- working-tree 的 `status()`、`diff()`、`listCommits()`、`commitChanges()`（平台 US-306）：已有。团队库交给协作包的子集 `TeamWorkingTree` 今天不含 `diff()` 与 `commitChanges()`，本故事补进子集。
- 授权快照 `rxdb.grants.snapshot` / `snapshot$`，状态分「未知 / 已知」：已有，ADMIN-US-224 已接入团队库。
- 平台会话层（US-237）与协作包的全局会话 `authSession()`：已有。
- 平台没有的能力见技术笔记「平台缺口与平台交付前的做法」。

## 验收标准

| #   | 前置条件                                                                                                                                         | 操作                                                                                | 预期结果                                                                                                                                                                                                                    | 状态 |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| 1   | 编辑者已进入一个团队空间，在线，视口宽 1280 像素                                                                                                 | 在该空间的各页面之间切换；断网后再恢复                                              | 每个页面的顶栏右侧都有同步组，组内自左向右为状态标识、「拉取」、「推送」、同步中心开关；换页后同步组不重建、轮次号不归零；状态标识用文字依次显示「在线」「离线」「在线」，不需刷新；恢复联网后不自动发起推送或拉取          | ⬜   |
| 2   | 已登录，直接打开本机数据路由，本次载入没有进入过团队空间                                                                                         | 查看顶栏并检查已加载的脚本                                                          | 同步组不在页面上，位置标识显示「本机数据（未同步）」；页面没有加载同步工作台内核                                                                                                                                            | ⬜   |
| 3   | 已进入团队空间，有待推送的修改；视口宽依次为 1280、1000、760 像素                                                                                | 查看顶栏，并只用键盘操作                                                            | 折叠级别依次为 0、1、2；级别 0 与 1 时四个部件完整展开；级别 2 时收成一个带合计数的按钮，可访问名称分别读出待推送的记录数与待拉取的版本数，展开后拉取、推送、同步中心都可达；三种宽度下顶栏都不出现横向滚动                 | ⬜   |
| 4   | 九种情形：离线、没有编辑权、正在推送或拉取、没有可推送的修改、会话已过期、数据模式不一致、分支已合并或已归档、当前分支有待确认请求、从未取到授权 | 逐一进入该情形，用键盘聚焦对应按钮并按回车                                          | 按钮保留在原位、可聚焦并标为不可用；读屏读出该情形各自的原因，九条原因互不相同；同时满足多种情形时只读出优先级最高的一条；回车与点击都不发出请求，轮次号不变                                                                | ⬜   |
| 5   | 三端各自的绑定                                                                                                                                   | 运行对称性测试及其负例夹具                                                          | `useSyncWorkbench`、`useSpaceAccess` 在三端同名、零入参，返回键与内核公布的键清单逐一相同；缺一端、缺一个键、多一个入参三种夹具各自判为失败并指出位置                                                                       | ⬜   |
| 6   | 仓库内三端各一份替换示例（用该端原生组件实现同步组，只经绑定取状态与命令）                                                                       | 对内置同步组与三份示例运行同一份 testid 契约用例                                    | 内置同步组与三份示例都通过                                                                                                                                                                                                  | ⬜   |
| 7   | 已进入团队空间，在线，有已保存的修改                                                                                                             | 完成一轮推送；再让一轮拉取因服务端报错而失败；然后在新标签页打开同一空间            | 每结束一轮（成功或失败）`data-sync-round` 加一，用例据此等待而不依赖计时；进行中两颗按钮都不可用并显示进度；每轮有一条带轮次号的结果提示，成功写明方向与数量，失败写明原因且修改仍在；新标签页的轮次号从 0 起，两页互不影响 | ⬜   |
| 8   | 只读成员的有效会话，已进入团队空间                                                                                                               | 去掉「推送」按钮的不可用标记后点击；再绕过界面直接向命令入口发送推送命令            | 前者被内核按停用原因拦下，不发请求；后者被服务端以没有编辑权拒绝，云端分支与主干无变化                                                                                                                                      | ⬜   |
| 9   | 三端                                                                                                                                             | 以 Angular、React、Vue 三个应用为目标运行同一份同步组用例，界面语言中文与英文各一遍 | 同步组的位置、顺序、文案、testid 与各情形的原因一致，任一端缺入口即失败                                                                                                                                                     | ⬜   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据：尚未实现。交付时按 AC 编号补测试文件与复验命令，三端各有同层证据。

## 技术笔记

**内核**

- 新增 `syncWorkbench(base = '/collaboration-api')`，写法同 `authSession(base)`：每个接口前缀一个实例，跟随全局会话的身份。应用启动时登记一次团队库工厂（三端 `rxdb/team-database.ts` 的 `createTeamDatabase`）。
- 内核持有 `CollaborationController`。今天 `mountCollaboration` 在内部 `new CollaborationController(...)`，卸载时 `controller.dispose()`；改为取内核持有的那一个，页面卸载只卸界面。退出拦截 `session.guardLogout(() => controller.ensureSaved())` 随控制器移到内核。
- 进入与离开空间：`enterSpace({ teamId, appId })` / `leaveSpace()`。本故事交付时由协作页选择团队与离开协作页触发；ADMIN-US-237 改为由空间路由触发，AC#1、AC#2 的用例届时只换定位，断言不变。
- 状态快照是不可变对象，变化时整体替换；`subscribe(listener)` 返回取消函数。键清单 `syncWorkbenchKeys` 是三端绑定与对称性测试的唯一来源，起始键：`space`、`branch`、`online`、`session`、`running`、`round`、`pushable`、`pullable`、`checkedAt`、`lastResult`、`attention`、`centerOpen`、`pushDisabledReason`、`pullDisabledReason`、`push`、`pull`、`toggleCenter`。`branch` 由 ADMIN-US-249 填充，`attention` 由 ADMIN-US-232 填充，本故事给出字段与空值。
- 命令状态机：空闲 → 进行中（拉取或推送）→ 空闲；进行中拒绝再次进入；轮次在 `finally` 里加一。被停用原因拦下的调用、打开或取消确认条都不算一轮。
- 本故事交付时，推送执行今天的 `CollaborationController.sync()`（把修改存成版本并上传当前分支），拉取执行 `refresh(true)`，云端分支头与本机记录不同时再执行 `fetchRemote()`。ADMIN-US-229、ADMIN-US-230 在同一命令上替换执行体，命令签名与轮次语义不变。
- 轮次是页面内存里的计数，每个标签页从 0 起。跨刷新保留的「最近活动」属 ADMIN-US-231。

**计数（C07）**

- ↑N = 当前分支「工作树条目 ∪ 云端分支头之后的本机版本所改记录」按实体与记录标识去重后的条数。今天 `TaskView` 只有 `saved`（`status().entryCount`）与 `unpushed`（版本个数），两者不能直接相加。内核用 `diff()` 取工作树条目、用 `listCommits()` + `commitChanges()` 取未推送版本改到的记录，合并去重。
- ↓N：内核定义来源接口，取值 `number` 或 `null`（尚未检查）。本故事不接来源；ADMIN-US-230 用服务端读取函数接入。
- 重算：工作树没有变更流，沿用 `TeamDatabase.onWrite`；另在每轮命令结束、控制器 `change` 事件（实时通知引起的重读）、`online` 事件、`visibilitychange` 回到前台时重算。同一帧内的多次触发合并为一次，并更新 `checkedAt`。今天协作包没有监听 `visibilitychange`，是新增。

**角色常量与授权（C08）**

- 新增 `src/roles.ts`（服务端也要引用，不放 `client/`）：管理员 = 六项；合并者 = read + edit + comment + review + merge；编辑者 = read + edit + comment；审核者 = read + comment + review；只读成员 = read。`roleOf(permissions)` 精确匹配，否则返回「自定义」。本故事只交付常量与 `useSpaceAccess()` 里的 `role`；成员管理界面与服务端校验引用它属 ADMIN-US-241，种子引用它属 ADMIN-US-225 与 ADMIN-US-228。
- `useSpaceAccess()` 只读当前空间库的授权快照（`rxdb.grants.snapshot` / `snapshot$`），状态为未知时所有权限为否。键清单 `spaceAccessKeys`：`space`、`status`、`permissions`、`role`、`can`。不沿用 `CollaborationController.permits()` 里「团队库没打开时读在线成员列表」的分支。`TeamDatabase` 今天只暴露 `permits()`，补一个读快照状态并订阅变化的出口。

**停用原因表**

| 优先级 | 原因码            | 情形                 | 适用的命令                             | 判定来源                                                                                                        |
| ------ | ----------------- | -------------------- | -------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| 1      | `session-expired` | 会话已过期           | 拉取、推送                             | 全局会话；恢复入口属 ADMIN-US-232                                                                               |
| 2      | `offline`         | 离线                 | 拉取、推送                             | `controller.online`                                                                                             |
| 3      | `grants-unknown`  | 从未取到授权         | 推送                                   | 授权快照状态为未知                                                                                              |
| 4      | `no-edit`         | 没有编辑权           | 推送                                   | 授权快照没有 `edit`                                                                                             |
| 5      | `schema-mismatch` | 数据模式不一致       | 客户端较新时停推送，客户端较旧时停拉取 | 判定由 ADMIN-US-246 接入，本故事给出状态位                                                                      |
| 6      | `running`         | 正在推送或拉取       | 拉取、推送                             | 命令状态机                                                                                                      |
| 7      | `pending-request` | 当前分支有待确认请求 | 推送                                   | 今天是每个账号一个全局槽（`CollaborationController.pending()`，存 `sessionStorage`）；ADMIN-US-232 收窄为按分支 |
| 8      | `branch-closed`   | 分支已合并或已归档   | 推送                                   | 分支状态由 ADMIN-US-249、ADMIN-US-253 接入                                                                      |
| 9      | `nothing-to-push` | 没有可推送的修改     | 推送                                   | ↑N 为 0                                                                                                         |

- 拉取在 ↓N 为 0 时不停用：点击即执行一次检查（ADMIN-US-230）。
- AC#4 的证据分两层。浏览器用例覆盖阶段 1 能真实进入的六种：离线、没有编辑权、进行中、没有可推送的修改、待确认请求、从未取到授权。会话已过期、数据模式不一致、分支已合并或已归档三种在契约用例里经状态注入验证，浏览器证据分别随 ADMIN-US-232、ADMIN-US-246、ADMIN-US-253 补齐。

**顶栏同步组**

- 新增 `mountSyncGroup(host, options)`，约定同 `mountAccount`（`translate`、`subscribeLanguage`，返回卸载函数）。三端各一个薄宿主组件，与 `shell/account-menu.*` 同构。挂载：React `headerEnd={<><SyncGroup /><AccountMenu /></>}`；Angular 在 `<app-account-menu headerEnd />` 之前加 `<app-sync-group headerEnd />`；Vue 在 `#header-end` 里并排。位置标识挂 `headerStart`。
- [`elements.ts`](../../../packages/collaboration/src/client/elements.ts) 的 `button()` 用原生 `disabled`，停用后不可聚焦。同步组的按钮改用 `aria-disabled="true"` + `aria-describedby` 指向原因文本，并同步 `title`；点击处理里再按原因表判一次（AC#8 的前半）。
- 状态标识 `role="status"`，用文字（在线 / 离线 / 同步中），不只靠颜色；「需要处理 N」由 ADMIN-US-232 接入。
- 结果提示：外壳没有通用的提示组件，由同步组自带一个活动区域，成功 `role="status"`、失败 `role="alert"`，文案由命令给出。
- 首屏：`@rxdb-admin-template/collaboration/auth` 是不带协作代码的轻量入口，外壳只能从它静态导入。宿主的静态部分只含位置标识与一个登记点；内核与同步组实现在进入空间时动态导入。首屏体积按 [bundle-size 验收](../../plans/bundle-size-verification.md)的口径复测。
- 文案走 `tx()` 与 `messages.ts` 词条目录，`messages.spec.ts` 的门禁照常生效；用词按计划「用户词汇」，ADMIN-US-228 的停用词门禁随后覆盖这些词条。

**testid 契约**

| 标识                                         | 元素                       | 说明                                                                   | 与 demo |
| -------------------------------------------- | -------------------------- | ---------------------------------------------------------------------- | ------- |
| `workbench-sync-group`                       | 同步组容器，`role="group"` | 带 `data-sync-round`（已结束的轮数）与 `data-collapse`（0 / 1 / 2）    | 同名    |
| `sync-pull`、`sync-push`                     | 拉取、推送按钮             | 停用时 `aria-disabled` 并关联原因                                      | 同名    |
| `sync-pullable-count`、`sync-pushable-count` | 两颗按钮上的徽标           | 为 0 或未知时不渲染                                                    | 同名    |
| `sync-center-toggle`                         | 同步中心开关               | `aria-expanded` 反映开合                                               | 同名    |
| `sync-status`                                | 状态标识                   | 文字为在线、离线、同步中之一                                           | 新增    |
| `sync-collapsed`                             | 折叠级别 2 的合并按钮      | 展开后内部仍是上面的同名标识                                           | 新增    |
| `sync-result`                                | 每轮的结果提示             | `data-source="sync-round-<轮次>"`，与 demo 的提示同一属性；`data-kind` | 新增    |
| `shell-location`                             | 位置标识（`headerStart`）  | 「本机数据（未同步）」或空间名；ADMIN-US-237 把它做成空间切换器的开关  | 新增    |

**折叠规则**

- 级别 0：视口宽不小于 1024 像素。
- 级别 1：小于 1024 像素。在线成员收起、主动作并入同步中心；这两个部件由 ADMIN-US-265、ADMIN-US-262 接入同一规则，本故事的四个部件不变。1024 是同步组自己的一个常量。
- 级别 2：不大于 768 像素，直接取外壳的移动端判定（`createAdminShell` 的 `mobileBreakpoint`，缺省 768，`shell.isMobile`），不另写媒体查询。同步组收成一个按钮，徽标为 ↑N 与 ↓N 之和（↓N 未知按 0 计），可访问名称分别带单位读出两个数。

**三端对称**

- 内核与原生 DOM 各一份，都在协作包；三端只有绑定与宿主两层薄代码。绑定：React 用 `useSyncExternalStore`，返回普通只读值；Angular 返回 `Signal`；Vue 返回 `ComputedRef`。键名、命令名与语义一致，只有容器形态不同，与平台 `useWorkingTree` 的三端约定相同。
- 对称性测试：协作包导出键清单，并经只给测试用的子入口导出一份契约断言，三端各自的绑定单测调用它；另有一条扫描三端 `shell/` 目录的门禁用例（做法同 `domain-free.spec.ts`、`messages.spec.ts` 的源码扫描），缺文件、缺导出或签名不同即失败。应用之间不互相导入。
- 替换示例：三端各一份原生组件，只经 `useSyncWorkbench()` 取状态与命令，与内置同步组跑同一份契约用例（testid、停用标记与原因、轮次、折叠级别、键盘可达）。示例不进生产包。

**平台缺口与平台交付前的做法**

- 工作树变更流与分支汇总：工作树状态只在命令后更新，没有全部分支及各自头、未提交数、领先落后的汇总。平台交付前：内核在每次本机写入与命令后重读状态并维护本机记录；领先与落后由产品服务端读取函数返回（ADMIN-US-230）。
- 三端 hook 包装 versionManager：平台三端 `useWorkingTree` 已包装 `switchBranch` 与 `createBranchFromCommit`，没有包装 `createBranch`、`removeBranch`、`compareBranches`，也没有分支列表。平台交付前：由产品内核统一封装并自带三端薄绑定；平台交付后替换内部实现，绑定的键不变。
- 顶栏扩展位的位置：`headerStart` 排在弹性占位之后，内容靠右、紧挨平台部件区，不在顶栏最左。位置标识以及之后的空间切换器、分支芯片都按这个位置落。若要放到面包屑一侧，需要三端 `AdminLayout` 增加占位之前的扩展位，属平台改动，本故事不做。

**需在 ADMIN-US-226 验证**

- 按空间路由换库与实体克隆：影响 `enterSpace` 的开库时机。
- 万级记录下每次写入后重算 ↑N 的耗时；超出预算则改为增量维护。
- 双标签页共用主检出位：另一个标签页的写入本页能否读到，决定回到前台重算后的 ↑N 是否可信。结论出来前不承诺跨标签页计数一致，该项归 ADMIN-US-250。

## 实现文件

- `rxdb-admin-template/packages/collaboration/src/client/sync-workbench.ts`（新增）—— 内核：单例、状态快照、命令状态机、计数与重算、进入与离开空间。
- `rxdb-admin-template/packages/collaboration/src/client/sync-reasons.ts`（新增）—— 停用原因表与判定纯函数。
- `rxdb-admin-template/packages/collaboration/src/client/sync-group.ts`（新增）—— `mountSyncGroup`：同步组的原生 DOM、折叠、结果提示。
- `rxdb-admin-template/packages/collaboration/src/client/sync-group.testing.ts`（新增）—— testid 契约用例，内置同步组与三端示例共用；沿用 `*.testing.ts` 的约定，不进词条门禁的扫描范围。
- `rxdb-admin-template/packages/collaboration/src/roles.ts`（新增）—— 角色预设常量与 `roleOf`。
- `rxdb-admin-template/packages/collaboration/src/client/mount.ts` —— 不再自建与释放 `CollaborationController`，改用内核持有的那一个；选择团队与卸载时调用进入、离开空间。
- `rxdb-admin-template/packages/collaboration/src/client/controller.ts` —— 交出计数要用的读取（当前分支的工作树差异、云端分支头之后的本机版本），退出拦截移交内核。
- `rxdb-admin-template/packages/collaboration/src/client/team-database.ts` —— `TeamWorkingTree` 补 `diff()` 与 `commitChanges()`；`TeamDatabase` 补授权快照状态与变化订阅。
- `rxdb-admin-template/packages/collaboration/src/client/elements.ts` —— 增加保留焦点的停用按钮写法。
- `rxdb-admin-template/packages/collaboration/src/messages.ts` —— 同步组、状态标识与九条停用原因的中英文词条。
- `rxdb-admin-template/packages/collaboration/src/auth.ts` —— 轻量入口增加同步组宿主要用的登记点，不引入内核。
- `rxdb-admin-template/packages/collaboration/src/index.ts` —— 导出内核、键清单与角色常量。
- `rxdb-admin-template/packages/collaboration/package.json` —— 增加只给测试用的子入口，三端的绑定单测与示例单测从它取契约断言与契约用例。
- `rxdb-admin-template/packages/collaboration/README.md` —— testid 契约与替换同步组的步骤。
- `rxdb-admin-template/apps/react/src/app/shell/`、`rxdb-admin-template/apps/angular/src/app/shell/`、`rxdb-admin-template/apps/vue/src/app/shell/` —— 各新增绑定 `sync-workbench`、宿主 `sync-group`、替换示例及其单测。
- `rxdb-admin-template/apps/react/src/app/app.tsx`、`rxdb-admin-template/apps/angular/src/app/app.ts`、`rxdb-admin-template/apps/vue/src/app/app-layout.vue` —— 把同步组挂到 `headerEnd`（账号菜单之前），位置标识挂到 `headerStart`；启动时向内核登记团队库工厂。
- `rxdb-admin-template/packages/collaboration/e2e/` —— 同步组的三端浏览器用例（新增）；最终目录以 ADMIN-US-225 的三端外壳用例目录为准。

## References

- [同步、空间与分支体验重做：方案与实施计划](../../plans/sync-workbench-redesign-tasks.md)
- [协作共享契约](../../collaboration-contract.md)：C07、C08
- [Admin 产品决策](../../decisions.md)：D-14、D-15、D-17、D-18
- [ADMIN-EPIC-006](../../epics/ADMIN-EPIC-006.md)
- 前置：[ADMIN-US-225 三端全栈验收基座、角色预置账号与旧验收证据连续性](ADMIN-US-225-fullstack-acceptance-base-evidence-continuity.md)
- 前置：[ADMIN-US-221 团队任务草稿落在 RxDB 工作树](ADMIN-US-221-task-drafts-on-working-tree.md)
- 前置：[ADMIN-US-223 全局会话改用平台 Supabase 会话层：登录、离线身份与跨标签页行为不变，协作包不再自带会话实现](ADMIN-US-223-platform-supabase-session.md)
- 相关：[ADMIN-US-224 团队库接入标准 Supabase 适配器：身份核对、成员授权快照与按权限显隐](ADMIN-US-224-team-database-standard-grants.md)（`useSpaceAccess` 的数据来源）
- 在本故事之上：[ADMIN-US-229 顶栏显式推送](ADMIN-US-229-explicit-push.md)、[ADMIN-US-230 顶栏显式拉取](ADMIN-US-230-explicit-pull-visible.md)、[ADMIN-US-231 同步中心](ADMIN-US-231-sync-center.md)、[ADMIN-US-232 需要处理](ADMIN-US-232-needs-attention-divergence-uncertain-session.md)、[ADMIN-US-237 空间切换器与空间路由](ADMIN-US-237-space-switcher-routes-restore.md)、[ADMIN-US-249 工作分支与分支芯片](ADMIN-US-249-working-branch-and-branch-chip.md)
- 边界相邻：[ADMIN-US-228 术语一次切换](ADMIN-US-228-terminology-switch-e2e-migration.md)、[ADMIN-US-241 角色预设与成员管理](ADMIN-US-241-role-presets-member-management.md)、[ADMIN-US-242 按角色显隐](ADMIN-US-242-role-based-visibility.md)、[ADMIN-US-250 本机一致性保护](ADMIN-US-250-local-consistency-multi-tab-undo-boundary.md)、[ADMIN-US-226 阶段 0 技术验证与平台缺口立项](ADMIN-US-226-tech-validation-platform-gap-stories.md)
- 平台能力：[US-306 工作树与提交操作](../../../../requirements/stories/collaboration/US-306-working-tree-commits.md)
- 平台能力：[US-237 Supabase 会话层：一个客户端负责登录、会话恢复、离线身份与按身份换库，应用不再各写一套](../../../../requirements/stories/adapter/US-237-supabase-session-layer.md)
- 交互形态参照：[平台 US-230 dev-rxdb-supabase 顶栏统一推送与拉取](../../../../requirements/stories/adapter/US-230-supabase-header-sync.md)
