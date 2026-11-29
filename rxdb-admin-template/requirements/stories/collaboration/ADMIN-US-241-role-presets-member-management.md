---
id: ADMIN-US-241
title: 角色预设与成员管理
status: Backlog
priority: High
epic: ADMIN-EPIC-007
created: 2026-11-29
updated: 2026-11-29
tags: [admin, permission, role, membership, collaboration]
dependsOn: [ADMIN-US-203, ADMIN-US-225, ADMIN-US-237]
capabilities: []
---

# 用户故事：角色预设与成员管理

## 作为/我想要/以便

**作为** 空间管理员
**我想要** 在「成员与角色」里给每名成员选一个角色，改角色和移除成员之前先看清后果
**以便** 授权不靠逐人勾六项权限，不会误伤进行中的审核，成员也说得清自己能做什么

## 背景

- 交付阶段：阶段 3，顺序与出口见[计划](../../plans/sync-workbench-redesign-tasks.md#分阶段交付)；归属 [ADMIN-EPIC-007](../../epics/ADMIN-EPIC-007.md)。同阶段的分工：本故事管管理员一侧「怎么改」；[ADMIN-US-233](ADMIN-US-233-permission-change-feedback.md) 管被改的人当下看到什么；[ADMIN-US-242](ADMIN-US-242-role-based-visibility.md) 管每个角色看到哪些菜单、页面与入口；[ADMIN-US-245](ADMIN-US-245-role-based-invite-landing-card.md) 管邀请按角色发出。
- 承接的旧验收：ADMIN-US-203 AC#1（界面呈现）。六项权限独立生效、可叠加、互不隐式授予的服务端语义保留；界面由六列复选框改为角色。旧故事保持 Done 留档，本故事交付时在该 AC 旁注明接替关系。
- 现状（界面）：成员表在协作页的「成员与权限」分区（`rxdb-admin-template/packages/collaboration/src/client/admin-view.ts` 的 `membersTable()`），每名成员一行邮箱加六列权限复选框，逐行点「保存权限」；界面上没有角色名，也没有任何一处告诉管理员这次改动会带来什么。预置账号的权限组合手写在 `rxdb-admin-template/scripts/dev/accounts.mjs`，与服务端没有共用的定义。
- 现状（服务端，本故事不放宽）：改权限与移除都是 `member` 命令（`rxdb-admin-template/packages/collaboration/src/server/membership.ts`）。操作者须持有 manage；新权限集合不得超出操作者自己的；有效成员必须含 read；不能让空间失去最后一名持有 manage 的成员；命令带预期代次，过期即拒。成员、邀请与策略命令对治理行加排他锁（同目录的 `scope.ts`），两条并发的命令按服务端事务先后裁决。
- 两个今天没有人告诉管理员的后果。其一：每条 `member` 命令都让该成员的授权代次加一，而批准只在代次未变时有效（`rxdb-admin-template/packages/collaboration/src/approval.ts` 的 `validApproval()`），所以他已有的批准全部失效，新旧角色都有审核权时也一样，原样再保存一次同样如此。其二：审批阶段的指定审核人名单不随成员权限变化，被降掉审核权的人仍留在名单里，该阶段可能因此没有人能批准。
- 规则来源：五个角色与六项权限的对应、授权来源、「界面层不是安全边界」见[共享契约的下一版规则](../../collaboration-contract.md#下一版规则) C08，批准失效见 C05；方向见[决策](../../decisions.md#d-14单一数据通道) D-18。角色常量由 [ADMIN-US-227](ADMIN-US-227-sync-workbench-kernel-bindings-header.md) 在阶段 1 交付，本故事让成员页、服务端、种子与夹具都引用它。

## 范围边界

### In Scope

- 「成员与角色」页的成员表：每名成员一行，一个角色下拉，五个角色各带一句说明；「自定义…」里保留六项权限
- 权限组合不等于任何角色的成员显示为「自定义」，可以展开查看与修改
- 改角色：保存前的确认写明这次改动适用的后果；保存后服务端从下一条命令起按新权限裁决，其他管理员与被改成员的页面不刷新即反映
- 移除成员：确认写明后果，并列出其名下的分支数与进行中的变更请求数
- 做不了的操作保留入口并写明原因：超出自己权限的角色、空间里最后一名管理员、离线
- 另一名管理员先改了同一成员时不覆盖，提示并显示最新角色
- 账号菜单显示我在当前空间的角色
- 角色常量只有一处定义：成员页、服务端的初始管理员与命令校验、开发种子、E2E 角色夹具共用
- 审计记下变更前与变更后的权限集合

### Out of Scope

- 角色表、全局角色、跨空间角色：服务端授权模型不变（C08），不在本轮
- 实体级、行级、字段级权限：不在本轮；要让不同账号看到不同数据只能拆空间
- 邀请表单与邀请记录按角色呈现、受邀人的默认角色（[ADMIN-US-245](ADMIN-US-245-role-based-invite-landing-card.md)）；245 交付前邀请仍按六项权限勾选
- 被调整成员一侧的即时反馈、「需要处理」条目与角色变更通知（[ADMIN-US-233](ADMIN-US-233-permission-change-feedback.md)）
- 各角色看到哪些菜单、路由与入口，非管理员直达成员页地址时的无权访问页（[ADMIN-US-242](ADMIN-US-242-role-based-visibility.md)）
- 空间切换器里各空间的角色显示（[ADMIN-US-237](ADMIN-US-237-space-switcher-routes-restore.md)）；本故事只保证它与成员表、账号菜单用同一份常量
- 审批阶段与主干保护的配置（[ADMIN-US-243](ADMIN-US-243-space-settings-protection-stages.md)）；本故事只在改角色与移除时提示受影响的阶段
- 成员主动退出空间、管理员移交（[ADMIN-US-244](ADMIN-US-244-self-serve-team-space-lifecycle.md)）；成员表里自己那一行不提供移除
- 被移出成员名下分支的移交（[ADMIN-US-254](ADMIN-US-254-team-branches-transfer.md)）；本故事只列出数量
- 审计条目的可读呈现与筛选（[ADMIN-US-259](ADMIN-US-259-space-audit-log.md)）

## 验收标准

| #   | 前置条件                                                                                                                                             | 操作                                                                                                                           | 预期结果                                                                                                                                                                                                                                                                                                                                                                                  | 状态 |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| 1   | 管理员已进入空间，空间里有 ADMIN-US-225 预置的五个角色账号；分在线、打开后断网、离线冷启动三个场景                                                   | 打开「成员与角色」                                                                                                             | 在线：每名成员一行，显示邮箱与角色下拉，五个账号分别显示为管理员、合并者、编辑者、审核者、只读成员，自己那行标「你」；下拉里五个角色各带一句说明，另有「自定义…」；页面上没有六列权限复选框；没有改动的行「保存」不可用。打开后断网：名单仍在，下拉、保存与移除都保留、可聚焦并读出离线的原因，不排队任何修改，恢复联网后不刷新即可用。离线冷启动：页面写明成员与角色需要联网，不显示名单 | ⬜   |
| 2   | 某成员的权限组合不等于任何角色：查看、评论、合并                                                                                                     | 查看该行；展开「自定义…」，补勾编辑与审核后保存                                                                                | 该行显示「自定义」；展开后六项权限的勾选与实际一致，查看恒为勾选且不能取消；保存后组合等于合并者，该行显示「合并者」，其他成员的角色不变                                                                                                                                                                                                                                                  | ⬜   |
| 3   | 分两个场景：编辑者乙在线，正在该空间的页面上；空间里有两名管理员，其中一名要调整自己                                                                 | 第一场景管理员把乙改为只读成员，在确认框里确认；第二场景管理员把自己改为编辑者并确认                                           | 第一场景：确认框写明乙将不能编辑与推送、乙设备上未推送的修改会保留；保存后成员表里乙为只读成员；乙不刷新，账号菜单里的角色变为只读成员；乙以原会话直接调用推送被服务端拒绝；审计新增一条，含操作者、乙、原角色与新角色。第二场景：确认框写明保存后将不能再管理成员与空间设置；保存后页面不再显示成员表，侧栏的「成员与角色」消失，账号菜单里的角色变为编辑者                              | ⬜   |
| 4   | 需要审核的空间；合并者丙已批准一条进行中的变更请求，并且是某个审批阶段的指定审核人                                                                   | 管理员把丙改为编辑者；之后再改回合并者                                                                                         | 确认框另外写明两点：丙已有的批准会失效；丙是该阶段的指定审核人，改后该阶段还剩几名合格审核者。保存后该变更请求的阶段进度不再计入丙的批准，合并被拒；改回合并者后原批准不恢复，丙重新批准才计入                                                                                                                                                                                            | ⬜   |
| 5   | 分三个场景：操作者持有成员管理但没有合并权；空间里恰有两名管理员；两名管理员（或同一名管理员的两个标签页）同时打开了同一名成员                       | 第一场景给他人选合并者或管理员；第二场景两人同时把对方改为编辑者，剩下的那名管理员再把自己降级；第三场景两边先后保存不同的角色 | 第一场景：含有自己没有的权限的角色保留在下拉里但不可选，写明不能授予自己没有的权限。第二场景：两条里只有先到的成功；剩下的那名管理员自己那行的角色下拉不可用，写明空间至少保留一名管理员。第三场景：后保存的一方被拒，提示已被修改，该行显示最新角色，不覆盖。三个场景去掉界面限制后直接调用（第二场景包括降级自己与移除自己），服务端都拒绝，成员数据没有变化                            | ⬜   |
| 6   | 成员丁名下有 2 条分支，其中 1 条有进行中的变更请求                                                                                                   | 管理员点「移除成员」并确认                                                                                                     | 确认框写明丁将失去该空间的全部权限、只锁这一个空间、账号仍可登录，并列出 2 条分支与 1 条进行中的变更请求不会自动处置；确认后丁从成员表消失，这些分支与变更请求仍在；丁以原会话调用该空间的任何命令都被拒，读该空间的读取投影返回空；审计新增一条                                                                                                                                          | ⬜   |
| 7   | 编辑者与合并者各有一个有效会话，都不持有成员管理                                                                                                     | 查看侧栏；绕过界面直接调用改角色与移除成员，包括把自己改成管理员                                                               | 侧栏没有「成员与角色」；每条命令都被服务端以无权限拒绝，各成员的角色与审计没有变化                                                                                                                                                                                                                                                                                                        | ⬜   |
| 8   | 角色常量及其五处使用：成员页的角色下拉与可否授予的判断、服务端的初始管理员、服务端对改角色与邀请「不得超出操作者权限」的校验、开发种子、E2E 角色夹具 | 运行一致性测试及其负例夹具                                                                                                     | 五处都取自同一个导出，权限组合逐项相同，界面判为不可授予的组合恰好是服务端拒绝的组合；在其中任何一处另写一份权限组合或另写一份判断的夹具被判失败并指出位置                                                                                                                                                                                                                                | ⬜   |
| 9   | 三端（Angular / React / Vue）；ADMIN-US-225 预置的角色账号                                                                                           | 运行同一份成员与角色用例                                                                                                       | 结果、文案与 testid 一致，任一端缺入口即失败                                                                                                                                                                                                                                                                                                                                              | ⬜   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据：尚未实现。交付时按 AC 编号补测试文件与复验命令，三端各有同层证据。

## 技术笔记

未带前缀的路径相对协作包源码 `rxdb-admin-template/packages/collaboration/src/`；以 `packages/`、`apps/`、`scripts/` 开头的相对产品根 `rxdb-admin-template/`。

**角色常量**

- `roles.ts` 由 ADMIN-US-227 新增，含五个预设与由权限集合反查角色的 `roleOf()`。本故事在它上面补两样：按操作者权限判断一组权限可否授予的纯函数（该组权限是操作者权限的子集）；五个角色各一句说明的词条键。
- 「可否授予」前后端用同一个函数：成员页用它决定下拉里哪些角色不可选；`server/membership.ts` 里 `member` 与 `invite` 两处内联的子集判断改为调用它，错误码与文案不变。
- 改为引用它的位置：`server/engine.ts` 的 `bootstrap()`（初始管理员今天写的是 `[...permissions]`）；`scripts/dev/accounts.mjs`（今天手写四组权限数组，合并者由 ADMIN-US-225 补上）；`packages/collaboration/scripts/e2e-fixtures.mjs` 的角色夹具（ADMIN-US-225 新增，暂从 `accounts.mjs` 取）。
- 种子与夹具是 `.mjs`，从协作包的服务端产物 `packages/collaboration/dist/server/` 取常量：`scripts/dev/prepare.mjs` 的 `collaborationServer()` 已这样加载仓储，`dev-stack` 目标已依赖 `admin-collaboration:build-server`。`scripts/dev/accounts.spec.mjs` 里用正则对照 `model.ts` 的写法随之删除。
- 一致性测试用源码扫描（做法同 `domain-free.spec.ts`、`messages.spec.ts`）：协作包、`scripts/dev/` 与三端应用里，除 `model.ts` 的权限全集与测试替身外，不得再出现权限组合的数组字面量。
- 不建角色表，成员行不存角色名。角色始终由权限集合反查，服务端继续按六项权限逐命令裁决（C08）。

**服务端：不新增命令，不改授权规则**

- 权限集合按集合处理：`server/input.ts` 今天的 `list(oneOf(...permissions), 6)` 允许重复项，改为拒绝重复（`invalid`）。`member` 与 `invite` 共用这条规则。
- `member` 命令的结果带上变更前的权限集合与启用状态。`execute()` 把命令与结果一并写进审计详情，回执同样保存，审计从此能还原「原角色 → 新角色」；ADMIN-US-233 的角色变更通知用同一份前后集合。
- `member` 命令现有的四条约束与错误码原样保留：超出操作者权限 `forbidden`；有效成员缺 read `invalid`；最后一名管理员 `state`；代次过期 `stale`。HTTP 层 `forbidden` 对应 403，其余对应 409（`server/handler.ts`）。

**成员表**（`client/admin-view.ts` 的 `membersTable()`、`memberRow()`、`permissionChecks()`）

- 六列复选框换成一个角色下拉加「自定义…」折叠区。折叠区复用 `permissionChecks()`，read 恒选且停用。下拉用 `client/elements.ts` 的 `select()`；不可选的选项用 `disabled` 加说明，不从下拉里移除。
- 行内选择只改本行草稿，点「保存」才发命令。草稿与原值按集合比较相同时保存停用：无变化的命令同样让代次加一、使批准失效。
- 确认框的内容都由已加载的数据推导，不新增读取接口：
  - 新角色没有 edit：固定文案，对方未推送的修改保留（对方那一侧的呈现见 ADMIN-US-233）；
  - 该成员当前持有 review：写明已有批准会失效，不区分新角色是否仍有审核权（原因见背景第 5 条）；
  - 该成员是指定审核人：遍历 `snapshot.policy.stages`，列出阶段名与改后的合格审核者人数（有效、持有 review、在名单内；名单为空则不限）；
  - 改的是自己且新角色没有 manage：写明保存后将不能再管理成员与空间设置；
  - 移除：名下分支数与进行中的变更请求数，用读取来源已有的计数接口（`read-source.ts` 的 `count()`）对只读投影 `admin_tasks`（按 `owner_id`）与 `admin_prs`（按 `author_id` 与状态）计数，不用团队页窗口内的列表，窗口之外的会漏。
- 拒绝的呈现：四种错误码各有可读文案（「不能授予自己没有的权限」「不能移除最后一名管理员」两条词条已在 `messages.ts`）。`stale` 时重读成员表，保留用户刚才的选择作为草稿，并提示已被其他管理员修改。
- 即时生效：命令成功后同一事务经私有频道广播 `changed`（类别含 `members`，`server/signal.ts`），其他管理员的成员表随 `client/controller.ts` 的 `applySignals()` 重绘；被改成员重读授权快照。
- 离线：成员列表来自在线读取的团队页，不落本机。页面打开之后断网时保留已读到的名单，操作全部停用并写明原因；离线冷启动没有名单，只写明需要联网。两种情形都不排队任何成员命令（C07 的显式边界）。
- 自己那一行不提供「移除成员」，离开空间走 ADMIN-US-244 的退出空间；自己是最后一名管理员时，这一行的角色下拉停用并写明原因。
- 审批策略分区（`policyView()`）暂留在本页，由 ADMIN-US-243 移到空间设置页。

**账号菜单**（`client/account-menu.ts`）

- 账号菜单在轻量入口 `auth.ts` 里，首屏就加载，不能引入同步工作台内核。角色行经 ADMIN-US-227 在轻量入口留的登记点取得：内核进入空间时登记「当前空间名与角色」的读取与订阅，离开时撤下。本机数据路由下没有登记，菜单不显示角色行。
- 来源是当前空间库的授权快照（C08），随快照变化重绘；从未取到授权时显示「角色未知」。

**三端对称**

- 成员表、确认框与账号菜单的角色行都是协作包的一份原生 DOM。成员分区已由 ADMIN-US-237 搬到空间路由下，三端沿用它的分区页宿主，不新增页面组件。
- ADMIN-US-237 交付时菜单项叫「成员」，本故事把菜单项与页面标题改为「成员与角色」：三端 `apps/*/src/app/i18n/domain-messages.ts` 的菜单词条与协作包里的页面标题同步改。
- testid（成员行、角色下拉、自定义折叠区、保存、移除、账号菜单角色行）登记进 ADMIN-US-227 的契约文档；文案进 `messages.ts`，中文与英文各一份。

**文案与用例**

- 角色说明的建议稿：管理员「管理成员、角色与空间设置，并拥有合并者的全部能力」；合并者「编辑、评论、审核，并能把修改合并到主干」；编辑者「编辑数据、推送自己的分支并送审，可以评论」；审核者「查看与评论，批准或退回修改，不能编辑」；只读成员「只能查看」。
- `client/admin-view.spec.ts` 的「每个成员一行：邮箱与六项权限的勾选」按新界面重写。`packages/collaboration/e2e/collaboration.spec.ts` 的「六项权限独立生效…」靠管理员反复改同一个账号的权限来覆盖显隐；本故事交付后成员管理的用例改用五个预置账号，按权限逐项显隐的断言归 ADMIN-US-242。

**已知的服务端行为，本故事不改**

- 持有 manage 的自定义成员可以把权限比自己高的成员降级：服务端只校验新集合不超出操作者。
- `public.admin_members` 对全体有查看权的成员可读（迁移 `202611170004_supabase_native.sql`）。隐藏「成员与角色」菜单不等于隐藏成员名单与各人的权限。
- 不依赖平台新能力，没有需要在 ADMIN-US-226 验证的假设。

## 实现文件

- `rxdb-admin-template/packages/collaboration/src/roles.ts`（由 ADMIN-US-227 新增）—— 增加「可否授予」判断与角色说明的词条键
- `rxdb-admin-template/packages/collaboration/src/client/admin-view.ts` —— 成员表改为角色下拉加「自定义…」；改角色与移除的确认框；四种拒绝的呈现
- `rxdb-admin-template/packages/collaboration/src/client/admin-view.spec.ts` —— 先写红测试：角色下拉、自定义、无变化不保存、确认框各项后果、`stale` 后保留草稿
- `rxdb-admin-template/packages/collaboration/src/client/account-menu.ts` —— 增加当前空间与角色一行
- `rxdb-admin-template/packages/collaboration/src/client/account-menu.spec.ts` —— 角色行随快照变化、本机数据下不出现、授权未知时的文案
- `rxdb-admin-template/packages/collaboration/src/auth.ts` —— 账号菜单读取当前空间与角色的登记点（沿用 ADMIN-US-227 留的那一个）
- `rxdb-admin-template/packages/collaboration/src/server/membership.ts` —— `member` 命令的结果带上变更前的权限集合与启用状态
- `rxdb-admin-template/packages/collaboration/src/server/input.ts` —— 权限集合拒绝重复项
- `rxdb-admin-template/packages/collaboration/src/server/engine.ts` —— `bootstrap()` 的初始管理员权限取自角色常量
- `rxdb-admin-template/packages/collaboration/src/server/engine.spec.ts` —— 红测试：重复权限被拒、审计带变更前集合、两名管理员互相降级只成一条、改回角色后旧批准不恢复
- `rxdb-admin-template/packages/collaboration/src/role-consistency.spec.ts`（新增）—— 五处引用同一导出的一致性测试与源码扫描的负例夹具
- `rxdb-admin-template/packages/collaboration/src/messages.ts` —— 页面、角色说明、确认框与拒绝原因的中英文词条
- `rxdb-admin-template/apps/react/src/app/i18n/domain-messages.ts`、`rxdb-admin-template/apps/angular/src/app/i18n/domain-messages.ts`、`rxdb-admin-template/apps/vue/src/app/i18n/domain-messages.ts` —— 侧栏菜单项改称「成员与角色」
- `rxdb-admin-template/scripts/dev/accounts.mjs` —— 权限组合改为取自协作包的角色常量
- `rxdb-admin-template/scripts/dev/accounts.spec.mjs` —— 删除正则对照，改为断言取自常量
- `rxdb-admin-template/packages/collaboration/scripts/e2e-fixtures.mjs` —— 角色夹具改为取自角色常量
- `rxdb-admin-template/packages/collaboration/e2e/collaboration.spec.ts` —— 成员管理相关步骤改用角色下拉与预置账号
- `rxdb-admin-template/packages/collaboration/e2e/shell/`（由 ADMIN-US-225 新增的目录）—— 成员与角色的三端用例（新增）：改角色、自定义、移除、并发与绕过界面的负例
- `rxdb-admin-template/packages/collaboration/README.md` —— testid 契约补成员页与账号菜单的角色行

## References

- [同步、空间与分支体验重做：方案与实施计划](../../plans/sync-workbench-redesign-tasks.md)
- [协作共享契约](../../collaboration-contract.md)：C08（角色与权限、授权来源、界面层不是安全边界）、C05（撤权使已有批准失效）
- [决策 D-14～D-24](../../decisions.md#d-14单一数据通道)：D-18
- [ADMIN-EPIC-007](../../epics/ADMIN-EPIC-007.md)
- 前置：[ADMIN-US-203 团队操作权限与服务端隔离](ADMIN-US-203-permission-server-isolation.md)
- 前置：[ADMIN-US-225 三端全栈验收基座、角色预置账号与旧验收证据连续性](ADMIN-US-225-fullstack-acceptance-base-evidence-continuity.md)
- 前置：[ADMIN-US-237 空间切换器、空间路由与上下文恢复](ADMIN-US-237-space-switcher-routes-restore.md)
- 角色常量与轻量入口的登记点：[ADMIN-US-227 同步工作台内核、三端同名绑定与顶栏同步组](ADMIN-US-227-sync-workbench-kernel-bindings-header.md)
- 同阶段：[ADMIN-US-233 权限变化的即时反馈](ADMIN-US-233-permission-change-feedback.md)、[ADMIN-US-242 按角色显隐：菜单、路由、顶栏与页面入口同一口径](ADMIN-US-242-role-based-visibility.md)、[ADMIN-US-243 空间设置：主干保护与审批阶段配置](ADMIN-US-243-space-settings-protection-stages.md)、[ADMIN-US-244 自助创建团队空间与空间生命周期](ADMIN-US-244-self-serve-team-space-lifecycle.md)、[ADMIN-US-245 邀请：按角色、落地卡片一键加入](ADMIN-US-245-role-based-invite-landing-card.md)
- 后续：[ADMIN-US-254 团队分支：看见同事在改什么，并能移交](ADMIN-US-254-team-branches-transfer.md)、[ADMIN-US-259 空间审计日志](ADMIN-US-259-space-audit-log.md)
- 旧故事：[ADMIN-US-202 团队邀请、成员与工作区选择](ADMIN-US-202-team-membership-workspace.md)（AC#5 的移除成员保留，入口换到新成员表）、[ADMIN-US-209 数据 PR 审核、批准与要求修改](ADMIN-US-209-review-approval.md)（撤权使批准失效）、[ADMIN-US-216 多级审批与可配置合并规则](ADMIN-US-216-multi-level-approval.md)（指定审核人）
