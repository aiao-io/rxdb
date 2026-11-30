---
id: ADMIN-US-244
title: 自助创建团队空间与空间生命周期
status: Backlog
priority: High
epic: ADMIN-EPIC-007
created: 2026-11-29
updated: 2026-11-29
tags: [admin, space, team, lifecycle, quota, security, collaboration]
dependsOn: [ADMIN-US-220, ADMIN-US-233, ADMIN-US-241, ADMIN-US-243]
capabilities: [rxdb:US-029, rxdb:US-039]
---

# 用户故事：自助创建团队空间与空间生命周期

## 作为/我想要/以便

**作为** 想和同事一起维护一份数据的登录用户，以及之后负责这个空间的管理员和其中的成员
**我想要** 自己创建团队空间并选好修改怎样进入主干，之后能改名、归档与恢复；不想留在某个空间时能自己退出，空间里唯一的管理员退出前先交给别人
**以便** 开始协作不用找运维跑初始化脚本，空间不用了也有明确的收尾方式

## 背景

- 交付阶段：阶段 3，顺序与出口见[计划](../../plans/sync-workbench-redesign-tasks.md#分阶段交付)；归属 [ADMIN-EPIC-007](../../epics/ADMIN-EPIC-007.md)。阶段 3 的出口之一是「新账号不经运维完成创建空间 → 邀请 → 对方加入；自助建空间通过安全评审」，其中邀请与加入归 [ADMIN-US-245](ADMIN-US-245-role-based-invite-landing-card.md)。
- 现状（创建）：空间只能由运维创建。部署期命令行 `server/bootstrap.ts`（协作包 `rxdb-admin-template/packages/collaboration/src/` 下，本节其余路径同此前缀）以迁移所有者的连接调用 `CollaborationRepository.initialize()`，一个事务写下治理行、第一版审批策略、数据模式、初始管理员、主干起点、主干头与版本行。命令入口用的专用数据库角色 `admin_collaboration` 对治理行、主干头投影与版本行都没有 INSERT 权限（迁移 `202611180001_service_role.sql`），浏览器没有任何创建入口。没有空间的账号登录后只看到「暂无可访问团队，请接受邀请。登录不会自动成为管理员。」（`client/team-picker.ts`）。
- 现状（生命周期）：引擎的命令清单（`model.ts` 的 `Command`）里没有改名、归档、恢复与退出。成员关系只能由持有 manage 的人用 `member` 命令改（`server/membership.ts`），普通成员不能自己离开；空间名称在初始化后不可改；专用角色对治理行只能更新两个版本号。
- 为什么要变：阶段 1～2 的空间靠种子或脚本预置，新账号没有空间可进。[D-21](../../decisions.md) 决定自助创建走窄口径：只新增一条定义者函数，负责专用角色做不了的三处插入，并在函数内强制每个账号的上限与幂等；其余初始化行仍由引擎以专用角色写入；可信初始化脚本保留。契约 C01、C06、C08、C10 的对应修订见[共享契约的下一版规则](../../collaboration-contract.md#下一版规则)。这是对「专用角色不能新建工作区」这一最小权限设计的一次有意放宽，须单独通过安全评审。
- 承接的旧验收：ADMIN-US-202 AC#2（无团队只能等待邀请）。它的「显示可访问的空间」由 [ADMIN-US-237](ADMIN-US-237-space-switcher-routes-restore.md) 接替，本故事只给「无空间」增加自助创建这条路；「不自动成为管理员、不进入别人的数据」继续成立。ADMIN-US-202 AC#10、AC#11 的可信初始化入口保留。[ADMIN-US-220](ADMIN-US-220-supabase-only-deployment.md) AC#4 的专用角色权限清单因本故事更新后复验。旧故事保持 Done 留档，本故事交付时在对应旧 AC 旁注明接替关系。

## 范围边界

### In Scope

- 创建向导：名称、「几个人一起用」、按人数预选并可改的主干保护；创建者成为管理员并直接进入空的空间；选需要审核时，结果提示写明还要邀请能批准的人，「邀请成员」直接打开邀请表单的角色下拉
- 空间标识由服务端分配：创建命令只收名称、主干保护档位与幂等键，空间标识由建空间函数生成 UUID，带了空间标识即拒绝；种子、E2E 夹具与部署初始化走可信初始化路径，不经自助命令
- 每个账号可自助创建的团队空间数上限：默认 5 个，由部署者配置，在数据库函数内强制；达到上限时创建入口保留、停用并写明已创建数与上限；上限为 0 时不出现创建入口
- 创建只接受认证服务确认过邮箱的账号；离线、回执丢失后重试、未保存输入、名称不合格各有明确结果
- 管理员改名：空间内成员不刷新即看到新名称，留审计
- 管理员归档与恢复：归档前列出尚未进入主干的分支与进行中的变更请求；归档期间全员只读并由服务端强制，各页常驻说明、入口写明原因、角色显示不变；恢复后回到归档前的状态
- 成员退出空间：退出前写明此设备的未推送修改并可先导出修改清单，写明名下遗留的分支与变更请求；退出后本机副本锁定保留并常驻说明；名下有进行中的分支或变更请求时通知管理员，没有时不发通知
- 退出后空间里不再有六项俱全的有效成员时（例如唯一的管理员，另有只持有成员管理的自定义成员也一样），退出前必须在确认框里指定接任者，接任者被授予管理员角色；服务端按同一条不变式拒绝不先接任的退出（C08）
- 安全负例：绕过界面直接写表、直接调用函数、越过上限、在请求里自带空间标识、未验证邮箱、非管理员的生命周期命令、归档期间的写命令
- 自助创建的空间与可信初始化脚本创建的空间结构与行为一致

### Out of Scope

- 组织层级、跨空间共享与计费：不在本轮（Epic 007 非目标）
- 永久删除空间：不在本轮；契约 C08 规定不提供
- 个人空间的自动创建：[ADMIN-US-266](ADMIN-US-266-personal-space.md)，它复用本故事的建空间函数
- 邀请成员与受邀加入：[ADMIN-US-245](ADMIN-US-245-role-based-invite-landing-card.md)；本故事只在创建成功的提示里给出邀请入口
- 空间切换器、空间路由与无权访问页本身：[ADMIN-US-237](ADMIN-US-237-space-switcher-routes-restore.md)；本故事在切换器里增加「创建团队空间…」「退出空间」两个入口与「已归档」标记
- 没有空间时的引导页与空的空间的空态：[ADMIN-US-240](ADMIN-US-240-first-use-guidance-empty-states.md)；本故事提供它要读的「自助创建是否开放、已创建数与上限」
- 空间设置页本身与创建之后修改主干保护：[ADMIN-US-243](ADMIN-US-243-space-settings-protection-stages.md)；本故事在该页增加改名、归档与恢复
- 不退出的管理员交接（把别人设为管理员、把自己降级）：就是改角色，归 [ADMIN-US-241](ADMIN-US-241-role-presets-member-management.md)
- 成员被管理员移出后的界面反馈、只锁该空间的本机副本：[ADMIN-US-233](ADMIN-US-233-permission-change-feedback.md)；主动退出复用同一套处理
- 「此设备上的数据」、未推送修改的导出与本机副本的移除：[ADMIN-US-234](ADMIN-US-234-device-only-content-protection.md)
- 退出或被移出的成员名下分支的移交：[ADMIN-US-254](ADMIN-US-254-team-branches-transfer.md)；本故事只通知管理员数量。阶段 3～4 这些分支保持原状、没有移交手段，退出确认框与通知如实写明「变更请求可以关闭，分支移交随后提供」，计划「分阶段与过渡」登记为接受，254 交付时改写这两处并在通知上加动作
- 需要审核的空间里没有人能批准时，变更请求页上的说明与出路：[ADMIN-US-263](ADMIN-US-263-single-screen-review-merge-checklist.md)（阶段 6）；本故事只在创建成功的提示里写明
- 通知表的类别与详情两列：[ADMIN-US-233](ADMIN-US-233-permission-change-feedback.md) 的迁移引入；通知进入顶栏铃铛：[ADMIN-US-265](ADMIN-US-265-review-inbox-notifications-presence-in-shell.md)。本故事只增加「成员离开后的遗留」一类及其渲染
- 审计页与事件的可读句式：[ADMIN-US-259](ADMIN-US-259-space-audit-log.md)；本故事只在现有的审计动作标签里补新动作的名称
- 每个空间的版本数与存储配额：[ADMIN-US-248](ADMIN-US-248-space-scale-quota-retention.md)
- 注册限制与反滥用：不在本轮；部署者可以把上限设为 0 关闭自助创建

### 前置的平台能力

- 不依赖平台新能力。平台的团队成员与邀请能力（[US-239](../../../../requirements/stories/adapter/US-239-supabase-team-membership-realtime.md)）仍是 Backlog，继续用产品私有的协作服务端。
- 已有并直接使用：授权快照来源 `public.rxdb_caller_grants()` 与本地写入口按快照拒绝（[US-029](../../../../requirements/stories/core/US-029-rbac-owner-role-permission.md)、[US-039](../../../../requirements/stories/core/US-039-instance-access-scope.md)），归档期间的只读靠它落到实体页。

## 验收标准

| #   | 前置条件                                                                                                                                                        | 操作                                                                                                                                                                                                                                                                                                                                                                                                       | 预期结果                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | 状态 |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| 1   | 在线；账号甲刚用邮箱验证码登录，没有任何团队空间；账号乙已登录，也没有团队空间                                                                                  | 甲在空间切换器底部点「创建团队空间…」，填名称「市场部」；对「几个人一起用」先选「1～2 人」，再改选「3 人及以上」，然后把主干保护手动改回「直接推送」，点创建。之后乙创建「设计组」，保留「3 人及以上」预选的需要审核，创建成功后点结果提示里的「邀请成员」                                                                                                                                                 | 选「1～2 人」时预选直接推送，选「3 人及以上」时预选需要审核，两档各有一句说明，手动改过之后以所选为准。创建成功后甲直接进入「市场部」：数据页没有任何记录，切换器列出它且甲的角色是管理员，空间设置显示主干保护为直接推送，审计里有一条甲创建空间的条目，动作显示为可读名称，详情带所选的主干保护，结果提示给出「邀请成员」入口。乙的切换器里没有「市场部」，乙直接打开它的地址得到无权访问页。乙进入「设计组」后的结果提示另有一句：空间里还没有能批准你修改的人，至少再邀请一名审核者、合并者或管理员，你自己发起的变更请求才有人能批准；点「邀请成员」打开邀请表单，焦点落在角色下拉上。甲在「市场部」的结果提示没有这一句                                                                                                                                                                                                                                        | ⬜   |
| 2   | 每个账号的上限为默认的 5 个；甲已自助创建 4 个团队空间，其中 1 个已归档；另有 1 个由可信初始化脚本创建、甲担任管理员的空间。另有一个把上限设为 0 的部署         | 甲在两个标签页的向导里同时各点一次创建，随后再展开空间切换器；在上限为 0 的部署上，已登录的账号丙展开空间切换器                                                                                                                                                                                                                                                                                            | 同时发出的两次只有一次成功；另一次被拒，写明已创建 5 个、上限 5 个，被拒的请求不留下任何空间。之后甲的「创建团队空间…」保留、可聚焦但停用，写明已达上限 5 个。已归档的空间计入已创建数，脚本创建的空间不计入。上限为 0 的部署上，丙的切换器里没有「创建团队空间…」                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | ⬜   |
| 3   | 分四个场景：设备离线；创建请求已发出但回执丢失；当前页面的表单有未保存输入；名称为空或超过 64 个字符                                                            | 离线场景查看切换器里的创建入口；其余场景点「创建团队空间…」，填好后点创建，回执丢失的场景在向导里点「重试」                                                                                                                                                                                                                                                                                                | 离线：创建入口保留但停用，写明需要联网，不留下待确认的请求；改名、归档、恢复与退出的入口离线时同样停用并写明原因。回执丢失：向导不显示成功，写明结果未确认并给出「重试」；重试复用原请求，得到同一个空间，切换器里只有一个「市场部」，已创建数只加 1。未保存输入：创建被拦下并定位到表单，空间未建。名称不合格：向导内写明原因，不发请求                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | ⬜   |
| 4   | 甲是「市场部」的管理员；成员乙正开着该空间的页面，成员丙在另一个空间                                                                                            | 甲在空间设置把名称改为「市场与品牌」并保存                                                                                                                                                                                                                                                                                                                                                                 | 乙不刷新，切换器与页面上的空间名都变为新名称；丙下一次展开切换器时看到新名称。审计有一条改名，详情带原名称与新名称。各成员的本机副本、当前分支与未推送修改不变。新名称为空或超过 64 个字符时被拒并说明原因                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | ⬜   |
| 5   | 「市场部」有 2 条已推送但尚未进入主干的分支与 1 条进行中的变更请求；编辑者乙在此设备上另有 2 项未推送修改                                                       | 甲在空间设置点「归档空间」并确认；乙不刷新观察并尝试推送；之后甲点「恢复空间」                                                                                                                                                                                                                                                                                                                             | 确认框列出 2 条尚未进入主干的分支与 1 条进行中的变更请求，并写明其他成员设备上未推送的修改无法统计、归档后全员只能浏览与拉取。归档后全体成员不刷新即只读：空间内每个页面常驻写明空间已归档、只能浏览与拉取、管理员恢复后恢复原有功能，管理员在这条说明上另有前往恢复的入口；实体页的行只读并写明空间已归档；各角色原本可用的推送、合并、评论、批准与退回修改、成员与邀请、空间设置的保存入口保留、可聚焦但停用，写明空间已归档；需要编辑权的新建分支、送审、恢复到某个版本与「从本机数据导入…」入口不出现；账号菜单仍显示原角色并标明空间已归档；浏览与拉取照常；切换器把它标为已归档。乙的 2 项修改仍在，推送停用并写明空间已归档，不写成角色变化；乙的需要处理里有一条，写明空间已归档、未推送 2 项，只存在于此设备，可导出修改清单。恢复后主干保护、成员与角色、分支与变更请求都与归档前相同，乙的 2 项可以推送，那一条与常驻说明自动消失。归档与恢复各有一条审计 | ⬜   |
| 6   | 编辑者乙在「市场部」：此设备有 2 项未推送修改，名下有 1 条已推送的分支与 1 条进行中的变更请求；乙还加入了另一个空间；乙在同一浏览器另开着一个「市场部」的标签页 | 乙在切换器里点「退出空间」并确认                                                                                                                                                                                                                                                                                                                                                                           | 确认框写明：此设备的 2 项未推送修改会锁定保留、不会上传，退出后不能再导出，确认前可以导出修改清单；名下 1 条分支与 1 条变更请求不会自动处置：变更请求可以由有合并权的成员在变更请求页关闭；分支保持原状、内容不丢，分支移交随后提供；此浏览器有 2 个标签页开着「市场部」，确认后都会离开；重新加入需要新的邀请。另一个标签页的表单有未保存输入时，退出被拦下并指出那个标签页，输入不丢。确认后乙的两个标签页都离开「市场部」，到另一个空间，并常驻说明已退出「市场部」、此设备保留 2 项未推送修改；「市场部」从乙的切换器消失，在「此设备上的数据」里标为已锁定并显示 2 项；乙的账号保持登录。其他成员不刷新，成员表里不再有乙，乙此前的批准不再计数。每名管理员各收到一条通知，写明乙已退出、名下有 1 条进行中的分支与 1 条进行中的变更请求，变更请求可以在变更请求页关闭，分支保持原状、分支移交随后提供。审计有一条乙退出了空间                                   | ⬜   |
| 7   | 甲是「市场部」唯一的管理员（六项俱全），乙是编辑者，丙是持有成员管理、没有合并权的自定义成员；甲名下没有进行中的分支与变更请求；另一个空间里只有甲一名成员      | 甲先以有效会话绕过界面，不指定接任者直接调用退出；再在两个空间分别点「退出空间」；在「市场部」先不选接任者，再选乙接任管理员并确认                                                                                                                                                                                                                                                                         | 绕过界面的退出被服务端拒绝，甲仍是成员、权限不变，成员表与审计都没有变化。「市场部」：丙持有成员管理也不算接任，不选接任者不能退出；确认框写明接任者将成为管理员、乙已有的批准会因角色调整失效；选乙并确认后乙成为管理员、甲退出，乙不刷新即出现成员与角色、空间设置入口，审计依次有角色调整与退出两条；甲名下没有遗留，乙与丙都不收到成员离开的通知。只有甲一人的空间：写明没有可接任的成员，不能退出，可以改为归档                                                                                                                                                                                                                                                                                                                                                                                                                                                 | ⬜   |
| 8   | ADMIN-US-225 预置的角色账号；一个已归档的空间；甲已达上限                                                                                                       | 以各账号的有效会话绕过界面直接请求：向工作区表、主干头与版本行插入或改写；直接调用建空间的数据库函数；甲达上限后调用创建；在创建请求里自带空间标识调用创建，一次取一个已存在空间的标识，一次取一个尚未使用的可读标识；认证服务未确认邮箱的会话调用创建；非管理员调用改名、归档与恢复；在已归档的空间里以管理员与合并者的会话调用推送、合并、评论、邀请与改角色。另外，未达上限的乙用甲用过的幂等键调用创建 | 前面各项全部被拒，数据库里没有新增或改动的行。自带空间标识的两次请求得到同一种拒绝（请求字段不合法），与该标识是否存在无关；自助创建的空间标识只能由服务端生成，调用方无法指定。乙用甲的幂等键得到一个新的空间，不是甲的空间，返回内容也看不出这个键被别人用过。非管理员的界面上没有改名、归档与恢复入口。协作专用数据库角色自己仍不能直接插入工作区行、主干头与版本行，只能经建空间函数。新建的空间主干为空，创建路径不写入任何业务数据                                                                                                                                                                                                                                                                                                                                                                                                                             | ⬜   |
| 9   | 两个主干保护相同的空间：一个由可信初始化脚本创建，一个自助创建；三端（Angular / React / Vue）                                                                   | 比对两个空间在服务端的初始结构；三端在两个空间各跑同一份用例：邀请、保存、推送、合并、拉取、改名、归档与恢复、退出                                                                                                                                                                                                                                                                                         | 两个空间的初始结构逐项一致：管理员的六项权限、空的主干与起点、第一版主干保护与数据模式、工作区版本行（`revision` 为 0、`audit_count` 为 1）；差别只有空间标识与名称、脚本的初始化密钥或自助创建的创建者与幂等键，以及创建这条审计的动作名。两个空间的行为一致；三端结果、文案与 testid 一致                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | ⬜   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据：尚未实现。交付时按 AC 编号补测试文件与复验命令，三端各有同层证据。

## 交付阶段

1. 步骤一，创建路径：建空间函数、创建命令、向导与安全评审。对应 AC#1、AC#2、AC#3 的创建部分、AC#8 里与创建有关的各项，以及 AC#9 的结构比对和当时已有的用例。阶段 3 出口里的「新账号自助建空间」与「通过安全评审」靠这一步，安全评审未通过不合入。
2. 步骤二，改名、归档与恢复。对应 AC#4、AC#5、AC#8 的其余各项；AC#5 的「需要处理」条目依赖 ADMIN-US-233 已合入。
3. 步骤三，退出与接任。对应 AC#6、AC#7，并把改名、归档与恢复、退出补进 AC#9 的三端用例；依赖 ADMIN-US-233 的「只锁该空间」与通知类别已合入。

三步都在阶段 3 内完成，全部 AC 通过后故事才标 Done。步骤三不能延后：ADMIN-US-241 的成员表不给自己那一行「移除」，它是成员自行离开空间的唯一入口。

## 技术笔记

未带前缀的路径相对协作包源码 `rxdb-admin-template/packages/collaboration/src/`；以 `rxdb-admin-template/` 开头的是仓库根路径。

- **窄口径的边界**。专用角色今天缺的恰好是三处 INSERT：`admin_private.workspaces`、`public.admin_shared`、`public.admin_workspace_versions`；成员、策略、数据模式、版本、引用与审计它都能插入（`202611180001_service_role.sql`）。新迁移只加一条定义者函数补这三处，不给专用角色任何新的表级 INSERT。函数 `SECURITY DEFINER`、`SET search_path = ''`，收回 PUBLIC、anon、authenticated 的执行权，只授给 `admin_collaboration`；浏览器经 PostgREST 调不到它。
- **空间标识由函数分配，不由调用方给出**。客户端任选标识时，「创建成功」与「被拒」本身就暴露一个可猜的标识（例如可信初始化常用的 `acme`）是否已被占用，统一拒绝文案也消除不了这个差别；普通用户还能抢先建出部署方日后要用可信初始化建的标识，初始化随后因「初始化参数与已有团队归属不一致」失败（`server/repository.ts` 的 `initialize()`）。所以自助创建与个人空间的标识一律由函数生成，请求里只有幂等键；可信初始化仍由部署方指定标识，行为不变。开发种子（`scripts/dev/prepare.mjs`）与 E2E 夹具（`packages/collaboration/scripts/e2e-fixtures.mjs`）今天都以迁移所有者的连接调 `CollaborationRepository.initialize()`，属于可信初始化路径，继续指定标识，不经自助命令。
- **函数内做的事**，按顺序：
  1. 校验入参：幂等键符合命令标识规则（`server/input.ts` 的 `id`：字母、数字、下划线与连字符，1～128 位）；名称符合下文的名称规则；应用标识由命令入口取部署值传入，不来自请求。函数没有空间标识入参。
  2. 按创建者取事务级咨询锁，同一账号的并发创建串行执行。
  3. 幂等：按（创建者、幂等键）查治理行，已有就返回那个空间的标识，不再插入，也不比对名称与档位（客户端重试只复用原请求）。幂等键只在同一创建者内有意义：别的账号用同一个键得到的是它自己的新空间，看不出这个键被用过。（创建者、幂等键）上建部分唯一索引，作为咨询锁之外的第二道保证。
  4. 上限：统计该创建者累计自助创建的团队空间数（含已归档的，以及创建者后来已退出或已不是管理员的），达到上限即拒绝。上限存放在只有迁移所有者能改的位置，由函数自己读取，不由调用方传入；为 0 即关闭自助创建。
  5. 生成空间标识：`gen_random_uuid()` 的文本形式（36 位，只含十六进制字符与连字符），满足命令标识规则与表上的 `workspaces_topic_safe` 约束。
  6. 插入治理行（空间标识、名称、创建者、幂等键、数据模式版本、策略版本、状态）、主干头投影（初值为传入的起点版本标识）与版本行，返回空间标识。
- **命令入口怎么接**。`server/handler.ts` 的 `route()` 今天只认 `POST /workspaces/:teamId/:appId/commands`，`server/service.ts` 的 `runCommand()` 在工作区不存在时一律 `forbidden`。创建不走这条路径：新增 `POST /spaces`，请求体是创建命令，只有名称、主干保护档位与 `operationId` 三个字段（ADMIN-US-266 再加空间类型），不带空间标识与应用标识；带了即按「请求字段不合法」拒绝（`server/input.ts` 的 `object()` 今天就拒绝未登记的字段）。`operationId` 就是幂等键，向导在每次点创建时生成（`crypto.randomUUID()`），重试时复用；结果返回服务端分配的空间标识与部署的应用标识，客户端据此进入新空间。处理分三步：
  1. 邮箱确认：本地验签得到的身份 `verified` 恒为 true（`server/identity.ts` 的 `checkClaims()`），只证明会话有效。创建与接受邀请一样先走 `identities.confirm()`，用调用者自己的令牌向 Auth 确认邮箱已验证，不用 service role。
  2. 应用标识与数据模式清单由部署给出，不由浏览器指定：`rxdb-admin-template/packages/collaboration/scripts/build-edge.mjs` 今天不打包清单，`server/bootstrap.ts` 从 `ADMIN_SCHEMA_FILE` 读文件。改为清单与应用标识随函数打包（Node 入口从环境读同一份），创建命令一律用部署的应用标识，浏览器无从指定；应用标识经 `GET /config` 下发给浏览器。装配结果经 `server/runtime.ts` 放进 `EngineOptions`（`server/engine.ts`，今天只有 `checks` 一项，增加部署清单与应用标识两项）：创建命令用它写第一版数据模式；[ADMIN-US-246](ADMIN-US-246-entity-space-declaration-schema-rollout.md) 让 `schema` 命令只接受部署清单时读的也是这一项，测试照旧经 `EngineOptions` 注入夹具清单。
  3. `server/repository.ts` 增加创建方法：一个事务里先用 `server/engine.ts` 的 `rootCommit()` 生成起点版本，以它的标识调建空间函数，取得空间标识（幂等命中时直接返回既有空间，不写其余各行）；再以这个空间标识与起点版本调 `bootstrap()`（它今天在内部生成起点，改为可接收外部传入的起点），复用 `create()` 里其余各行的写入。`server/engine.ts` 的 `bootstrap()` 今天把策略写死为一个审核阶段、审计动作写死为 `bootstrap`，改为接收初始阶段与审计动作：可信初始化仍为 `bootstrap`，自助创建取创建命令的类型名（与其余命令同样以命令类型为审计动作，ADMIN-US-259 的完备性测试从命令清单即可取到）。初始阶段取 [ADMIN-US-243](ADMIN-US-243-space-settings-protection-stages.md) 新增的 `protection.ts` 里的 `stagesFor()`：直接推送为空数组，需要审核为与今天默认策略逐字相同的一个阶段。两条路径共用同一段建行代码，初始行逐项相同（工作区版本行的 `revision` 为 0、`audit_count` 为 1），AC#9 的结构比对据此成立。
- **向导的两档**。向导只提供直接推送与需要审核两档：多级审批没有规范形态（`stagesFor()` 不给它默认阶段），要逐阶段配置，创建后到 ADMIN-US-243 的设置页修改。按人数预选：1～2 人为直接推送，3 人及以上为需要审核（C10）；用户手动改选后不再随人数跳动。创建命令只接收档位，服务端按 `stagesFor()` 展开，不接收浏览器拼出的阶段配置；单测断言两档各自的 `protectionOf(stagesFor(档))` 等于该档，设置页与审计显示的档位因此与向导所选一致。
- **需要审核一档的缺人提示**。需要审核的默认策略是一个阶段、所需 1 人、不限名单（`server/engine.ts` 的 `bootstrap()`），作者不能审核自己的变更请求（`server/governance.ts` 的 `review()`）。刚建好的空间只有创建者一人，ADMIN-US-245 给需要审核空间的受邀默认角色又是编辑者（没有 review），所以不提示的话，创建者第一次送审就没有人能批准，而变更请求页上的缺人说明与出路要到 ADMIN-US-263（阶段 6）才有，ADMIN-US-243 设置页的「恰好等于所需人数」提示创建者也不会去看。条件只看所选档位，不另读成员：选需要审核时，创建成功的结果提示加一句「空间里还没有能批准你修改的人，至少再邀请一名审核者、合并者或管理员，你自己发起的变更请求才有人能批准」（三个角色都持有 review，C08）；直接推送一档没有这一句。提示里的「邀请成员」打开 ADMIN-US-245 的邀请表单并把焦点放在角色下拉上，默认角色仍按 245 的规则给出，本故事不改。阶段 3～5 之间关掉提示之后不再出现第二处说明，这一段空档登记在计划的「分阶段与过渡」。
- **幂等不靠回执**。创建的重试由函数按（创建者、幂等键）返回既有空间，不写 `admin_private.operations`，与 `initialize()` 的做法一致。脚本创建的空间没有创建者记录，不计入任何账号的上限。回执丢失后用户不点「重试」而直接关闭向导时，不留待确认记录：已建成的空间在下一次在线读取切换器时出现，没有建成则不出现。
- **治理行的新列与列级授权**。新列：状态（active / archived）、创建者、创建幂等键。专用角色增加 `SELECT (status)` 与 `UPDATE (name, status)`，创建者与幂等键不授予它（只有函数读写）。`public.admin_workspaces` 投影带出状态，供切换器标记已归档。迁移幂等、可重复执行，登记到 `rxdb-admin-template/deploy/migrations.json`；`rxdb-admin-template:migration-check` 的目录快照与 `server/service-role.integration.spec.ts` 的权限断言同批更新（ADMIN-US-220 AC#4、ADMIN-US-217 AC#1 复验）。
- **已创建数与上限的读取**。新增一个只读函数，返回调用者自己的已创建数与上限，只授给 authenticated；切换器的创建入口、向导与 ADMIN-US-240 的引导页读它：上限为 0 时不出现创建入口，已达上限时入口保留、停用并写明上限。它不返回别人的任何信息。离线时不读，入口按离线规则停用。创建成功后，客户端把新空间写进 ADMIN-US-237 的切换器缓存（`client/space-directory.ts`）并重读已创建数，不等下一次展开切换器。
- **名称规则**。去掉首尾空白后 1～64 个字符，不要求唯一（两个空间可以同名，切换器靠角色与已归档标记区分），向导、改名与服务端用同一条规则。`server/input.ts` 现有的 `label` 只要求非空、不超过 10000 个字符，创建与改名命令另用这条规则；可信初始化脚本不受此限。
- **四条新命令**：改名、归档、恢复、退出。四条都改治理行或成员行，加入 `server/scope.ts` 的 `exclusive`（治理行排他锁），与在途的普通命令按提交顺序裁决。改名、归档、恢复要求 manage；退出只要求是有效成员。各留一条审计，详情不含邮箱；改名的结果带原名称，审计详情因此同时有原名称与新名称（ADMIN-US-259 的可读文案读它）。ADMIN-US-259（阶段 5）交付前，审计仍是现有的折叠表：创建、改名、归档、恢复、退出五个新动作的名称补进 `client/pr-view.ts` 的 `auditLabels`，否则表里显示内部动作名；259 交付时这些标签并入它的事件文案登记表。
- **入口的登记**。在 ADMIN-US-242 的功能权限表（`space-features.ts`）登记三行：空间改名、归档与恢复（manage，团队空间，无权时菜单与入口不出现）；退出空间（有效成员，团队空间）；对应命令加进 `server/space-features.contract.spec.ts` 的矩阵。改名、归档与恢复放在 ADMIN-US-243 设置页的分区登记表里，登记一个「空间」分区（所需功能键取改名、归档与恢复那一行），排在「主干保护」之后；退出与创建入口在 ADMIN-US-237 的切换器里。创建团队空间是账号级入口，不属于任何空间，不进功能权限表，开放与否由已创建数与上限决定。
- **归档的服务端强制**。治理行为 archived 时，`engine.ts` 的 `plan()` 与 `execute()` 在授权与回执判定之后、分派之前拒绝除恢复、退出与标记通知已读之外的全部命令，错误码单列（建议 `archived`，HTTP 层按 `statusOf()` 的缺省落到 409），客户端据此写明原因。归档之前已成功的请求用原幂等键重放时照常返回原回执（C06），不因归档改判为失败。这是状态检查，不改 `authorize()` 的权限口径。归档期间角色调整同样被拒（C08），所以已归档空间里唯一一名六项俱全的管理员要退出，须先恢复空间、选好接任者再退出；退出确认框在这种情形下写明这一点并给出恢复入口。
- **归档期间的界面**。三端 EntityList 没有外部只读开关（计划的平台缺口），实体页的写入口只随授权快照显隐。做法分四层：
  1. 授权快照：`public.rxdb_caller_grants()`（迁移 `202611290001_rxdb_caller_grants.sql`）对已归档的空间交出的权限去掉 edit，本地写入即被平台拒绝、写入口收起；引擎对已归档空间的 edit 同样不放行，`server/caller-grants.integration.spec.ts` 的同口径比对（ADMIN-US-224 AC#7）加上归档一列。只去掉 edit：manage 要留着，管理员才进得了设置页去恢复。
  2. 入口：ADMIN-US-242 的判定纯函数增加空间状态入参。已归档时按三条判定：归档期间被服务端拒绝、而快照仍允许的功能（合并、评论、批准与退回修改、撤销阻塞意见、成员与邀请、改名、主干保护的保存）判为停用，原因码 `space-archived`；需要 edit、而表里「无权时」本来就是保留的两行，「写数据」（实体页的行只读）与「推送」，同样判为停用、原因码 `space-archived`，不按缺 edit 处理，所以界面写空间已归档而不是我的角色；需要 edit、无权时不出现的功能（新建分支、送审与请求合并、命名分支上的「合并到主干」、更新分支、恢复到某个版本、从本机数据导入）照旧不出现，由常驻说明解释。浏览、拉取、同步中心、恢复与退出照常。之后的故事登记的新行（分支管理、更新分支、直接推送等）按它们在表里的「无权时」一列走同一套规则，不各写判断。
  3. 顶栏与说明：推送的原因登记在 ADMIN-US-227 的停用原因表（`client/sync-reasons.ts`）：`space-archived`，适用推送，位置在 `offline` 之后、`grants-unknown` 之前，因而先于 `no-edit` 命中；下一步写「管理员恢复空间后可以推送」，不放按钮。ADMIN-US-237 的空间布局顶部常驻一条归档说明，持有 manage 的成员在说明上另有前往空间设置「空间」分区的链接。ADMIN-US-238 实体页的只读说明读「写数据」一行的同一个原因码 `space-archived`（见上一条），写空间已归档而不是我的角色。
  4. 角色显示：快照缺 edit 是归档造成的，界面不当作角色变化。内核写位置信号时，已归档空间的角色取 ADMIN-US-237 切换器缓存里该空间的角色（来自成员投影，归档不改成员行），并带上已归档标记；ADMIN-US-241 的账号菜单据此显示「原角色 · 空间已归档」。这只是显示，入口判定仍只读快照（C08）。
- **归档与需要处理**。归档与恢复的广播让各端重读授权快照与空间行。ADMIN-US-233 的「需要处理」条目按「快照里没有 edit 且此设备有未推送修改」派生，归档会让同一条件成立：沿用 233 的条目（`kind` 为 `permission`，动作仍是导出与放弃），空间状态为已归档时原因写「空间已归档」、不写新角色，恢复后随快照自动消失；归档不另发站内通知，也不写角色变更通知。归档那一刻已经打开的编辑表单怎样处理，与 ADMIN-US-233 同属 ADMIN-US-226 随 V1 记录的补充观测，按其结论处理。
- **广播**。`model.ts` 的 `signalKinds` 没有「空间自身变化」这一类，`server/signal.ts` 的 `broadcastOf()` 也不产生。增加一类，改名、归档、恢复时发出；`server/state-changes.ts` 的 `WorkspaceChanges` 要先带出治理行名称与状态的变化，`broadcastOf()` 才能据此标记。新类别仍在 `changed` 事件的载荷里，`admin_private.broadcast()` 只放行 `changed` 与 `revoked` 两种事件，不用改。客户端收到后重读空间行与授权快照，并更新切换器的本机缓存。不在该空间频道上的成员靠切换器的在线读取得到新名称与状态。
- **退出**。发出之前先查本页的未保存输入（`client/controller.ts` 的 `assertSaved()`），有就拦下并定位到表单；再经 ADMIN-US-234 按账号派生的询问通道问开着该空间的其他标签页，确认框写明标签页数，任一有未保存输入时拦下并指出那个标签页（与 234 移除副本的做法相同）。确认框里的项数与「导出修改清单」复用 ADMIN-US-234 退出账号确认里的同一份读取与导出（覆盖该空间全部有未推送修改的分支）；退出之后副本锁定，按 C08 不能再导出。服务端把本人的成员行置为停用并递增代次：已有的批准随之失效（C05），`broadcastOf()` 按现有规则发 `revoked`。退出按 C08 的六项俱全不变式判定：退出之后空间里不再有持有全部六项权限的有效成员时拒绝，错误码 `state`，调用 ADMIN-US-241 在 `roles.ts` 里加的同一个不变式函数（241 用它替换了 `member` 命令里按持有 manage 计数的「最后一名管理员」），所以只持有 manage 的自定义成员不能让唯一的管理员免于接任。界面用同一个函数决定确认框里是否必须先选接任者；接任者的候选是除本人之外的全部有效成员，选中的人被授予管理员角色。接任不设新命令：界面在退出确认里先发一条 `member` 命令把接任者设为管理员（操作者六项俱全，241 的两条约束都满足），再发退出；两条各自幂等，前一条成功、后一条失败时空间有两名管理员，提示可重试退出。`member` 命令按现行服务端行为递增接任者的代次，接任者已有的批准随之失效（C05）；确认框沿用 ADMIN-US-241 改角色确认里的同一句说明。
- **退出与拒绝类命令的重放**。`engine.ts` 的 `receipt()` 对任何重放都要求调用者仍有 read。退出成功后调用者已不是成员，同一幂等键重发会得到 `forbidden`。客户端对退出的结果不确定按「重读成员投影，空间不在列表里即已退出」判定，不预读回执（`client/controller.ts` 对 `accept_invite` 已有同类处理）。
- **退出后的本机副本与通知**。客户端一侧复用 ADMIN-US-233 的「只锁该空间」：收到 `revoked` 或命令成功后关库、离开频道、锁定本机记录、跳到另一个空间。常驻说明复用 233 的 `space-left-notice`，`data-reason` 取 `left`，写明空间名、「你已退出」与此设备保留的未推送项数（C08）。给管理员的通知用 ADMIN-US-233 落地的通知类别扩展（通知表 `pr_id` 可空、带类别与详情），新增「成员离开后的遗留」一类：收件人是退出之后全部持有 manage 的有效成员；详情是退出者的标识与当时的邮箱、进行中的分支数与进行中的变更请求数，不含业务内容；两个数都为 0 时不发这条通知（成员变动仍在成员表与审计里可查）。通知行的 `data-notice-kind` 取 `member-left`，ADMIN-US-254 为移出成员写的同一类别沿用它。口径同 C09：「名下」按分支的当前所有者计，变更请求按其来源分支的当前所有者计，不按作者字段；进行中的分支是未删除、未归档、未合并、未被接替的已登记分支，含审核中的；进行中的变更请求是未送审或审核中的。阶段 3 还没有移交、分支归档、删除与接替，与 ADMIN-US-241 移除确认框同一读法：分支按任务的 `owner_id` 计、排除已有已合并变更请求的，变更请求按 `author_id` 计状态为 `draft`、`review` 的；服务端在退出命令的事务里计数，`server/scope.ts` 给退出命令的加载清单补一个按成员计数的读取，不把整批任务载入状态。ADMIN-US-254 交付后改按当前所有者计，ADMIN-US-253、ADMIN-US-256 交付后排除对应状态。
- **阶段 3～4 的遗留怎么写**。这期间没有移交（ADMIN-US-254，阶段 5），C09 又不让管理员直接归档或删除别人的分支，团队分支列表也随 254 才出现；管理员能做的只有在变更请求页关闭进行中的变更请求（`pr_state` 经 `managePr()` 要求 merge）。所以退出确认框与给管理员的通知只写现在做得到的：变更请求可以由有合并权的成员在变更请求页关闭；分支保持原状、内容不丢，分支移交随后提供。不写「由管理员处理」。名下两个数都为 0 时不发通知（见上一条）。ADMIN-US-254 交付时把这两处的句子改为可移交、可关闭，并在通知上加移交与关闭动作，同时让移出成员写同一类别。这段空档登记在计划的「分阶段与过渡」。
- **归档确认框里的数字**。「尚未进入主干的分支」取云端已登记、未合并的分支数，「进行中的变更请求」取未关闭未合并的变更请求数，都来自现有只读投影。其他成员设备上未推送的修改服务端不知道，确认框如实写明。
- **安全评审**。范围：建空间函数的输入校验、搜索路径与执行权；上限与并发；幂等键按创建者隔离与空间标识由服务端分配（请求里不接受标识，因而没有可猜标识的存在性差别，也抢注不到可信初始化要用的标识）；治理行的列级授权增量；归档只读的服务端强制；`rxdb_caller_grants()` 的改动；已创建数读取函数。同批评审 ADMIN-US-245 对非成员开放的读写面：邀请预览函数（第一个对非成员开放的读面），以及拒绝邀请命令（与接受邀请一样免去 `server/engine.ts` 的 `plan()`、`execute()` 里「先有 read」的检查，重放也绕开 `receipt()`），评审它免 read 检查的范围、身份与令牌核对、重放语义。按仓库的评审规则进行，发现的问题登记在仓库根 `requirements/reviews/admin-collaboration/`；评审范围、快照与结论写进本故事的验收证据。有未关闭的发现不合入步骤一。
- **邮箱未验证的用例层级**。产品只有邮箱验证码登录，界面上到不了「会话有效但邮箱未确认」的状态；AC#8 的这一项在命令契约测试里注入认证服务的应答来验证（`server/contract.integration.spec.ts`，Node 与 Edge 两个入口各跑一遍）。
- **三端对称**。向导与改名、归档、恢复、退出的确认框是协作包的一份原生 DOM（`client/elements.ts` 的 `modal()`），由 ADMIN-US-237 的切换器与 ADMIN-US-243 的设置页调用；创建成功、退出成功之后的跳转由三端各自的路由响应内核的同名事件，事件名与载荷进对称性测试。文案进 `messages.ts` 的词条目录。
- **testid**（登记进 ADMIN-US-227 的契约）：切换器里的 `space-create`（停用时带 `data-disabled-reason`：`offline`、`limit`）与 `space-leave`，切换器行上的 `data-archived`；向导 `space-create-wizard`，内含 `space-create-name`、`space-create-size`（「几个人一起用」）、`space-create-protection`（带 `data-level`）、`space-create-submit`、`space-create-retry`，以及结果提示里的 `space-create-invite` 与需要审核一档的缺人提示 `space-create-reviewer-hint`；设置页「空间」分区（`settings-section` 的 `data-section` 取 `space`）里的 `space-rename`、`space-archive`、`space-restore`；确认框 `space-lifecycle-confirm`（带 `data-action`：`archive`、`restore`、`leave`，内含 `-submit`、`-cancel` 与退出时的接任者选择 `space-successor`）；归档常驻说明 `space-archived-notice`；停用原因 `space-archived`；退出后的说明条沿用 `space-left-notice`（`data-reason="left"`）；通知行 `data-notice-kind="member-left"`。
- **用例账号**。没有任何空间的新账号、非成员与邮箱不匹配的账号取 [ADMIN-US-225](ADMIN-US-225-fullstack-acceptance-base-evidence-continuity.md) 角色夹具的追加账号；有成员管理、没有合并权的自定义成员由用例以管理员会话调用改权限命令临时生成（225 不预置）。上限为 0 的部署在同一基座上构造：夹具服务今天已经用迁移所有者的连接建空间与清理（`rxdb-admin-template/packages/collaboration/scripts/browser-server.mjs` 把基于它的 `CollaborationRepository` 交给同目录 `e2e-fixtures.mjs` 的 `fixtureService()`），本故事加一条改写上限设置的夹具路由，走同一连接，用例结束时还原，不另起一套栈。
- **与 ADMIN-US-266 的衔接**。阶段 8 由 [ADMIN-US-266](ADMIN-US-266-personal-space.md) 给同一条建空间函数加类型入参、类型列与按创建者的唯一约束；个人空间按创建者幂等、不计入团队空间上限，这几项由 266 实现并列入它追加的安全评审。个人空间的标识同样由函数生成，请求里没有空间标识可以忽略，也就没有可被别人抢先建出的个人空间标识。本故事不建类型列，上限只统计自助创建的团队空间；函数留出的衔接点是创建者列、由函数分配标识、`bootstrap()` 的初始阶段、起点版本与审计动作入参。

## 实现文件

- `rxdb-admin-template/supabase/migrations/` —— 新增一条迁移（新增）：建空间函数（函数内生成空间标识）、上限设置、治理行新列、（创建者、幂等键）的部分唯一索引与列级授权、`admin_workspaces` 投影带出状态、已创建数读取函数、`rxdb_caller_grants()` 对已归档空间去掉 edit
- `rxdb-admin-template/deploy/migrations.json` —— 登记新迁移的回滚说明
- `rxdb-admin-template/deploy/scripts/migration-check.mjs` —— 目录快照纳入新函数的定义与授权
- `rxdb-admin-template/packages/collaboration/src/server/repository.ts` —— 增加自助创建方法：先生成起点版本、调函数取得空间标识，再写其余各行；`create()` 拆出三处插入之外的各行，两条路径共用
- `rxdb-admin-template/packages/collaboration/src/server/engine.ts` —— `bootstrap()` 接收初始审批阶段（取 `stagesFor()`）、审计动作与外部传入的起点版本；`EngineOptions` 增加部署清单与应用标识；归档状态下的命令拒绝；退出的重放处理
- `rxdb-admin-template/packages/collaboration/src/server/membership.ts` —— 增加改名、归档、恢复与退出四条命令（与 `member`、`policy` 同属持治理行排他锁的命令）；退出调用 ADMIN-US-241 的六项俱全不变式函数，并给管理员写「成员离开后的遗留」通知；改名的结果带原名称
- `rxdb-admin-template/packages/collaboration/src/server/handler.ts` —— 新增不带空间标识的 `POST /spaces`：创建命令走 `identities.confirm()`，用部署的应用标识，结果返回服务端分配的空间标识；`GET /config` 带出应用标识
- `rxdb-admin-template/packages/collaboration/src/server/input.ts` —— 五条新命令的字段规则；创建命令只有名称、档位与 `operationId`，带空间标识或应用标识即不合法
- `rxdb-admin-template/packages/collaboration/src/client/api.ts` —— 增加创建方法，发到 `POST /spaces`，不带空间上下文，重试复用同一个 `operationId`
- `rxdb-admin-template/packages/collaboration/src/server/scope.ts` —— 新命令加入治理行排他锁与加载清单
- `rxdb-admin-template/packages/collaboration/src/server/pg-workspace.ts` —— 治理行读写名称与状态
- `rxdb-admin-template/packages/collaboration/src/server/state-changes.ts` —— `WorkspaceChanges` 带出治理行名称与状态的变化
- `rxdb-admin-template/packages/collaboration/src/server/signal.ts` —— 空间自身变化的广播类别
- `rxdb-admin-template/packages/collaboration/src/server/runtime.ts` —— 装配随入口提供的应用标识与数据模式清单，放进 `EngineOptions` 交给引擎
- `rxdb-admin-template/packages/collaboration/src/server/bootstrap.ts` —— 可信初始化改用与自助创建相同的建行代码，行为不变
- `rxdb-admin-template/packages/collaboration/scripts/build-edge.mjs` —— 把数据模式清单与应用标识打进 Edge 产物
- `rxdb-admin-template/packages/collaboration/src/model.ts` —— `Command` 增加创建、改名、归档、恢复、退出；`Workspace` 增加状态；`signalKinds` 增加一类
- `rxdb-admin-template/packages/collaboration/src/reader.ts` —— `workspaces()` 读状态；已创建数与上限的读取
- `rxdb-admin-template/packages/collaboration/src/client/space-lifecycle.ts`（新增）—— 创建向导与改名、归档、恢复、退出确认框的原生 DOM
- `rxdb-admin-template/packages/collaboration/src/client/controller.ts` —— 创建并进入新空间、生命周期命令、退出前的未保存输入拦截、退出后的结果判定
- `rxdb-admin-template/packages/collaboration/src/client/notifications-view.ts` —— 渲染「成员离开后的遗留」通知
- `rxdb-admin-template/packages/collaboration/src/client/pr-view.ts` —— `auditLabels` 补创建、改名、归档、恢复、退出五个动作的名称（ADMIN-US-259 交付时并入登记表）
- `rxdb-admin-template/packages/collaboration/src/client/sync-reasons.ts`（由 ADMIN-US-227 新增）—— 登记停用原因 `space-archived`
- `rxdb-admin-template/packages/collaboration/src/client/space-directory.ts`（由 ADMIN-US-237 新增）—— 读空间状态标已归档；创建成功后写入切换器缓存
- `rxdb-admin-template/packages/collaboration/src/messages.ts` —— 向导、确认框、拒绝原因与审计动作的词条
- `rxdb-admin-template/apps/react/src/app/app.tsx`、`rxdb-admin-template/apps/angular/src/app/app.ts`、`rxdb-admin-template/apps/vue/src/app/app-layout.vue` —— 响应「空间已创建」「已退出空间」事件做路由跳转
- `rxdb-admin-template/packages/collaboration/src/space-features.ts`（由 ADMIN-US-242 新增）—— 登记改名、归档与恢复、退出空间三行；判定函数增加空间状态入参与原因码 `space-archived`
- `rxdb-admin-template/packages/collaboration/src/client/settings-view.ts`（由 ADMIN-US-243 新增）—— 登记「空间」分区：改名、归档与恢复
- `rxdb-admin-template/packages/collaboration/src/client/sync-workbench.ts`（由 ADMIN-US-227 新增）—— 已归档空间的位置信号取切换器缓存的角色并带已归档标记；归档常驻说明；退出前的跨标签页询问
- `rxdb-admin-template/packages/collaboration/src/server/engine.spec.ts` —— 生命周期命令的授权、归档期间的拒绝清单、退出的六项俱全不变式（唯一的管理员不先接任即退出被拒，另有只持有 manage 的成员时同样被拒）、没有遗留时不写成员离开的通知
- `rxdb-admin-template/packages/collaboration/src/server/repository.integration.spec.ts` —— 上限、并发创建、幂等重试、两个账号用同一幂等键各得新空间、两种来源的初始行逐项比对
- `rxdb-admin-template/packages/collaboration/src/server/service-role.integration.spec.ts` —— 专用角色仍不能直接插入三张表，只能执行建空间函数；authenticated 与 anon 不能执行
- `rxdb-admin-template/packages/collaboration/src/server/caller-grants.integration.spec.ts` —— 已归档空间的授权快照与引擎同口径
- `rxdb-admin-template/packages/collaboration/src/server/contract.integration.spec.ts` —— 创建与生命周期命令在 Node 与 Edge 入口结果一致，含邮箱未验证的拒绝与请求自带空间标识的拒绝
- `rxdb-admin-template/packages/collaboration/src/server/space-features.contract.spec.ts`（由 ADMIN-US-242 新增）—— 矩阵加入四条新命令与归档状态
- `rxdb-admin-template/packages/collaboration/e2e/shell/`（由 ADMIN-US-225 新增的目录）—— 三端创建、改名、归档与恢复、退出与接任，以及绕过界面的负例（新增）
- `rxdb-admin-template/packages/collaboration/scripts/e2e-fixtures.mjs` —— 改写每账号上限设置的夹具路由（构造上限为 0 的部署），用例结束时还原
- `rxdb-admin-template/packages/collaboration/README.md`、`rxdb-admin-template/deploy/README.md` —— 专用角色权限清单、上限的配置方法、自助创建与可信初始化并存的说明

## References

- [同步、空间与分支体验重做：方案与实施计划](../../plans/sync-workbench-redesign-tasks.md)
- [协作共享契约](../../collaboration-contract.md)：C01 的修订②④、C06 的补充③、C07「需要处理与通知」、C08「本机库与空间上下文」「角色与权限」（六项俱全不变式）「降权、撤权与退出」、C09「状态与转换」里成员离开时的数量口径、C10「个人空间与默认值」
- [决策 D-14～D-24](../../decisions.md#d-14单一数据通道)：D-21；D-18（六项俱全不变式，退出与接任按它判定）；D-06 第 7 条（被 D-21 修订）
- [ADMIN-EPIC-007](../../epics/ADMIN-EPIC-007.md)
- 前置：[ADMIN-US-241 角色预设与成员管理](ADMIN-US-241-role-presets-member-management.md)（管理员角色常量、把接任者设为管理员）
- 前置：[ADMIN-US-243 空间设置：主干保护与审批阶段配置](ADMIN-US-243-space-settings-protection-stages.md)（三档主干保护、`stagesFor()`、设置页）
- 前置：[ADMIN-US-233 权限变化的即时反馈](ADMIN-US-233-permission-change-feedback.md)（只锁该空间、通知表的类别与详情两列、需要处理条目的派生）
- 前置：[ADMIN-US-220 协作服务只部署 Supabase 即可运行](ADMIN-US-220-supabase-only-deployment.md)（专用角色与两个入口的契约测试）
- 同阶段：[ADMIN-US-245 邀请：按角色、落地卡片一键加入](ADMIN-US-245-role-based-invite-landing-card.md)、[ADMIN-US-240 首次使用引导与空态](ADMIN-US-240-first-use-guidance-empty-states.md)（读已创建数与上限）、[ADMIN-US-242 按角色显隐：菜单、路由、顶栏与页面入口同一口径](ADMIN-US-242-role-based-visibility.md)
- 前序阶段：[ADMIN-US-237 空间切换器、空间路由与上下文恢复](ADMIN-US-237-space-switcher-routes-restore.md)（切换器与缓存）、[ADMIN-US-238 团队空间的实体页](ADMIN-US-238-team-space-entity-pages.md)（实体页的只读说明）、[ADMIN-US-226 阶段 0 技术验证与平台缺口立项](ADMIN-US-226-tech-validation-platform-gap-stories.md)（V1 的补充观测）、[ADMIN-US-227 同步工作台内核、三端同名绑定与顶栏同步组](ADMIN-US-227-sync-workbench-kernel-bindings-header.md)（停用原因表、testid 契约）、[ADMIN-US-234 只在此设备的内容：退出拦截、导出与移除](ADMIN-US-234-device-only-content-protection.md)、[ADMIN-US-225 三端全栈验收基座、角色预置账号与旧验收证据连续性](ADMIN-US-225-fullstack-acceptance-base-evidence-continuity.md)（追加账号）
- 后续：[ADMIN-US-266 个人空间：每个账号自带、推送即上云](ADMIN-US-266-personal-space.md)（复用建空间函数）、[ADMIN-US-254 团队分支：看见同事在改什么，并能移交](ADMIN-US-254-team-branches-transfer.md)（遗留分支的移交与「名下」口径）、[ADMIN-US-259 空间审计日志](ADMIN-US-259-space-audit-log.md)（新事件的可读文案）、[ADMIN-US-246 实体接入空间：声明、启动期校验与数据模式升级](ADMIN-US-246-entity-space-declaration-schema-rollout.md)（读随函数打包的部署清单）、[ADMIN-US-265 变更请求收件箱、通知与在线成员进入外壳](ADMIN-US-265-review-inbox-notifications-presence-in-shell.md)（铃铛）、[ADMIN-US-263 审核一屏完成：合并条件清单、批准并合并与自动合并](ADMIN-US-263-single-screen-review-merge-checklist.md)（变更请求页上没有人能批准时的说明与出路）
- 旧故事：[ADMIN-US-202 团队邀请、成员与工作区选择](ADMIN-US-202-team-membership-workspace.md)（AC#2 增加自助路径；AC#10、AC#11 保留）
- 旧故事：[ADMIN-US-203 团队操作权限与服务端隔离](ADMIN-US-203-permission-server-isolation.md)（AC#5 直写一律拒绝，继续成立）
- 旧故事：[ADMIN-US-224 团队库接入标准 Supabase 适配器：身份核对、成员授权快照与按权限显隐](ADMIN-US-224-team-database-standard-grants.md)（AC#7 同口径比对加归档一列）
- 旧故事：[ADMIN-US-217 协作服务生产部署与运维闭环](ADMIN-US-217-production-deployment-operations.md)（迁移幂等与目录快照复验）
- 平台能力：[US-029 按作用域的成员写权限：实体声明作用域与所需权限，本地写入口快速拒绝，三端按行显隐入口](../../../../requirements/stories/core/US-029-rbac-owner-role-permission.md)
- 平台能力：[US-039 整库一个作用域：库里每一行都属于同一个团队时，实体不带作用域列也能按授权快照判定写入、三端按权限显隐](../../../../requirements/stories/core/US-039-instance-access-scope.md)
