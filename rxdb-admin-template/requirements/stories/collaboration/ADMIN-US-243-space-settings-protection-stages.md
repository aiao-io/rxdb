---
id: ADMIN-US-243
title: 空间设置：主干保护与审批阶段配置
status: Backlog
priority: High
epic: ADMIN-EPIC-007
created: 2026-11-29
updated: 2026-11-29
tags: [admin, space, settings, policy, approval, collaboration]
dependsOn: [ADMIN-US-241, ADMIN-US-216, ADMIN-US-237]
capabilities: []
---

# 用户故事：空间设置：主干保护与审批阶段配置

## 作为/我想要/以便

**作为** 空间管理员
**我想要** 在空间设置页用三档主干保护决定修改怎样进入主干，需要更细时再配置审批阶段，并在保存前看清会影响哪些进行中的变更请求
**以便** 小团队不必走审核，严肃数据仍走审核，改规则时不会悄悄让别人的批准作废

## 背景

- 交付阶段：阶段 3，顺序与出口见[计划](../../plans/sync-workbench-redesign-tasks.md#分阶段交付)；归属 [ADMIN-EPIC-007](../../epics/ADMIN-EPIC-007.md)。[ADMIN-US-261](ADMIN-US-261-direct-push-to-main.md) 交付之前，「直接推送」一档的实际效果是变更请求不需要批准、由有合并权的成员合并；推送即进入主干随 261 生效，届时只改这一档的说明文字。
- 承接的旧验收：ADMIN-US-216 AC#4（策略呈现为三档保护）。「当前适用的策略进入合并预览，旧策略下的结果不能授权新的合并」这一服务端语义保留；界面由「审批策略 v N」改为三档主干保护加策略修订号。旧故事保持 Done 留档，本故事交付时在该 AC 旁注明接替关系。
- 现状（界面）：审批策略在「成员与权限」分区的最下面（`rxdb-admin-template/packages/collaboration/src/client/admin-view.ts` 的 `policyView()` 与 `stageEditor()`），是一组阶段卡片加「保存审批策略」。删光阶段即免审批，界面只有一行提示；没有「主干保护」这个概念，保存前不说明会影响什么；没有审核权的成员可以被勾成指定审核人，保存时才被服务端拒绝。阶段草稿按策略修订号缓存（`policyDrafts`），别人先保存之后，本页没保存的改动被直接换掉。
- 现状（服务端，本故事沿用）：`policy` 命令（`rxdb-admin-template/packages/collaboration/src/server/membership.ts`，本条其余文件在同一目录）须持有 manage，带预期修订号，过期即拒；校验阶段标识不重复、人数是 1～100 的整数、前置阶段排在前面、指定审核人是有效且持有 review 的成员；阶段至多 20 个（`input.ts`）。策略按修订只追加存放，治理行指向当前修订。合并预览记下生成时的策略修订，修订变化后针对旧预览的批准与合并被拒（`governance.ts` 的 `currentCandidate()`）。策略命令对治理行加排他锁、合并加共享锁（`scope.ts`），两者并发时按服务端事务先后裁决。初始化的默认策略是一个阶段、1 人、不指定审核人（`engine.ts` 的 `bootstrap()`）。
- 规则来源：三档的定义、修改保护级别的规定与默认值见[共享契约的下一版规则](../../collaboration-contract.md#下一版规则) C10，「免审批」改称见 C05 的修订，预览与批准的绑定见 C04；方向见[决策](../../decisions.md#d-14单一数据通道) D-16、D-19。

## 范围边界

### In Scope

- 空间设置页（仅管理员）及其地址与侧栏「空间设置」项：ADMIN-US-237 的空间路由里没有设置页，由本故事登记。页面按分区组织，本故事交付「主干保护」分区；空间改名与归档、用量与配额、保留已有批准由各自的故事加分区
- 三档主干保护：直接推送、需要审核、多级审批，单选，各有一句说明；当前档由阶段配置推导
- 多级审批的阶段配置迁入设置页：阶段名、所需人数、指定审核人、先后
- 保存前的确认：写明原档与新档、受影响的进行中变更请求数量、它们的合并预览与已有批准会过期
- 保存后：产生新的策略修订；审计记下原档与新档；通知空间成员；各端不刷新即显示新档
- 配置的校验与提示：非法配置逐项指出；合格审核者不足时警告并给出出路
- 并发与多标签页：没保存的改动不被别人的保存冲掉，过期的保存被拒
- 离线只读
- 「成员与角色」页里的审批策略分区下线

### Out of Scope

- 直接推送的动作本身、单次上限与「已上传、尚未进入主干」（[ADMIN-US-261](ADMIN-US-261-direct-push-to-main.md)）
- 「保留已有批准」开关（[ADMIN-US-264](ADMIN-US-264-keep-approvals-on-clean-advance.md)）
- 保护级别变化或主干前进之后合并预览的自动重算与「预览待刷新」（[ADMIN-US-262](ADMIN-US-262-one-step-submit-request-merge.md)）；本故事交付时重新生成沿用现有入口
- 批准自动归入阶段、合并条件清单、变更请求上「没有可以批准的成员」的出路（[ADMIN-US-263](ADMIN-US-263-single-screen-review-merge-checklist.md)）；本故事只在设置页提示合格审核者不足
- 创建空间时按人数预选默认档、空间改名与归档（[ADMIN-US-244](ADMIN-US-244-self-serve-team-space-lifecycle.md)）；受邀人的默认角色随主干保护给出（[ADMIN-US-245](ADMIN-US-245-role-based-invite-landing-card.md)）
- 用量与配额（[ADMIN-US-248](ADMIN-US-248-space-scale-quota-retention.md)）；个人空间固定为直接推送（[ADMIN-US-266](ADMIN-US-266-personal-space.md)）
- 审计条目的可读呈现（[ADMIN-US-259](ADMIN-US-259-space-audit-log.md)）；通知进入顶栏铃铛（[ADMIN-US-265](ADMIN-US-265-review-inbox-notifications-presence-in-shell.md)）
- 按权限隐藏侧栏项、无权时的说明页与路由的门（[ADMIN-US-242](ADMIN-US-242-role-based-visibility.md)）；本故事只登记路由与菜单项，并声明它需要成员管理权
- 阶段拖动排序、按实体或业务规则触发不同的阶段：不在本轮

## 验收标准

| #   | 前置条件                                                                                       | 操作                                                                                                                                                        | 预期结果                                                                                                                                                                                                                                                                                                                                         | 状态 |
| --- | ---------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---- |
| 1   | 管理员进入一个默认配置的空间（一个审核阶段、1 人、不指定审核人），在线                         | 打开「空间设置」；再打开「成员与角色」                                                                                                                      | 设置页第一个分区是主干保护：直接推送、需要审核、多级审批三档单选，每档一句说明，写明修改怎样进入主干、由谁合并；当前选中「需要审核」，并显示策略修订号；选「多级审批」后展开阶段配置，可以增删阶段，为每个阶段填阶段名、所需人数、指定审核人与是否等待前面的阶段；没有改动时「保存」不可用。「成员与角色」页里不再有审批策略                     | ⬜   |
| 2   | 需要审核的空间，有 2 条进行中的变更请求；编辑者乙在线                                          | 管理员改选「直接推送」并保存                                                                                                                                | 保存前的确认写明由需要审核改为直接推送，2 条进行中的变更请求的合并预览与已有批准会过期；确认后策略修订号加一；审计新增一条，含操作者、原档与新档；乙不刷新即收到一条主干保护变更的通知，写明调整人、原档与新档；管理员自己不收到通知；乙与管理员的页面都显示新档                                                                                 | ⬜   |
| 3   | 接上一条：两条变更请求里，一条此前已获批准，另一条有未解除的退回修改                           | 查看两条变更请求；针对旧合并预览直接调用批准与合并；作者重新生成合并预览后，合并者再合并                                                                    | 界面上批准与合并不可用并写明合并预览已过期；直接调用被服务端拒绝；没有任何变更请求被自动合并。重新生成合并预览后，第一条不需要批准即可由合并者合并，第二条仍被未解除的退回修改拦下；讨论与必须处理的讨论都还在。反方向由直接推送改为需要审核时，重新生成合并预览后必须取得 1 人批准才能合并                                                      | ⬜   |
| 4   | 升级前已有三种配置的空间：零个审批阶段；默认的一个阶段；两个有先后的阶段，其中一个指定了审核人 | 升级后管理员打开设置页，不做修改；三个空间各走一遍送审到合并                                                                                                | 依次显示为直接推送、需要审核、多级审批；多级审批的阶段名、人数、指定审核人与先后和升级前逐项相同；打开页面不产生新的策略修订；三个空间里批准与合并的结果与升级前相同                                                                                                                                                                             | ⬜   |
| 5   | 多级审批的配置表单；分四种情形                                                                 | 所需人数填 0 或 101；给阶段指定一名没有审核权的成员；某阶段的所需人数大于空间里合格审核者的人数；打开设置页时某阶段已有的指定审核人已被改成没有审核权的角色 | 前两种：界面在该项旁写明原因，保存不可用；没有审核权的成员留在名单里但不可勾选，并标注原因。第三种：显示警告，写明合格审核者几人、需要几人，给出去「成员与角色」邀请或调整角色、改用直接推送两条出路，仍可以保存。第四种：该阶段标出这名成员，保存前必须移除他或恢复他的审核权。去掉界面限制直接调用时，第一、二、四种被服务端拒绝，策略修订不变 | ⬜   |
| 6   | 两名管理员都打开了设置页（或同一名管理员开了两个标签页）；甲已经改了阶段配置但没有保存         | 乙先保存另一份配置；甲再点保存；甲在有未保存输入时切换空间                                                                                                  | 乙保存后，甲的页面不刷新即提示主干保护已被修改，甲没保存的输入仍在；甲的保存被拒，乙的配置不被覆盖；甲选择载入最新后看到乙的配置，可以在其上重新修改并保存。有未保存输入时切换空间被拦下并定位到设置表单                                                                                                                                         | ⬜   |
| 7   | 编辑者，以及持有合并权但不是管理员的合并者，各有一个有效会话                                   | 查看侧栏并直接打开设置地址；绕过界面直接调用修改主干保护的命令                                                                                              | 侧栏没有「空间设置」；直达地址显示无权访问页并写明需要管理员；命令被服务端以无权限拒绝，策略修订、审计与进行中变更请求的状态都没有变化                                                                                                                                                                                                           | ⬜   |
| 8   | 分两个场景：管理员在线打开过设置页之后断网；从未在线读到过主干保护就离线进入空间               | 打开「空间设置」；第一场景随后恢复联网                                                                                                                      | 第一场景：只读显示上次读到的档位与各阶段的阶段名、所需人数、指定审核人人数与先后，并标注读取时间；三档选项与保存都保留、可聚焦并读出离线的原因；不排队任何修改，恢复联网后不自动保存，页面显示云端当前的配置。第二场景：页面写明联网后才能查看与修改                                                                                             | ⬜   |
| 9   | 三端（Angular / React / Vue）；ADMIN-US-225 预置的角色账号与两种主干保护的空间                 | 运行同一份空间设置用例                                                                                                                                      | 结果、文案与 testid 一致，任一端缺入口即失败                                                                                                                                                                                                                                                                                                     | ⬜   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据：尚未实现。交付时按 AC 编号补测试文件与复验命令，三端各有同层证据。

## 技术笔记

未带前缀的路径相对协作包源码 `rxdb-admin-template/packages/collaboration/src/`；以 `apps/`、`packages/`、`supabase/` 开头的相对产品根 `rxdb-admin-template/`。

**档位由阶段配置推导，不加列，不做数据迁移**

- 新增 `protection.ts`（服务端也要引用，不放 `client/`）。`protectionOf(stages)` 返回三档之一：零个阶段是直接推送；恰好一个阶段、人数为 1、不指定审核人是需要审核；其余都是多级审批（C10）。只有一个阶段但要 2 人批准、或指定了审核人，也归多级审批。
- 反向的 `stagesFor(level)`：直接推送给空数组；需要审核给 `{ id: 'review', name: '审核', minimum: 1, reviewers: [], after: [] }`，与 `server/engine.ts` 的 `bootstrap()` 写下的默认策略逐字相同，`bootstrap()` 改为引用它；多级审批没有规范形态，用表单里的阶段。
- 阶段标识 `review` 要保留：零个阶段时 `server/governance.ts` 的 `assertStage()` 只接受阶段标识为 `review` 的批准，`client/pr-view.ts` 也以它为缺省值。
- ADMIN-US-244 的创建向导与 ADMIN-US-245 的默认角色复用这两个函数，不各写一份判定。

**服务端：不新增命令，沿用 `policy`，改两处**

- 结果带上变更前的修订号与阶段配置。`execute()` 把命令与结果一并写进审计详情，审计从此同时有新旧两份阶段配置，原档与新档由 `protectionOf()` 推导；旧配置不需要另开读取投影。
- 命令成功后，给空间里除操作者之外、有效且持有 read 的成员各写一条通知，类别是主干保护变更，载荷是原档、新档与新修订号，不含业务内容。通知行的通用化（`pr_id` 可空，新增类别与载荷两列，投影带出新列）由同阶段的 ADMIN-US-233 的迁移引入，本故事只新增一个类别；本故事先于 233 交付时由本故事带上该迁移，233 复用。
- 广播不用改：`server/signal.ts` 的 `broadcastOf()` 已按策略变化发 `policy` 类别，按通知行发 `notices` 与收件人。
- 服务端对内容相同的 `policy` 命令同样产生新修订并使全部合并预览过期。本故事不改这一点（改了会动 ADMIN-US-216 AC#4 的修订语义），只在界面拦下：表单与当前修订逐项相同时保存停用。

**进行中的变更请求怎样按新规则重算（阶段 3 的实际机制）**

- 修订变化后旧合并预览在服务端立即失效：`currentCandidate()` 比对预览记下的策略修订。批准只对它绑定的那份预览有效（`approval.ts` 的 `validApproval()`），所以旧批准不会计入新预览。退回修改与必须处理的讨论不绑定预览，继续阻塞（C04、C05）。
- 重新生成沿用现有的生成合并预览入口：作者且有编辑权，或有合并权的成员（`server/access.ts` 的 `managePr()`）。ADMIN-US-262 交付后改为惰性重算与「预览待刷新」，AC#3 届时只换入口定位，断言不变。
- 改为直接推送不触发任何合并；改为需要审核或多级审批后，此前零批准即可合并的变更请求要按新阶段取得批准（C10）。「保留已有批准」开关不适用于策略修订的变化。
- 确认框里的数量用读取来源已有的计数接口（`read-source.ts` 的 `count()`）对只读投影 `admin_prs` 按状态计数，不用团队页窗口内的列表：`WorkspaceSummary.prs` 只含最近一窗。

**设置页**

- 新增 `client/settings-view.ts`，一份原生 DOM。`policyView()`、`stageEditor()` 与 `policyDrafts` 从 `client/admin-view.ts` 移入并改造。
- 分区用一张登记表：分区键、标题、所需的功能键、渲染函数。本故事登记「主干保护」；ADMIN-US-244、ADMIN-US-248、ADMIN-US-264 各自登记。没有登记的分区不渲染空壳。
- 路由：在 ADMIN-US-237 的路由清单（`client/space-directory.ts`）里登记设置页一项，段名 `settings`，归侧栏「空间」分组；三端的路由表与菜单按清单生成，对称性扫描随之覆盖。页面内容挂到 ADMIN-US-237 的分区页宿主。
- 权限：清单项的功能键取 ADMIN-US-242 功能权限表的「空间设置」（manage）；侧栏项的隐藏与路由的门由 242 提供，页面内不另写权限判断。

**阶段表单**

- 「等待前面所有阶段」开关沿用现状：勾选即把前置设为排在它前面的全部阶段。经命令写入的部分前置（只等其中几个阶段）原样显示为阶段名清单，用户没有动这一项时保存不改写它。
- 指定审核人只列有效成员。没有 review 的成员不可勾选并标注（今天可以勾选，保存时才被拒）。名单里已有、现在没有 review 的成员单独标出并要求处理：这种状态来自 ADMIN-US-241 的降级，241 在改角色的确认框里已提示。
- 合格审核者人数 = 有效、持有 review、在名单内的成员数；名单为空则不限名单。少于所需人数时警告但允许保存：初始化的默认策略在只有管理员一人的空间里就是这种状态。
- 上限取服务端的：至多 20 个阶段，每阶段 1～100 人。

**草稿与并发**

- `policyDrafts` 今天按修订号换草稿，等于静默丢弃输入。改为草稿记下它所基于的修订号：收到 `policy` 类别的通知且修订号变化时保留草稿，显示提示条与「载入最新」；保存时带草稿所基于的修订号，由服务端以 `stale` 拒绝。
- 未保存的草稿接入现有的未保存输入机制（`client/unsaved-input.ts`），供 ADMIN-US-237 的切换空间拦截与浏览器的离开提示使用。

**离线**

- 主干保护来自在线读取的工作区行（只读投影 `public.admin_workspaces` 的 `policy_version` 与 `policy_stages`），今天没有本机缓存。每次读到工作区行时把修订号、阶段配置与读取时间存进 ADMIN-US-237 的空间目录缓存（`client/space-directory.ts`，按用户存在 `localStorage`）；设置页离线时读它。ADMIN-US-261 的上下文条离线时读同一份缓存。
- 成员名单不缓存：离线时指定审核人只显示人数，不显示邮箱。

**文案**

- 说明的建议稿。直接推送：「不需要审核。有合并权的成员可以直接把修改合并进主干」，ADMIN-US-261 交付时改为「有合并权的成员推送即进入主干；其他成员推送到自己的分支后请求合并」。需要审核：「修改先推送到分支并送审，至少一名不是作者的审核者批准后，由有合并权的成员合并」。多级审批：「按阶段审核：可以设置阶段名、所需人数、指定审核人与先后，全部阶段满足后才能合并」。三档都写明仍要通过检查、解决冲突并处理退回修改。
- 界面称「修订」，不称「版本」：术语表里版本只指数据版本。

**三端对称**

- 设置页、确认框与提示条都是协作包的一份原生 DOM；三端沿用 ADMIN-US-237 的分区页宿主，只在路由表里按清单多出一项。
- testid（档位单选组及三档、阶段卡片、保存、确认框、配置已变化的提示条）登记进 ADMIN-US-227 的契约文档；文案进 `messages.ts`，中文与英文各一份。

**其他**

- 不依赖平台新能力，没有需要在 ADMIN-US-226 验证的假设。
- `client/admin-view.spec.ts` 的「审批策略：阶段的审核人从成员里勾选…」迁到设置页的用例。`packages/collaboration/e2e/collaboration.spec.ts` 的「两阶段审批、在线成员和越权合并拒绝」里配置阶段的步骤改走设置页，断言不变。

## 实现文件

- `rxdb-admin-template/packages/collaboration/src/protection.ts`（新增）—— `protectionOf()` 与 `stagesFor()`，客户端与服务端共用
- `rxdb-admin-template/packages/collaboration/src/protection.spec.ts`（新增）—— 三档的判定边界：零阶段、默认单阶段、单阶段多人、单阶段指定审核人、多阶段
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
- `rxdb-admin-template/packages/collaboration/src/server/engine.spec.ts` —— 红测试：审计带新旧配置、通知的收件人不含操作者与无查看权的成员、修订变化后旧预览的批准与合并被拒
- `rxdb-admin-template/packages/collaboration/src/model.ts` —— 通知的类别增加主干保护变更及其载荷（类别字段由 ADMIN-US-233 引入）
- `rxdb-admin-template/packages/collaboration/src/messages.ts` —— 设置页、三档说明、确认框、警告与通知的中英文词条
- `rxdb-admin-template/packages/collaboration/src/index.ts` —— 导出 `protectionOf()`、`stagesFor()` 与设置页的挂载函数
- `rxdb-admin-template/apps/react/src/app/router.tsx`、`rxdb-admin-template/apps/angular/src/app/app.routes.ts`、`rxdb-admin-template/apps/vue/src/app/router.ts` —— 空间子树按路由清单增加设置页一项
- `rxdb-admin-template/apps/react/src/app/i18n/domain-messages.ts`、`rxdb-admin-template/apps/angular/src/app/i18n/domain-messages.ts`、`rxdb-admin-template/apps/vue/src/app/i18n/domain-messages.ts` —— 侧栏「空间设置」的菜单词条
- `rxdb-admin-template/supabase/migrations/` —— 仅当本故事先于 ADMIN-US-233 交付时新增通知表的迁移（新增），并登记到 `rxdb-admin-template/deploy/migrations.json`
- `rxdb-admin-template/packages/collaboration/e2e/collaboration.spec.ts` —— 配置审批阶段的步骤改走设置页
- `rxdb-admin-template/packages/collaboration/e2e/shell/`（由 ADMIN-US-225 新增的目录）—— 空间设置的三端用例（新增）：三档切换、进行中变更请求的重算、并发、离线与绕过界面的负例
- `rxdb-admin-template/packages/collaboration/README.md` —— testid 契约补设置页

## References

- [同步、空间与分支体验重做：方案与实施计划](../../plans/sync-workbench-redesign-tasks.md)
- [协作共享契约](../../collaboration-contract.md)：C10（三档定义、修改保护级别）、C04（预览绑定策略修订）、C05（聚合规则与改称）、C06（并发时的原子裁决顺序）
- [决策 D-14～D-24](../../decisions.md#d-14单一数据通道)：D-16、D-19
- [ADMIN-EPIC-007](../../epics/ADMIN-EPIC-007.md)
- 前置：[ADMIN-US-241 角色预设与成员管理](ADMIN-US-241-role-presets-member-management.md)
- 前置：[ADMIN-US-216 多级审批与可配置合并规则](ADMIN-US-216-multi-level-approval.md)
- 前置：[ADMIN-US-237 空间切换器、空间路由与上下文恢复](ADMIN-US-237-space-switcher-routes-restore.md)
- 同阶段：[ADMIN-US-242 按角色显隐：菜单、路由、顶栏与页面入口同一口径](ADMIN-US-242-role-based-visibility.md)（按权限隐藏侧栏项与路由的门）、[ADMIN-US-233 权限变化的即时反馈](ADMIN-US-233-permission-change-feedback.md)（通知行的通用化）、[ADMIN-US-244 自助创建团队空间与空间生命周期](ADMIN-US-244-self-serve-team-space-lifecycle.md)、[ADMIN-US-245 邀请：按角色、落地卡片一键加入](ADMIN-US-245-role-based-invite-landing-card.md)
- 后续：[ADMIN-US-261 直接推送到主干](ADMIN-US-261-direct-push-to-main.md)、[ADMIN-US-262 一步送审与请求合并](ADMIN-US-262-one-step-submit-request-merge.md)、[ADMIN-US-263 审核一屏完成：合并条件清单、批准并合并与自动合并](ADMIN-US-263-single-screen-review-merge-checklist.md)、[ADMIN-US-264 主干无冲突前进时保留已有批准（空间开关）](ADMIN-US-264-keep-approvals-on-clean-advance.md)、[ADMIN-US-248 空间规模、配额与保留](ADMIN-US-248-space-scale-quota-retention.md)、[ADMIN-US-259 空间审计日志](ADMIN-US-259-space-audit-log.md)、[ADMIN-US-265 变更请求收件箱、通知与在线成员进入外壳](ADMIN-US-265-review-inbox-notifications-presence-in-shell.md)、[ADMIN-US-266 个人空间：每个账号自带、推送即上云](ADMIN-US-266-personal-space.md)
- 内核与 testid 契约：[ADMIN-US-227 同步工作台内核、三端同名绑定与顶栏同步组](ADMIN-US-227-sync-workbench-kernel-bindings-header.md)
- 旧故事：[ADMIN-US-209 数据 PR 审核、批准与要求修改](ADMIN-US-209-review-approval.md)、[ADMIN-US-212 有权限合并与原子提交](ADMIN-US-212-authorized-atomic-merge.md)（AC#4 的免审批合并）
