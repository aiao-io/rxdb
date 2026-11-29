---
id: ADMIN-US-244
title: 自助创建团队空间与空间生命周期
status: Backlog
priority: High
epic: ADMIN-EPIC-007
created: 2026-11-29
updated: 2026-11-29
tags: [admin, space, team, lifecycle, quota, security, collaboration]
dependsOn: [ADMIN-US-241, ADMIN-US-243, ADMIN-US-220]
capabilities: []
---

# 用户故事：自助创建团队空间与空间生命周期

## 作为/我想要/以便

**作为** 想和同事一起维护一份数据的登录用户，以及之后负责这个空间的管理员和其中的成员
**我想要** 自己创建团队空间并选好修改怎样进入主干，之后能改名、归档与恢复；不想留在某个空间时能自己退出，唯一的管理员退出前先交给别人
**以便** 开始协作不用找运维跑初始化脚本，空间不用了也有明确的收尾方式

## 背景

- 交付阶段：阶段 3，顺序与出口见[计划](../../plans/sync-workbench-redesign-tasks.md#分阶段交付)；归属 [ADMIN-EPIC-007](../../epics/ADMIN-EPIC-007.md)。阶段 3 的出口之一是「新账号不经运维完成创建空间 → 邀请 → 对方加入；自助建空间通过安全评审」，其中邀请与加入归 [ADMIN-US-245](ADMIN-US-245-role-based-invite-landing-card.md)。
- 现状（创建）：空间只能由运维创建。部署期命令行 `server/bootstrap.ts`（协作包 `rxdb-admin-template/packages/collaboration/src/` 下，本节其余路径同此前缀）以迁移所有者的连接调用 `CollaborationRepository.initialize()`，一个事务写下治理行、第一版审批策略、数据模式、初始管理员、主干起点、主干头与版本行。命令入口用的专用数据库角色 `admin_collaboration` 对治理行、主干头投影与版本行都没有 INSERT 权限（迁移 `202611180001_service_role.sql`），浏览器没有任何创建入口。没有空间的账号登录后只看到「暂无可访问团队，请接受邀请。登录不会自动成为管理员。」（`client/team-picker.ts`）。
- 现状（生命周期）：引擎的命令清单（`model.ts` 的 `Command`）里没有改名、归档、恢复与退出。成员关系只能由持有 manage 的人用 `member` 命令改（`server/membership.ts`），普通成员不能自己离开；空间名称在初始化后不可改；专用角色对治理行只能更新两个版本号。
- 为什么要变：阶段 1～2 的空间靠种子或脚本预置，新账号没有空间可进。[D-21](../../decisions.md) 决定自助创建走窄口径：只新增一条定义者函数，负责专用角色做不了的三处插入，并在函数内强制每个账号的上限与幂等；其余初始化行仍由引擎以专用角色写入；可信初始化脚本保留。契约 C01、C06、C08、C10 的对应修订见[共享契约的下一版规则](../../collaboration-contract.md#下一版规则)。这是对「专用角色不能新建工作区」这一最小权限设计的一次有意放宽，须单独通过安全评审。
- 承接的旧验收：ADMIN-US-202 AC#2（无团队只能等待邀请）。它的「显示可访问的空间」由 [ADMIN-US-237](ADMIN-US-237-space-switcher-routes-restore.md) 接替，本故事只给「无空间」增加自助创建这条路；「不自动成为管理员、不进入别人的数据」继续成立。ADMIN-US-202 AC#10、AC#11 的可信初始化入口保留。[ADMIN-US-220](ADMIN-US-220-supabase-only-deployment.md) AC#4 的专用角色权限清单因本故事更新后复验。旧故事保持 Done 留档，本故事交付时在对应旧 AC 旁注明接替关系。

## 范围边界

### In Scope

- 创建向导：名称、「几个人一起用」、按人数预选并可改的主干保护；创建者成为管理员并直接进入空的空间
- 每个账号可自助创建的团队空间数上限：默认 5 个，由部署者配置，在数据库函数内强制；达到上限时写明已创建数与上限
- 创建只接受认证服务确认过邮箱的账号；离线、回执丢失后重试、未保存输入、名称不合格各有明确结果
- 管理员改名：空间内成员不刷新即看到新名称，留审计
- 管理员归档与恢复：归档前列出尚未进入主干的分支与进行中的变更请求；归档期间全员只读并由服务端强制；恢复后回到归档前的状态
- 成员退出空间：退出前写明此设备的未推送修改与名下遗留的分支、变更请求；退出后本机副本锁定保留；通知管理员
- 唯一的管理员退出前必须先让另一名成员接任
- 安全负例：绕过界面直接写表、直接调用函数、越过上限、占用已有标识、未验证邮箱、非管理员的生命周期命令、归档期间的写命令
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
- 退出或被移出的成员名下分支的移交：[ADMIN-US-254](ADMIN-US-254-team-branches-transfer.md)；本故事只通知管理员数量
- 每个空间的版本数与存储配额：[ADMIN-US-248](ADMIN-US-248-space-scale-quota-retention.md)
- 注册限制与反滥用：不在本轮；部署者可以把上限设为 0 关闭自助创建

### 前置的平台能力

- 不依赖平台新能力。平台的团队成员与邀请能力（[US-239](../../../../requirements/stories/adapter/US-239-supabase-team-membership-realtime.md)）仍是 Backlog，继续用产品私有的协作服务端。
- 已有并直接使用：授权快照来源 `public.rxdb_caller_grants()` 与本地写入口按快照拒绝（[US-029](../../../../requirements/stories/core/US-029-rbac-owner-role-permission.md)、[US-039](../../../../requirements/stories/core/US-039-instance-access-scope.md)），归档期间的只读靠它落到实体页。

## 验收标准

| #   | 前置条件                                                                                                                                                        | 操作                                                                                                                                                                                                                                                                                                       | 预期结果                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | 状态 |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---- |
| 1   | 在线；账号甲刚用邮箱验证码登录，没有任何团队空间；账号乙已登录                                                                                                  | 甲在空间切换器底部点「创建团队空间…」，填名称「市场部」；对「几个人一起用」先选「1～2 人」，再改选「3 人及以上」，然后把主干保护手动改回「直接推送」，点创建                                                                                                                                               | 选「1～2 人」时预选直接推送，选「3 人及以上」时预选需要审核，两档各有一句说明，手动改过之后以所选为准。创建成功后甲直接进入「市场部」：数据页没有任何记录，切换器列出它且甲的角色是管理员，空间设置显示主干保护为直接推送，审计里有一条甲创建了空间并写明所选的主干保护，结果提示给出「邀请成员」入口。乙的切换器里没有「市场部」，乙直接打开它的地址得到无权访问页                                                                                                                                                      | ⬜   |
| 2   | 每个账号的上限为默认的 5 个；甲已自助创建 4 个团队空间，其中 1 个已归档；另有 1 个由可信初始化脚本创建、甲担任管理员的空间                                      | 甲在两个标签页同时各点一次创建；随后再创建一次                                                                                                                                                                                                                                                             | 同时发出的两次只有一次成功；另一次与随后的一次都被拒，提示写明已创建 5 个、上限 5 个，被拒的请求不留下任何空间。已归档的空间计入已创建数，脚本创建的空间不计入                                                                                                                                                                                                                                                                                                                                                           | ⬜   |
| 3   | 分四个场景：设备离线；创建请求已发出但回执丢失；当前页面的表单有未保存输入；名称为空或超过 64 个字符                                                            | 点「创建团队空间…」，填好后点创建；回执丢失的场景按原请求重试                                                                                                                                                                                                                                              | 离线：创建入口保留但停用，写明需要联网，不留下待确认的请求；改名、归档、恢复与退出的入口离线时同样停用并写明原因。回执丢失：重试得到同一个空间，切换器里只有一个「市场部」，已创建数只加 1。未保存输入：创建被拦下并定位到表单，空间未建。名称不合格：向导内写明原因，不发请求                                                                                                                                                                                                                                           | ⬜   |
| 4   | 甲是「市场部」的管理员；成员乙正开着该空间的页面，成员丙在另一个空间                                                                                            | 甲在空间设置把名称改为「市场与品牌」并保存                                                                                                                                                                                                                                                                 | 乙不刷新，切换器与页面上的空间名都变为新名称；丙下一次展开切换器时看到新名称。审计有一条写明原名称与新名称。各成员的本机副本、当前分支与未推送修改不变。新名称为空或超过 64 个字符时被拒并说明原因                                                                                                                                                                                                                                                                                                                       | ⬜   |
| 5   | 「市场部」有 2 条已推送但尚未进入主干的分支与 1 条进行中的变更请求；编辑者乙在此设备上另有 2 项未推送修改                                                       | 甲在空间设置点「归档空间」并确认；乙不刷新观察并尝试推送；之后甲点「恢复空间」                                                                                                                                                                                                                             | 确认框列出 2 条尚未进入主干的分支与 1 条进行中的变更请求，并写明其他成员设备上未推送的修改无法统计、归档后不能推送。归档后全体成员不刷新即只读：实体页的写入口、推送、送审、合并、分支管理、成员与邀请入口停用或隐藏，原因写明空间已归档；浏览与拉取照常；切换器把它标为已归档。乙的 2 项修改仍在，推送被拒并说明；乙的需要处理里有一条，写明空间已归档、2 项未推送修改保留在此设备，可导出修改清单。恢复后主干保护、成员与角色、分支与变更请求都与归档前相同，乙的 2 项可以推送，那一条自动消失。归档与恢复各有一条审计 | ⬜   |
| 6   | 编辑者乙在「市场部」：此设备有 2 项未推送修改，名下有 1 条已推送的分支与 1 条进行中的变更请求；乙还加入了另一个空间；乙在同一浏览器另开着一个「市场部」的标签页 | 乙在切换器里点「退出空间」并确认                                                                                                                                                                                                                                                                           | 确认框写明：此设备的 2 项未推送修改会锁定保留、不会上传；名下 1 条分支与 1 条变更请求不会自动处置，由管理员处理；重新加入需要新的邀请。确认后乙的两个标签页都离开「市场部」，到另一个空间；「市场部」从乙的切换器消失，在「此设备上的数据」里标为已锁定并显示 2 项；乙的账号保持登录。其他成员不刷新，成员表里不再有乙，乙此前的批准不再计数。管理员收到一条通知，写明乙已退出及遗留的分支与变更请求数量。审计有一条乙退出了空间                                                                                         | ⬜   |
| 7   | 甲是「市场部」唯一的管理员，乙是其中的编辑者；另一个空间里只有甲一名成员                                                                                        | 甲在两个空间分别点「退出空间」；在「市场部」选乙接任管理员并确认                                                                                                                                                                                                                                           | 「市场部」：不选接任者不能退出；选乙并确认后乙成为管理员、甲退出，乙不刷新即出现成员与角色、空间设置入口，审计依次有角色调整与退出两条。只有甲一人的空间：写明没有可接任的成员，不能退出，可以改为归档                                                                                                                                                                                                                                                                                                                   | ⬜   |
| 8   | ADMIN-US-225 预置的角色账号；一个已归档的空间；甲已达上限                                                                                                       | 以各账号的有效会话绕过界面直接请求：向工作区表、主干头与版本行插入或改写；直接调用建空间的数据库函数；甲达上限后调用创建；用一个已存在的空间标识或含冒号的标识调用创建；认证服务未确认邮箱的会话调用创建；非管理员调用改名、归档与恢复；在已归档的空间里以管理员与合并者的会话调用推送、合并、邀请与改角色 | 全部被拒，数据库里没有新增或改动的行。非管理员的界面上没有改名、归档与恢复入口。用已存在的标识创建时，拒绝内容不透露该空间是否存在。协作专用数据库角色自己仍不能直接插入工作区行、主干头与版本行，只能经建空间函数。新建的空间主干为空，创建路径不写入任何业务数据                                                                                                                                                                                                                                                       | ⬜   |
| 9   | 两个主干保护相同的空间：一个由可信初始化脚本创建，一个自助创建；三端（Angular / React / Vue）                                                                   | 比对两个空间在服务端的初始结构；三端在两个空间各跑同一份用例：邀请、保存、推送、合并、拉取、改名、归档与恢复、退出                                                                                                                                                                                         | 两个空间的初始结构逐项一致：管理员的六项权限、空的主干与起点、第一版主干保护与数据模式、版本行，差别只有创建这条审计的写法与创建者记录。两个空间的行为一致；三端结果、文案与 testid 一致                                                                                                                                                                                                                                                                                                                                 | ⬜   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据：尚未实现。交付时按 AC 编号补测试文件与复验命令，三端各有同层证据。

## 交付阶段

1. 步骤一，创建路径：建空间函数、创建命令、向导与安全评审。对应 AC#1、AC#2、AC#3 的创建部分、AC#8 里与创建有关的各项，以及 AC#9 的结构比对和当时已有的用例。阶段 3 的出口只要求这一步，安全评审未通过不合入。
2. 步骤二，改名、归档与恢复。对应 AC#4、AC#5、AC#8 的其余各项；AC#5 的「需要处理」条目依赖 ADMIN-US-233 已合入。
3. 步骤三，退出与接任。对应 AC#6、AC#7，并把改名、归档与恢复、退出补进 AC#9 的三端用例；依赖 ADMIN-US-233 的「只锁该空间」与通知类别已合入。故事在这一步之后才能标 Done。

## 技术笔记

未带前缀的路径相对协作包源码 `rxdb-admin-template/packages/collaboration/src/`；以 `rxdb-admin-template/` 开头的是仓库根路径。

- **窄口径的边界**。专用角色今天缺的恰好是三处 INSERT：`admin_private.workspaces`、`public.admin_shared`、`public.admin_workspace_versions`；成员、策略、数据模式、版本、引用与审计它都能插入（`202611180001_service_role.sql`）。新迁移只加一条定义者函数补这三处，不给专用角色任何新的表级 INSERT。函数 `SECURITY DEFINER`、`SET search_path = ''`，收回 PUBLIC、anon、authenticated 的执行权，只授给 `admin_collaboration`；浏览器经 PostgREST 调不到它。
- **函数内做的事**，按顺序：
  1. 校验标识：空间与应用标识符合命令标识规则（`server/input.ts` 的 `id`：字母、数字、下划线与连字符，1～128 位）且不含冒号。表上已有 `workspaces_topic_safe` 约束，函数内再判一次以给出明确错误。
  2. 按创建者取事务级咨询锁，同一账号的并发创建串行执行。
  3. 幂等：同一标识已存在时，创建者与幂等键都相同才返回「已存在」，其余一律同一种拒绝，不区分「被别人占用」与「参数不同」。
  4. 上限：统计该创建者自助创建的团队空间数（含已归档），达到上限即拒绝。上限存放在只有迁移所有者能改的位置，由函数自己读取，不由调用方传入；为 0 即关闭自助创建。
  5. 插入治理行（名称、创建者、幂等键、数据模式版本、策略版本、状态）、主干头投影（初值为传入的起点版本标识）与版本行。
- **命令入口怎么接**。`server/handler.ts` 的 `route()` 今天只认 `POST /workspaces/:teamId/:appId/commands`，`server/service.ts` 的 `runCommand()` 在工作区不存在时一律 `forbidden`。创建沿用同一路径形态，空间标识由客户端生成（重试才有稳定键），处理分三步：
  1. 邮箱确认：本地验签得到的身份 `verified` 恒为 true（`server/identity.ts` 的 `checkClaims()`），只证明会话有效。创建与接受邀请一样先走 `identities.confirm()`，用调用者自己的令牌向 Auth 确认邮箱已验证，不用 service role。
  2. 应用标识与数据模式清单由部署给出，不由浏览器指定：`rxdb-admin-template/packages/collaboration/scripts/build-edge.mjs` 今天不打包清单，`server/bootstrap.ts` 从 `ADMIN_SCHEMA_FILE` 读文件。改为清单与应用标识随函数打包（Node 入口从环境读同一份），请求里的应用标识与之不符即拒绝；应用标识经 `GET /config` 下发给浏览器。
  3. `server/repository.ts` 增加创建方法：一个事务里先调建空间函数，再复用 `create()` 里其余各行的写入。`server/engine.ts` 的 `bootstrap()` 今天把策略写死为一个审核阶段、审计动作写死为 `bootstrap`，改为接收初始阶段（直接推送 = 零个阶段，需要审核 = 现有的默认阶段）与审计动作。两条路径共用同一段建行代码，初始行逐项相同（修订号 0、审计 1 条），AC#9 的结构比对据此成立。
- **幂等不靠回执**。创建的重试由函数按幂等键返回既有空间，不写 `admin_private.operations`，与 `initialize()` 的做法一致。脚本创建的空间没有创建者记录，不计入任何账号的上限。
- **治理行的新列与列级授权**。新列：状态（active / archived）、创建者、创建幂等键。专用角色增加 `SELECT (status)` 与 `UPDATE (name, status)`，创建者与幂等键不授予它（只有函数读写）。`public.admin_workspaces` 投影带出状态，供切换器标记已归档。迁移幂等、可重复执行，登记到 `rxdb-admin-template/deploy/migrations.json`；`rxdb-admin-template:migration-check` 的目录快照与 `server/service-role.integration.spec.ts` 的权限断言同批更新（ADMIN-US-220 AC#4、ADMIN-US-217 AC#1 复验）。
- **已创建数与上限的读取**。新增一个只读函数，返回调用者自己的已创建数与上限，只授给 authenticated；向导与 ADMIN-US-240 的引导页读它。它不返回别人的任何信息。
- **四条新命令**：改名、归档、恢复、退出。四条都改治理行或成员行，加入 `server/scope.ts` 的 `exclusive`（治理行排他锁），与在途的普通命令按提交顺序裁决。改名、归档、恢复要求 manage；退出只要求是有效成员。各留一条审计，详情不含邮箱。
- **归档的服务端强制**。治理行为 archived 时，`engine.ts` 的 `plan()` 与 `execute()` 在授权之后、分派之前拒绝除恢复、退出与标记通知已读之外的全部命令，错误码单列，客户端据此写明原因。这是状态检查，不改 `authorize()` 的权限口径。
- **归档期间实体页只读**。三端 EntityList 没有外部只读开关（计划的平台缺口），实体页的写入口只随授权快照显隐。`public.rxdb_caller_grants()`（迁移 `202611290001_rxdb_caller_grants.sql`）对已归档的空间交出的权限去掉 edit，本地写入即被平台拒绝、写入口收起；引擎对已归档空间的 edit 同样不放行，`server/caller-grants.integration.spec.ts` 的同口径比对（ADMIN-US-224 AC#7）加上归档一列。其余入口由内核按空间状态统一停用并给出原因。归档与恢复的广播要让各端重读授权快照与空间行。ADMIN-US-233 的「需要处理」条目按「快照里没有 edit 且此设备有未推送修改」派生，归档会让同一条件成立：条目的原因按空间状态写成「空间已归档」而不是角色变化，恢复后随快照自动消失；归档不另发站内通知。归档那一刻已经打开的编辑表单怎样处理，与 ADMIN-US-233 是同一个待验证项，需在 ADMIN-US-226 验证。
- **广播**。`model.ts` 的 `signalKinds` 没有「空间自身变化」这一类，`server/signal.ts` 的 `broadcastOf()` 也不产生。增加一类，改名、归档、恢复时发出；客户端收到后重读空间行与授权快照，并更新切换器的本机缓存。不在该空间频道上的成员靠切换器的在线读取得到新名称与状态。
- **退出**。把本人的成员行置为停用并递增代次：已有的批准随之失效（C05），`broadcastOf()` 按现有规则发 `revoked`。唯一的持有 manage 的成员退出被拒，规则与 `member` 命令的「不能移除最后一名管理员」相同。接任不设新命令：界面在退出确认里先发一条 `member` 命令把接任者设为管理员，再发退出；两条各自幂等，前一条成功、后一条失败时空间有两名管理员，提示可重试退出。
- **退出与拒绝类命令的重放**。`engine.ts` 的 `receipt()` 对任何重放都要求调用者仍有 read。退出成功后调用者已不是成员，同一幂等键重发会得到 `forbidden`。客户端对退出的结果不确定按「重读成员投影，空间不在列表里即已退出」判定，不预读回执（`client/controller.ts` 对 `accept_invite` 已有同类处理）。
- **退出后的本机副本与通知**。客户端一侧复用 ADMIN-US-233 的「只锁该空间」：收到 `revoked` 或命令成功后关库、离开频道、锁定本机记录、跳到另一个空间。给管理员的通知用 ADMIN-US-233 落地的通知类别扩展（通知表 `pr_id` 可空、带类别与详情），内容为退出者与遗留的已推送分支数、进行中的变更请求数，不含业务内容。
- **归档确认框里的数字**。「尚未进入主干的分支」取云端已登记、未合并的分支数，「进行中的变更请求」取未关闭未合并的变更请求数，都来自现有只读投影。其他成员设备上未推送的修改服务端不知道，确认框如实写明。
- **安全评审**。范围：建空间函数的输入校验、搜索路径与执行权；上限与并发；幂等与存在性泄露；治理行的列级授权增量；归档只读的服务端强制；`rxdb_caller_grants()` 的改动；已创建数读取函数。结论按约定登记到仓库根 `requirements/reviews/`，未通过不合入步骤一。
- **邮箱未验证的用例层级**。产品只有邮箱验证码登录，界面上到不了「会话有效但邮箱未确认」的状态；AC#8 的这一项在命令契约测试里注入认证服务的应答来验证（`server/contract.integration.spec.ts`，Node 与 Edge 两个入口各跑一遍）。
- **三端对称**。向导与改名、归档、恢复、退出的确认框是协作包的一份原生 DOM（`client/elements.ts` 的 `modal()`），由 ADMIN-US-237 的切换器与 ADMIN-US-243 的设置页调用；创建成功、退出成功之后的跳转由三端各自的路由响应内核的同名事件，事件名与载荷进对称性测试。入口的 testid 登记进 ADMIN-US-227 的契约，文案进 `messages.ts` 的词条目录。
- **与 ADMIN-US-266 的衔接**。阶段 8 给同一条建空间函数加空间类型与每账号唯一约束；本故事不建类型列，上限只统计团队空间。

## 实现文件

- `rxdb-admin-template/supabase/migrations/` —— 新增一条迁移（新增）：建空间函数、上限设置、治理行新列与列级授权、`admin_workspaces` 投影带出状态、已创建数读取函数、`rxdb_caller_grants()` 对已归档空间去掉 edit
- `rxdb-admin-template/deploy/migrations.json` —— 登记新迁移的回滚说明
- `rxdb-admin-template/deploy/scripts/migration-check.mjs` —— 目录快照纳入新函数的定义与授权
- `rxdb-admin-template/packages/collaboration/src/server/repository.ts` —— 增加自助创建方法；`create()` 拆出三处插入之外的各行，两条路径共用
- `rxdb-admin-template/packages/collaboration/src/server/engine.ts` —— `bootstrap()` 接收初始审批阶段与审计动作；归档状态下的命令拒绝；退出的重放处理
- `rxdb-admin-template/packages/collaboration/src/server/membership.ts` —— 增加改名、归档、恢复与退出四条命令（与 `member`、`policy` 同属持治理行排他锁的命令）；退出复用「最后一名管理员」规则
- `rxdb-admin-template/packages/collaboration/src/server/handler.ts` —— 创建命令走 `identities.confirm()`，核对应用标识；`GET /config` 带出应用标识
- `rxdb-admin-template/packages/collaboration/src/server/input.ts` —— 五条新命令的字段规则
- `rxdb-admin-template/packages/collaboration/src/server/scope.ts` —— 新命令加入治理行排他锁与加载清单
- `rxdb-admin-template/packages/collaboration/src/server/pg-workspace.ts` —— 治理行读写名称与状态
- `rxdb-admin-template/packages/collaboration/src/server/signal.ts` —— 空间自身变化的广播类别
- `rxdb-admin-template/packages/collaboration/src/server/runtime.ts` —— 装配随入口提供的应用标识与数据模式清单
- `rxdb-admin-template/packages/collaboration/src/server/bootstrap.ts` —— 可信初始化改用与自助创建相同的建行代码，行为不变
- `rxdb-admin-template/packages/collaboration/scripts/build-edge.mjs` —— 把数据模式清单与应用标识打进 Edge 产物
- `rxdb-admin-template/packages/collaboration/src/model.ts` —— `Command` 增加创建、改名、归档、恢复、退出；`Workspace` 增加状态；`signalKinds` 增加一类
- `rxdb-admin-template/packages/collaboration/src/reader.ts` —— `workspaces()` 读状态；已创建数与上限的读取
- `rxdb-admin-template/packages/collaboration/src/client/space-lifecycle.ts`（新增）—— 创建向导与改名、归档、恢复、退出确认框的原生 DOM
- `rxdb-admin-template/packages/collaboration/src/client/controller.ts` —— 创建并进入新空间、生命周期命令、退出后的结果判定
- `rxdb-admin-template/packages/collaboration/src/client/team-picker.ts` —— 移除「暂无可访问团队，请接受邀请」的旧空态（引导页归 ADMIN-US-240）
- `rxdb-admin-template/packages/collaboration/src/messages.ts` —— 向导、确认框、拒绝原因与审计动作的词条
- `rxdb-admin-template/apps/react/src/app/app.tsx`、`rxdb-admin-template/apps/angular/src/app/app.ts`、`rxdb-admin-template/apps/vue/src/app/app-layout.vue` —— 响应「空间已创建」「已退出空间」事件做路由跳转
- `rxdb-admin-template/packages/collaboration/src/server/engine.spec.ts` —— 生命周期命令的授权、归档期间的拒绝清单、最后一名管理员
- `rxdb-admin-template/packages/collaboration/src/server/repository.integration.spec.ts` —— 上限、并发创建、幂等重试、两种来源的初始行逐项比对
- `rxdb-admin-template/packages/collaboration/src/server/service-role.integration.spec.ts` —— 专用角色仍不能直接插入三张表，只能执行建空间函数；authenticated 与 anon 不能执行
- `rxdb-admin-template/packages/collaboration/src/server/caller-grants.integration.spec.ts` —— 已归档空间的授权快照与引擎同口径
- `rxdb-admin-template/packages/collaboration/src/server/contract.integration.spec.ts` —— 创建与生命周期命令在 Node 与 Edge 入口结果一致，含邮箱未验证的拒绝
- `rxdb-admin-template/packages/collaboration/e2e/collaboration.spec.ts` —— 三端创建、改名、归档与恢复、退出与接任，以及绕过界面的负例
- `rxdb-admin-template/packages/collaboration/README.md`、`rxdb-admin-template/deploy/README.md` —— 专用角色权限清单、上限的配置方法、自助创建与可信初始化并存的说明

## References

- [同步、空间与分支体验重做：方案与实施计划](../../plans/sync-workbench-redesign-tasks.md)
- [协作共享契约](../../collaboration-contract.md)：C01 的修订②④、C06 的补充③、C08「本机库与空间上下文」「降权、撤权与退出」、C10「个人空间与默认值」
- [决策 D-14～D-24](../../decisions.md#d-14单一数据通道)：D-21；D-06 第 7 条（被 D-21 修订）
- [ADMIN-EPIC-007](../../epics/ADMIN-EPIC-007.md)
- 前置：[ADMIN-US-241 角色预设与成员管理](ADMIN-US-241-role-presets-member-management.md)（管理员角色常量、把接任者设为管理员）
- 前置：[ADMIN-US-243 空间设置：主干保护与审批阶段配置](ADMIN-US-243-space-settings-protection-stages.md)（三档主干保护、设置页）
- 前置：[ADMIN-US-220 协作服务只部署 Supabase 即可运行](ADMIN-US-220-supabase-only-deployment.md)（专用角色与两个入口的契约测试）
- 同阶段：[ADMIN-US-245 邀请：按角色、落地卡片一键加入](ADMIN-US-245-role-based-invite-landing-card.md)、[ADMIN-US-233 权限变化的即时反馈](ADMIN-US-233-permission-change-feedback.md)（只锁该空间、通知类别）、[ADMIN-US-240 首次使用引导与空态](ADMIN-US-240-first-use-guidance-empty-states.md)
- 前序阶段：[ADMIN-US-237 空间切换器、空间路由与上下文恢复](ADMIN-US-237-space-switcher-routes-restore.md)、[ADMIN-US-234 只在此设备的内容：退出拦截、导出与移除](ADMIN-US-234-device-only-content-protection.md)、[ADMIN-US-225 三端全栈验收基座、角色预置账号与旧验收证据连续性](ADMIN-US-225-fullstack-acceptance-base-evidence-continuity.md)
- 后续：[ADMIN-US-266 个人空间：每个账号自带、推送即上云](ADMIN-US-266-personal-space.md)（复用建空间函数）、[ADMIN-US-254 团队分支：看见同事在改什么，并能移交](ADMIN-US-254-team-branches-transfer.md)（遗留分支的移交）、[ADMIN-US-259 空间审计日志](ADMIN-US-259-space-audit-log.md)（新事件的可读文案）
- 旧故事：[ADMIN-US-202 团队邀请、成员与工作区选择](ADMIN-US-202-team-membership-workspace.md)（AC#2 增加自助路径；AC#10、AC#11 保留）
- 旧故事：[ADMIN-US-203 团队操作权限与服务端隔离](ADMIN-US-203-permission-server-isolation.md)（AC#5 直写一律拒绝，继续成立）
- 旧故事：[ADMIN-US-224 团队库接入标准 Supabase 适配器：身份核对、成员授权快照与按权限显隐](ADMIN-US-224-team-database-standard-grants.md)（AC#7 同口径比对加归档一列）
- 旧故事：[ADMIN-US-217 协作服务生产部署与运维闭环](ADMIN-US-217-production-deployment-operations.md)（迁移幂等与目录快照复验）
- 平台能力：[US-029 按作用域的成员写权限：实体声明作用域与所需权限，本地写入口快速拒绝，三端按行显隐入口](../../../../requirements/stories/core/US-029-rbac-owner-role-permission.md)
- 平台能力：[US-039 整库一个作用域：库里每一行都属于同一个团队时，实体不带作用域列也能按授权快照判定写入、三端按权限显隐](../../../../requirements/stories/core/US-039-instance-access-scope.md)
