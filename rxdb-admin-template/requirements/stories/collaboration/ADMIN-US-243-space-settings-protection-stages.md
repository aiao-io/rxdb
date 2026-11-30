---
id: ADMIN-US-243
title: 空间设置：主干保护与审批阶段配置
status: Backlog
priority: High
epic: ADMIN-EPIC-007
created: 2026-11-29
updated: 2026-11-30
tags: [admin, space, settings, policy, approval, collaboration]
dependsOn: [ADMIN-US-216, ADMIN-US-233, ADMIN-US-237, ADMIN-US-241, ADMIN-US-242]
capabilities: []
---

# 用户故事：空间设置：主干保护与审批阶段配置

## 作为/我想要/以便

**作为** 空间管理员
**我想要** 在空间设置页用三档主干保护决定修改怎样进入主干，需要更细时再配置审批阶段，并在保存前看清会影响哪些进行中的变更请求
**以便** 小团队不必走审核，严肃数据仍走审核，改规则时不会悄悄让别人的批准作废

## 背景

- 交付阶段：阶段 3，顺序与出口见[计划](../../plans/sync-workbench-redesign-tasks.md#分阶段交付)；归属 [ADMIN-EPIC-007](../../epics/ADMIN-EPIC-007.md)。排在同阶段的 [ADMIN-US-242](ADMIN-US-242-role-based-visibility.md)（功能权限表、菜单过滤与路由的门）与 [ADMIN-US-233](ADMIN-US-233-permission-change-feedback.md)（通知表的类别与详情两列）之后。[ADMIN-US-261](ADMIN-US-261-direct-push-to-main.md) 交付之前，「直接推送」一档的实际效果是变更请求不需要批准、由有合并权的成员合并；推送即进入主干随 261 生效。档名始终不变，说明文字分步改写，见技术笔记「文案」。
- 承接的旧验收：ADMIN-US-216 AC#4（策略呈现为三档保护）。「当前适用的策略进入合并预览，旧策略下的结果不能授权新的合并」这一服务端语义保留；界面由「审批策略 v N」改为三档主干保护加策略修订号。旧故事保持 Done 留档，本故事交付时在该 AC 旁注明接替关系。
- 现状（界面）：审批策略在「成员与权限」分区的最下面（`rxdb-admin-template/packages/collaboration/src/client/admin-view.ts` 的 `policyView()` 与 `stageEditor()`），是一组阶段卡片加「保存审批策略」。删光阶段即免审批，界面只有一行提示；没有「主干保护」这个概念，保存前不说明会影响什么；没有审核权的成员只在名字旁标「（无审核权限）」，仍可以被勾成指定审核人，保存时才被服务端拒绝。阶段草稿按策略修订号缓存（`policyDrafts`），别人先保存之后，本页没保存的改动被直接换掉。
- 现状（服务端，本故事沿用）：`policy` 命令（`rxdb-admin-template/packages/collaboration/src/server/membership.ts`，本条其余文件在同一目录）须持有 manage，带预期修订号，过期即拒；校验阶段标识不重复、人数是 1～100 的整数、前置阶段排在前面、指定审核人是有效且持有 review 的成员；阶段至多 20 个（`input.ts`）。策略按修订只追加存放，治理行指向当前修订。合并预览记下生成时的策略修订，修订变化后针对旧预览的批准与合并被拒（`governance.ts` 的 `currentCandidate()`）。策略命令对治理行加排他锁、合并加共享锁（`scope.ts`），两者并发时按服务端事务先后裁决。初始化的默认策略是一个阶段、1 人、不指定审核人（`engine.ts` 的 `bootstrap()`）。
- 规则来源：三档的定义、修改保护级别的规定与默认值见[共享契约的下一版规则](../../collaboration-contract.md#下一版规则) C10，「免审批」改称见 C05 的修订第 ③ 项，预览与批准的绑定见 C04，设置页的所需权限与适用空间见 C08 的功能权限表，主干保护变更通知见 C07 的「需要处理与通知」；方向见[决策](../../decisions.md#d-14单一数据通道) D-16、D-19。

## 范围边界

### In Scope

- 空间设置页（仅管理员）及其地址与侧栏「空间设置」项：ADMIN-US-237 的空间路由里没有设置页，由本故事登记。页面按分区组织，本故事交付「主干保护」分区；空间改名与归档、用量与配额、保留已有批准由各自的故事加分区
- 三档主干保护：直接推送、需要审核、多级审批，单选，各有一句说明；当前档由阶段配置推导
- 多级审批的阶段配置迁入设置页：阶段名、所需人数、指定审核人、先后
- 保存前的确认：写明原档与新档、受影响的进行中变更请求数量、它们的合并预览与已有批准会过期
- 保存后：产生新的策略修订；审计记下原档与新档；通知除操作者外的全体有效成员；各端不刷新即显示新档
- 配置的校验与提示：非法配置逐项指出；合格审核者不足时警告并给出出路
- 并发与多标签页：没保存的改动不被别人的保存冲掉，过期的保存被拒
- 离线只读
- 「成员与角色」页里的审批策略分区下线

### Out of Scope

- 直接推送的动作本身、单次上限与「已上传、尚未进入主干」，以及改为需要审核或多级审批时主干位置上的修改与分批途中的分支怎样处理（[ADMIN-US-261](ADMIN-US-261-direct-push-to-main.md)）
- 「保留已有批准」开关，含改为直接推送时开关随之关闭（[ADMIN-US-264](ADMIN-US-264-keep-approvals-on-clean-advance.md)）
- 保护级别变化或主干前进之后合并预览的自动重算与「预览待刷新」（[ADMIN-US-262](ADMIN-US-262-one-step-submit-request-merge.md)）；本故事交付时重新生成沿用现有入口
- 批准自动归入阶段、合并条件清单、变更请求上「没有可以批准的成员」的出路（[ADMIN-US-263](ADMIN-US-263-single-screen-review-merge-checklist.md)）；本故事只在设置页按每个阶段各自判断合格审核者够不够，263 交付时改为把全部阶段放在一起、一人只计一个阶段判断
- 通知表的类别与详情两列、可空的变更请求列（[ADMIN-US-233](ADMIN-US-233-permission-change-feedback.md) 的迁移）；本故事只新增「主干保护变更」一个类别
- 空间归档期间修改主干保护被服务端拒绝（[ADMIN-US-271](ADMIN-US-271-space-rename-archive-restore.md) 的归档只读）
- 保存的结果不确定时的需要处理条目（[ADMIN-US-232](ADMIN-US-232-needs-attention-divergence-uncertain-session.md)）
- 创建空间时按人数预选默认档（[ADMIN-US-244](ADMIN-US-244-self-serve-team-space-lifecycle.md)）；空间改名与归档（[ADMIN-US-271](ADMIN-US-271-space-rename-archive-restore.md)）；受邀人的默认角色随主干保护给出（[ADMIN-US-245](ADMIN-US-245-role-based-invite-landing-card.md)）
- 用量与配额（[ADMIN-US-248](ADMIN-US-248-space-scale-quota-retention.md)）；个人空间固定为直接推送（[ADMIN-US-266](ADMIN-US-266-personal-space.md)）
- 审计条目的可读呈现（[ADMIN-US-259](ADMIN-US-259-space-audit-log.md)）；通知进入顶栏铃铛（[ADMIN-US-265](ADMIN-US-265-review-inbox-notifications-presence-in-shell.md)）
- 按权限隐藏侧栏项、无权时的说明页与路由的门（[ADMIN-US-242](ADMIN-US-242-role-based-visibility.md)）；本故事只登记路由与菜单项，并声明它需要成员管理权
- 阶段拖动排序、按实体或业务规则触发不同的阶段：不在本轮

## 验收标准

| #   | 前置条件                                                                                                                                           | 操作                                                                                                                                                                                | 预期结果                                                                                                                                                                                                                                                                                                                                                                                                    | 状态 |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| 1   | 管理员进入一个默认配置的空间（一个审核阶段、1 人、不指定审核人），在线                                                                             | 打开「空间设置」；再打开「成员与角色」                                                                                                                                              | 设置页第一个分区是主干保护：直接推送、需要审核、多级审批三档单选，每档一句说明，写明修改怎样进入主干、由谁合并；当前选中「需要审核」，并显示主干保护的修订号（例如「修订 1」）；选「多级审批」后展开阶段配置，可以增删阶段，为每个阶段填阶段名、所需人数、指定审核人与是否等待前面的阶段；没有改动时「保存」不可用。「成员与角色」页里不再有审批策略                                                        | ⬜   |
| 2   | 需要审核的空间，有 2 条进行中的变更请求                                                                                                            | 管理员改选「直接推送」并保存                                                                                                                                                        | 保存前的确认写明由需要审核改为直接推送，2 条进行中的变更请求的合并预览与已有批准会过期、之后由分支所有者或有合并权的成员重新生成合并预览；确认后修订号加一；审计新增一条，含操作者、原档与新档；管理员的页面不刷新即显示新档                                                                                                                                                                                | ⬜   |
| 3   | 接上一条：两条变更请求里，一条此前已获批准，另一条有未解除的退回修改                                                                               | 查看两条变更请求；针对旧合并预览直接调用批准与合并；分支所有者重新生成合并预览后，合并者再合并                                                                                      | 界面上批准与合并不可用并写明合并预览已过期、需要重新生成，分支所有者与有合并权的成员看到重新生成的入口；直接调用被服务端拒绝；没有任何变更请求被自动合并。重新生成合并预览后，第一条不需要批准即可由合并者合并，第二条仍被未解除的退回修改拦下；讨论与必须处理的讨论都还在                                                                                                                                  | ⬜   |
| 4   | 升级前已有四种配置的空间：零个审批阶段；默认的一个阶段；两个有先后的阶段，其中一个指定了审核人；一个阶段、1 人、不指定审核人、阶段名被改成「法务」 | 升级后管理员打开设置页，不做修改；四个空间各走一遍从创建变更请求到合并                                                                                                              | 依次显示为直接推送、需要审核、多级审批、多级审批；两个多级审批空间的阶段名、人数、指定审核人与先后和升级前逐项相同，「法务」仍叫「法务」；打开页面不产生新的修订；四个空间里批准与合并的结果与升级前相同                                                                                                                                                                                                    | ⬜   |
| 5   | 多级审批的配置表单；分四种情形                                                                                                                     | 所需人数填 0 或 101；给阶段指定一名没有审核权的成员；某阶段的所需人数大于空间里合格审核者的人数；打开设置页时某阶段已有的一名指定审核人已被改成没有审核权的角色、另一名已被移出空间 | 第一种：该项旁写明人数须为 1～100，保存不可用。第二种：没有审核权的成员留在名单里但不可勾选，并标注没有审核权。第三种：显示警告，写明合格审核者几人、需要几人，给出去「成员与角色」邀请或调整角色、改用直接推送两条出路，仍可以保存。第四种：该阶段分别标出这两人（已移出的显示为已离开的成员），保存不可用，直到移除他们或恢复前者的审核权。去掉界面限制直接调用时，第一、二、四种被服务端拒绝，修订号不变 | ⬜   |
| 6   | 两名管理员都打开了设置页（或同一名管理员开了两个标签页）；甲已经改了阶段配置但没有保存                                                             | 乙先保存另一份配置；甲再点保存；甲在有未保存输入时切换空间                                                                                                                          | 乙保存后，甲的页面不刷新即提示主干保护已被修改，甲没保存的输入仍在；甲的保存被拒，乙的配置不被覆盖；甲选择载入最新后看到乙的配置，可以在其上重新修改并保存。有未保存输入时切换空间被拦下并定位到设置表单                                                                                                                                                                                                    | ⬜   |
| 7   | 编辑者，以及持有合并权但不是管理员的合并者，各有一个有效会话                                                                                       | 查看侧栏并直接打开设置地址；绕过界面直接调用修改主干保护的命令                                                                                                                      | 侧栏没有「空间设置」；直达地址显示无权访问页并写明需要管理员；命令被服务端以无权限拒绝，修订号、审计与进行中变更请求的状态都没有变化                                                                                                                                                                                                                                                                        | ⬜   |
| 8   | 分两个场景：管理员在线打开过设置页之后断网；从未在线读到过主干保护就离线进入空间                                                                   | 打开「空间设置」；第一场景随后恢复联网                                                                                                                                              | 第一场景：只读显示上次读到的档位与各阶段的阶段名、所需人数、指定审核人人数与先后，并标注读取时间；三档选项与保存都保留、可聚焦并读出离线的原因；不排队任何修改，恢复联网后不自动保存，页面显示云端当前的配置。第二场景：页面写明联网后才能查看与修改                                                                                                                                                        | ⬜   |
| 9   | 接 AC#2 的保存；编辑者乙在线开着该空间的页面                                                                                                       | 乙不刷新查看页面与通知；管理员查看自己的通知                                                                                                                                        | 乙不刷新即收到一条主干保护变更的通知，写明调整人、原档与新档；乙页面上的档位与说明显示新档；管理员自己不收到这条通知                                                                                                                                                                                                                                                                                        | ⬜   |
| 10  | 直接推送的空间，有一条编辑者发起的变更请求：合并预览是当前的、检查通过、没有任何批准，此刻可以直接合并                                             | 管理员改选「需要审核」并保存；合并者针对旧合并预览直接调用合并；分支所有者重新生成合并预览后，合并者再合并；一名不是作者的审核者批准后，合并者再合并                                | 改档后界面上合并不可用并写明合并预览已过期，直接调用被服务端拒绝；重新生成合并预览后，没有批准时合并仍不可用并写明还需要 1 人批准，直接调用同样被拒；批准之后合并成功                                                                                                                                                                                                                                       | ⬜   |
| 11  | 两个需要审核的空间：一个只有管理员一人；一个有管理员与编辑者乙                                                                                     | 管理员分别打开两个空间的设置页；随后在第二个空间邀请一名审核者，对方加入后再打开                                                                                                    | 两个空间的「需要审核」一档下方都显示提示：能批准变更请求的只有管理员 1 人，管理员自己发起的变更请求在这一档下没有人能批准，并给出去「成员与角色」邀请审核者、合并者或管理员的入口；提示不拦保存。审核者加入后提示消失                                                                                                                                                                                       | ⬜   |
| 12  | 需要审核的空间，一条变更请求已获批准、合并预览是当前的；服务端测试可控制两个事务的提交先后                                                         | 管理员改为多级审批（两个阶段）与合并者合并这条变更请求并发，分别让改档先提交与合并先提交；再让改档与一名审核者对同一份预览的批准并发                                                | 改档先提交：合并按新规则被拒，变更请求仍在审核中，主干不变；合并先提交：合并成功，改档随后成功，审计里合并在前、改档在后。改档先于批准提交时批准被拒，批准先提交时它随改档过期、不计入新预览。任一时序都没有只提交了一半的状态。验证层级为服务端（引擎单测与仓储集成测试）                                                                                                                                  | ⬜   |
| 13  | 三端（Angular / React / Vue）；ADMIN-US-225 预置的角色账号与两种主干保护的空间                                                                     | 运行同一份空间设置用例                                                                                                                                                              | 结果、文案与 testid 一致，任一端缺入口即失败                                                                                                                                                                                                                                                                                                                                                                | ⬜   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据：尚未实现。交付时按 AC 编号补测试文件与复验命令，三端各有同层证据。

## 交付阶段

1. 步骤一，设置页与三档：设置页的地址与侧栏项、分区登记表、`protection.ts`、阶段表单从成员页迁入、无变化不能保存、配置的校验与提示、草稿与并发。对应 AC#1、AC#4、AC#5、AC#6、AC#7、AC#11。
2. 步骤二，保存的影响：确认框里受影响的数量、审计带新旧配置、主干保护变更通知（用 ADMIN-US-233 已合入的通知表类别列）、进行中变更请求的预览过期与重新生成、改档与合并和批准的并发。对应 AC#2、AC#3、AC#9、AC#10、AC#12。
3. 步骤三，离线：主干保护进空间目录缓存、离线只读。对应 AC#8。

每一步都补三端同层证据（AC#13）；三步可以分开合入，都在阶段 3 内完成、不单独发布，全部 AC 通过后故事才标 Done。

## 技术笔记

未带前缀的路径相对协作包源码 `rxdb-admin-template/packages/collaboration/src/`；以 `apps/`、`packages/`、`supabase/` 开头的相对产品根 `rxdb-admin-template/`。

**档位由阶段配置推导，不加列，不做数据迁移**

- 新增 `protection.ts`（服务端也要引用，不放 `client/`；`tsconfig.server.json` 的 `include` 是显式清单，要把它加进去）。`protectionOf(stages)` 返回三档之一：零个阶段是直接推送；恰好一个阶段，且与下一条 `stagesFor()` 给出的规范阶段逐项相同（标识 `review`、阶段名「审核」、人数 1、不指定审核人、没有前置）是需要审核；其余都是多级审批（C10）。只有一个阶段但要 2 人批准、指定了审核人，或阶段名、标识与规范阶段不同（例如升级前改名为「法务」的单阶段），也归多级审批：设置页因此展开阶段配置、照常显示原名，保存时不会被改写成「审核」，变更请求页按 `stage.name` 显示的阶段名与设置页一致。
- 反向的 `stagesFor(level)`：直接推送给空数组；需要审核给 `{ id: 'review', name: '审核', minimum: 1, reviewers: [], after: [] }`，与 `server/engine.ts` 的 `bootstrap()` 写下的默认策略逐字相同，`bootstrap()` 改为引用它；多级审批没有规范形态，用表单里的阶段。
- 阶段标识 `review` 要保留：零个阶段时 `server/governance.ts` 的 `assertStage()` 只接受阶段标识为 `review` 的批准，`client/pr-view.ts` 也以它为缺省值。
- ADMIN-US-244 的创建向导与 ADMIN-US-245 的默认角色复用这两个函数，不各写一份判定。
- 改档与合并、批准并发时按服务端事务的提交先后裁决（C06、C10）：策略命令持治理行排他锁、合并与批准持共享锁（`scope.ts`），先提交的一方生效，后提交的一方按它提交时读到的策略修订与预览判定。AC#12 用引擎单测与仓储集成测试分别固定两种提交顺序，不做浏览器层断言。

**服务端：不新增命令，沿用 `policy`，改两处**

- 结果带上变更前的修订号与阶段配置。`execute()` 把命令与结果一并写进审计详情，审计从此同时有新旧两份阶段配置，原档与新档由 `protectionOf()` 推导；旧配置不需要另开读取投影。
- 命令成功后，给空间里除操作者之外、有效且持有 read 的成员各写一条通知，类别是主干保护变更，详情是调整人、原档、新档与新修订号，不含业务内容。今天通知表的 `pr_id` 非空且外键指向变更请求（迁移 `202611170002_workspace_tables.sql`），写不进这类通知。通知行的通用化（`pr_id` 放开非空，增加 `kind` 与 `details` 两列，投影 `public.admin_notifications` 带出新列，`server/pg-workspace.ts` 的读写随之改）由 ADMIN-US-233 的迁移引入；本故事排在 233 之后，只新增一个类别，不带迁移。这类通知不进「需要处理」：它不影响本机未推送的内容（C07）。顶栏铃铛里的呈现归 ADMIN-US-265，不新增类别。
- 广播不用改：`server/signal.ts` 的 `broadcastOf()` 已按策略变化发 `policy` 类别，按通知行发 `notices` 与收件人。
- 服务端对内容相同的 `policy` 命令同样产生新修订并使全部合并预览过期。本故事不改这一点（改了会动 ADMIN-US-216 AC#4 的修订语义），只在界面拦下：表单与当前修订逐项相同时保存停用。

**进行中的变更请求怎样按新规则重算（阶段 3 的实际机制）**

- 修订变化后旧合并预览在服务端立即失效：`currentCandidate()` 比对预览记下的策略修订。批准只对它绑定的那份预览有效（`approval.ts` 的 `validApproval()`），所以旧批准不会计入新预览。退回修改与必须处理的讨论不绑定预览，继续阻塞（C04、C05）。
- 重新生成沿用现有的生成合并预览入口：变更请求作者且有编辑权，或有合并权的成员（`server/access.ts` 的 `managePr()`）。阶段 3 没有移交，作者就是分支所有者，AC 里写「分支所有者」；ADMIN-US-254 交付后服务端改认来源分支的当前所有者（C08）。ADMIN-US-262 交付后改为惰性重算与「预览待刷新」，AC#3 届时只换入口定位，断言不变。
- 变更请求页今天已按 `policyVersion` 判定预览是否当前，过期时写明「已过期，必须重新生成并审核」（`client/pr-view.ts`），AC#3 的界面断言沿用它；同页的「策略 v N」字样随 ADMIN-US-228 的术语切换改称修订。
- 改为直接推送不触发任何合并；改为需要审核或多级审批后，此前零批准即可合并的变更请求要按新阶段取得批准（C10，AC#10）。「保留已有批准」开关不适用于策略修订的变化；改为直接推送时开关随之关闭，由 ADMIN-US-264 在它的开关上落实。
- ADMIN-US-261 交付后，改为需要审核或多级审批还牵涉两类直接推送的中间状态，由 261 落实（主干位置上的修改见 261 AC#6，分批途中的分支见 261 技术笔记）：分批途中「已上传、尚未进入主干」的那条分支按普通的已推送分支处理，由所有者送审；有合并权的成员在主干位置上尚未上传的修改成为一条仅在此设备的命名分支，修改都在。本故事的确认框届时不另加计数。
- 确认框里的数量用读取来源已有的计数接口（`read-source.ts` 的 `count()`）对只读投影 `admin_prs` 按状态计数，不用团队页窗口内的列表：`WorkspaceSummary.prs` 只含最近一窗。

**设置页**

- 新增 `client/settings-view.ts`，一份原生 DOM。`policyView()`、`stageEditor()` 与 `policyDrafts` 从 `client/admin-view.ts` 移入并改造。
- 分区用一张登记表：分区键、标题、所需的功能键、渲染函数。本故事登记「主干保护」；ADMIN-US-271、ADMIN-US-248、ADMIN-US-264 各自登记；个人空间里登记哪些分区由 ADMIN-US-266 定。没有登记的分区不渲染空壳。
- 路由：在 ADMIN-US-237 的路由清单（`client/space-directory.ts`）里登记设置页一项，段名 `settings`，归侧栏「空间」分组；三端的路由表与菜单按清单生成，对称性扫描随之覆盖。页面内容挂到 ADMIN-US-237 的分区页宿主。
- 权限：清单项的功能键取 ADMIN-US-242 功能权限表的「空间设置」（manage，适用空间为全部，C08）；侧栏项的隐藏与路由的门由 242 提供，页面内不另写权限判断。空间已归档时（[ADMIN-US-271](ADMIN-US-271-space-rename-archive-restore.md)）设置页照常可进，主干保护分区照常显示当前配置，三档、阶段表单与「保存」保留、可聚焦但停用，写明空间已归档（原因码 `space-archived`，由 242 的判定函数按 271 增加的空间状态入参给出）；服务端同样拒绝 `policy` 命令。

**阶段表单**

- 「等待前面所有阶段」开关沿用现状：勾选即把前置设为排在它前面的全部阶段。经命令写入的部分前置（只等其中几个阶段）原样显示为阶段名清单，用户没有动这一项时保存不改写它。
- 指定审核人只列有效成员。没有 review 的成员不可勾选并标注（今天可以勾选，保存时才被拒）。名单里已有、现在没有 review 的成员单独标出并要求处理：这种状态来自 ADMIN-US-241 的降级，241 在改角色的确认框里已提示。名单里已有、已被移出空间的成员同样要求移除：成员投影 `public.admin_members` 只返回有效成员，今天的 `stageEditor()` 按成员列表渲染勾选框，这样的标识不显示却留在阶段里，保存被服务端以「阶段审核人没有审核权限」拒绝而界面看不出原因；改为按名单逐个渲染，不在成员列表里的显示为已离开的成员。
- 合格审核者人数 = 有效、持有 review、在名单内的成员数；名单为空则不限名单。少于所需人数时警告但允许保存（C10）。恰好等于所需人数时另作提示：这几人自己发起的变更请求在该阶段凑不齐人数（不能审核自己的变更请求）；初始化的默认策略在只有管理员一人、或只有管理员与编辑者的空间里就是这种状态（编辑者没有 review，C08），所以这一档最需要提醒。需要审核一档没有阶段表单，警告与提示显示在三档单选的「需要审核」下方，出路与警告相同（AC#11）；多级审批显示在对应的阶段卡片上。本故事按每个阶段各自判断；ADMIN-US-263 交付批准自动归入阶段后，这条提示改为把全部阶段放在一起、一人只计一个阶段判断，复用 263 的归入函数，由 263 修改（C05 的修订第 ② 项）。
- 单选是用户的选择，编辑期间不随表单内容跳动；保存时按 `protectionOf()` 推导实际档位，与所选不同时（多级审批表单改到恰好一个阶段、1 人、不指定审核人）确认框写明保存后显示为需要审核。从多级审批改为另外两档时，确认框列出将被替换掉的阶段。改选多级审批时以当前阶段配置为起点，当前是直接推送则以需要审核的规范阶段为起点。
- 上限取服务端的：至多 20 个阶段，每阶段 1～100 人。

**草稿与并发**

- `policyDrafts` 今天按修订号换草稿，等于静默丢弃输入。改为草稿记下它所基于的修订号：收到 `policy` 类别的广播、重读到的修订号变化时保留草稿，显示提示条与「载入最新」；保存时带草稿所基于的修订号，由服务端以 `stale` 拒绝。
- 未保存的草稿接入现有的未保存输入机制（`client/unsaved-input.ts`），供 ADMIN-US-237 的切换空间拦截与浏览器的离开提示使用。
- 保存经 `client/controller.ts` 的 `run()` 发出，沿用待确认记录。回执丢失时按 ADMIN-US-232 成为一条不拦任何操作的需要处理条目，联网后自动查一次回执，不自动重发；用户在条目上点重试时沿用原幂等键，已成功的返回原回执，修订号已变的按 `stale` 呈现并保留草稿。

**离线**

- 主干保护来自在线读取的工作区行（只读投影 `public.admin_workspaces` 的 `policy_version` 与 `policy_stages`），今天没有本机缓存。每次读到工作区行时把修订号、阶段配置与读取时间存进 ADMIN-US-237 的空间目录缓存（`client/space-directory.ts`，按用户存在 `localStorage`）；设置页离线时读它。ADMIN-US-261 的上下文条离线时读同一份缓存。
- 成员名单不缓存：离线时指定审核人只显示人数，不显示邮箱。

**文案**

- 说明的建议稿。直接推送分三步，档名始终是「直接推送」（计划的用户词汇，不为过渡另起一个词）：阶段 3 写「不需要审核。修改推送到分支并发起变更请求后，由有合并权的成员直接合并到主干」；ADMIN-US-261 交付时由 261 改为「有合并权的成员推送即进入主干；其他成员推送到自己的分支，经变更请求由有合并权的成员合并」；ADMIN-US-262 交付「请求合并」时由 262 再改：261 已交付时为「有合并权的成员推送即进入主干；其他成员推送到自己的分支后请求合并，由有合并权的成员合并」，261 因规模预算不进入本轮时为「不需要审核。修改推送到分支并请求合并后，由有合并权的成员直接合并到主干」。需要审核：「修改先推送到分支并送审，至少一名不是作者的审核者批准后，由有合并权的成员合并」。多级审批：「按阶段审核：可以设置阶段名、所需人数、指定审核人与先后，全部阶段满足后才能合并」。三档都写明仍要通过检查、解决冲突并处理退回修改。
- 界面称「修订」，不称「版本」：术语表里版本只指数据版本。

**三端对称**

- 设置页、确认框与提示条都是协作包的一份原生 DOM；三端沿用 ADMIN-US-237 的分区页宿主，只在路由表里按清单多出一项。
- testid 登记进 ADMIN-US-227 的契约文档：设置页 `space-settings`，分区 `settings-section`（带 `data-section`，本故事取 `protection`）；档位单选组 `protection-level`，三档 `protection-level-option`（带 `data-level`：`direct`、`review`、`staged`），修订号 `protection-revision`；阶段卡片 `stage-card`（带 `data-stage-id`），`stage-add`、`stage-remove`，指定审核人的勾选 `stage-reviewer`（带 `data-member-id`，不合格时带 `data-ineligible`：`no-review`、`left`），合格审核者不足的警告 `stage-shortfall`（带 `data-severity`：`shortfall` 为少于所需人数、`self-review` 为恰好等于）；「需要审核」一档下方的同一警告与提示 `protection-reviewer-hint`（`data-severity` 取值相同）；`settings-save`；确认框 `settings-confirm`，内含 `settings-confirm-submit`、`settings-confirm-cancel`；配置已变化的提示条 `settings-stale` 与其中的 `settings-reload`（载入最新）；离线只读时的读取时间 `settings-read-at`。通知行的 `data-notice-kind` 取 `protection`。文案进 `messages.ts`，中文与英文各一份。

**其他**

- 不依赖平台新能力，没有需要在 ADMIN-US-226 验证的假设。
- `client/admin-view.spec.ts` 的「审批策略：阶段的审核人从成员里勾选…」迁到设置页的用例。`packages/collaboration/e2e/collaboration.spec.ts` 的「两阶段审批、在线成员和越权合并拒绝」里配置阶段的步骤改走设置页，断言不变。

## 实现文件

- `rxdb-admin-template/packages/collaboration/src/protection.ts`（新增）—— `protectionOf()` 与 `stagesFor()`，客户端与服务端共用
- `rxdb-admin-template/packages/collaboration/tsconfig.server.json` —— `include` 加上 `src/protection.ts`
- `rxdb-admin-template/packages/collaboration/src/protection.spec.ts`（新增）—— 三档的判定边界：零阶段、默认单阶段、单阶段多人、单阶段指定审核人、单阶段改名或换了标识、多阶段
- `rxdb-admin-template/packages/collaboration/src/client/settings-view.ts`（新增）—— 设置页、分区登记表、主干保护分区、阶段表单、确认框与提示条
- `rxdb-admin-template/packages/collaboration/src/client/settings-view.spec.ts`（新增）—— 先写红测试：三档推导、无变化不保存、四种配置情形、草稿在修订变化后保留、离线只读
- `rxdb-admin-template/packages/collaboration/src/client/admin-view.ts` —— 移出 `policyView()`、`stageEditor()` 与 `policyDrafts`
- `rxdb-admin-template/packages/collaboration/src/client/admin-view.spec.ts` —— 审批策略的用例迁到设置页
- `rxdb-admin-template/packages/collaboration/src/client/notifications-view.ts` —— 渲染主干保护变更的通知
- `rxdb-admin-template/packages/collaboration/src/client/unsaved-input.ts` —— 设置页的草稿接入未保存输入的报告
- `rxdb-admin-template/packages/collaboration/src/client/space-directory.ts`（由 ADMIN-US-237 新增）—— 路由清单登记设置页；空间目录缓存增加主干保护与读取时间
- `rxdb-admin-template/packages/collaboration/src/reader.ts` —— 进行中变更请求的计数
- `rxdb-admin-template/packages/collaboration/src/server/membership.ts` —— `policy` 命令的结果带上变更前的修订号与阶段配置；写主干保护变更通知
- `rxdb-admin-template/packages/collaboration/src/server/engine.ts` —— `bootstrap()` 的默认策略取自 `stagesFor()`
- `rxdb-admin-template/packages/collaboration/src/server/engine.spec.ts` —— 红测试：审计带新旧配置、通知的收件人不含操作者与无查看权的成员、修订变化后旧预览的批准与合并被拒、改档与合并和批准按提交先后裁决
- `rxdb-admin-template/packages/collaboration/src/server/repository.integration.spec.ts` —— 改档与合并并发的两种提交顺序在真实 PostgreSQL 上的结果
- `rxdb-admin-template/packages/collaboration/src/model.ts` —— 通知的类别增加主干保护变更及其载荷（类别字段与迁移由 ADMIN-US-233 引入）
- `rxdb-admin-template/packages/collaboration/src/messages.ts` —— 设置页、三档说明、确认框、警告与通知的中英文词条
- `rxdb-admin-template/packages/collaboration/src/index.ts` —— 导出 `protectionOf()`、`stagesFor()` 与设置页的挂载函数
- `rxdb-admin-template/apps/react/src/app/router.tsx`、`rxdb-admin-template/apps/angular/src/app/app.routes.ts`、`rxdb-admin-template/apps/vue/src/app/router.ts` —— 空间子树按路由清单增加设置页一项
- `rxdb-admin-template/apps/react/src/app/i18n/domain-messages.ts`、`rxdb-admin-template/apps/angular/src/app/i18n/domain-messages.ts`、`rxdb-admin-template/apps/vue/src/app/i18n/domain-messages.ts` —— 侧栏「空间设置」的菜单词条
- `rxdb-admin-template/packages/collaboration/e2e/collaboration.spec.ts` —— 配置审批阶段的步骤改走设置页
- `rxdb-admin-template/packages/collaboration/e2e/shell/`（由 ADMIN-US-225 新增的目录）—— 空间设置的三端用例（新增）：三档切换、进行中变更请求的重算、并发、离线与绕过界面的负例
- `rxdb-admin-template/packages/collaboration/README.md` —— testid 契约补设置页

## References

- [同步、空间与分支体验重做：方案与实施计划](../../plans/sync-workbench-redesign-tasks.md)
- [协作共享契约](../../collaboration-contract.md)：C10（三档定义、修改保护级别）、C04（预览绑定策略修订）、C05（聚合规则与改称）、C06（并发时的原子裁决顺序）、C07（主干保护变更通知）、C08（设置页的所需权限与适用空间）
- [决策 D-14～D-24](../../decisions.md#d-14单一数据通道)：D-16、D-19
- [ADMIN-EPIC-007](../../epics/ADMIN-EPIC-007.md)
- 前置：[ADMIN-US-241 角色预设与成员管理](ADMIN-US-241-role-presets-member-management.md)
- 前置：[ADMIN-US-216 多级审批与可配置合并规则](ADMIN-US-216-multi-level-approval.md)
- 前置：[ADMIN-US-237 空间切换器、空间路由与上下文恢复](ADMIN-US-237-space-switcher-routes-restore.md)
- 前置：[ADMIN-US-242 按角色显隐：菜单、路由、顶栏与页面入口同一口径](ADMIN-US-242-role-based-visibility.md)（功能权限表、按权限隐藏侧栏项与路由的门）
- 前置：[ADMIN-US-233 权限变化的即时反馈](ADMIN-US-233-permission-change-feedback.md)（通知行的通用化）
- 同阶段：[ADMIN-US-244 自助创建团队空间](ADMIN-US-244-self-serve-team-space-lifecycle.md)、[ADMIN-US-271 空间改名、归档与恢复](ADMIN-US-271-space-rename-archive-restore.md)（「空间」分区与归档只读）、[ADMIN-US-245 邀请：按角色、落地卡片一键加入](ADMIN-US-245-role-based-invite-landing-card.md)
- 前序阶段：[ADMIN-US-228 术语一次切换与协作用例迁移](ADMIN-US-228-terminology-switch-e2e-migration.md)（「策略 v N」改称修订）、[ADMIN-US-232 需要处理：分叉、结果不确定与会话过期](ADMIN-US-232-needs-attention-divergence-uncertain-session.md)（结果不确定的条目）
- 后续：[ADMIN-US-254 团队分支：看见同事在改什么，并能移交](ADMIN-US-254-team-branches-transfer.md)（重新生成合并预览改认分支所有者）、[ADMIN-US-261 直接推送到主干](ADMIN-US-261-direct-push-to-main.md)、[ADMIN-US-262 一步送审与请求合并](ADMIN-US-262-one-step-submit-request-merge.md)、[ADMIN-US-263 审核一屏完成：合并条件清单、批准并合并与自动合并](ADMIN-US-263-single-screen-review-merge-checklist.md)、[ADMIN-US-264 主干无冲突前进时保留已有批准（空间开关）](ADMIN-US-264-keep-approvals-on-clean-advance.md)、[ADMIN-US-248 空间规模、配额与保留](ADMIN-US-248-space-scale-quota-retention.md)、[ADMIN-US-259 空间审计日志](ADMIN-US-259-space-audit-log.md)、[ADMIN-US-265 变更请求收件箱、通知与在线成员进入外壳](ADMIN-US-265-review-inbox-notifications-presence-in-shell.md)、[ADMIN-US-266 个人空间：每个账号自带、推送即上云](ADMIN-US-266-personal-space.md)
- 内核与 testid 契约：[ADMIN-US-227 同步工作台内核、三端同名绑定与顶栏同步组](ADMIN-US-227-sync-workbench-kernel-bindings-header.md)
- 旧故事：[ADMIN-US-209 数据 PR 审核、批准与要求修改](ADMIN-US-209-review-approval.md)、[ADMIN-US-212 有权限合并与原子提交](ADMIN-US-212-authorized-atomic-merge.md)（AC#4 的免审批合并）
