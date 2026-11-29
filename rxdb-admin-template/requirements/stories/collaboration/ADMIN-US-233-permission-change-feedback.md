---
id: ADMIN-US-233
title: 权限变化的即时反馈
status: Backlog
priority: Medium
epic: ADMIN-EPIC-006
created: 2026-11-29
updated: 2026-11-29
tags: [admin, permission, role, realtime, needs-attention, collaboration]
dependsOn: [ADMIN-US-232, ADMIN-US-241]
capabilities: [rxdb:US-029, rxdb:US-039]
---

# 用户故事：权限变化的即时反馈

## 作为/我想要/以便

**作为** 角色被管理员调整、或被移出空间的成员
**我想要** 不刷新页面就知道我的角色变成了什么、哪些入口因此不能用、还没推送的修改怎么办
**以便** 不会对着突然消失的按钮或突然跳走的页面不知所措，也不会以为修改丢了

## 背景

- 交付阶段：阶段 3，顺序与出口见[计划](../../plans/sync-workbench-redesign-tasks.md#分阶段交付)；归属 [ADMIN-EPIC-006](../../epics/ADMIN-EPIC-006.md)。与 [ADMIN-US-241](ADMIN-US-241-role-presets-member-management.md)（管理员一侧改角色）、[ADMIN-US-242](ADMIN-US-242-role-based-visibility.md)（功能权限表）同阶段：241 管「怎么改」，242 管「每个角色看到什么」，本故事管「被改的人当下看到什么」。
- 现状（降权）：管理员保存成员权限即 `member` 命令（协作包 `rxdb-admin-template/packages/collaboration/src/` 下的 `server/membership.ts`，本节其余路径同此前缀），同一事务经私有频道广播 `changed`（类别含 `members`）。被改成员的页面在 `client/controller.ts` 的 `applySignals()` 里重读团队页与授权快照（`refreshGrants()` → 平台 `rxdb.grants.refresh()`），三端 EntityList 随 `rxdb.grants.snapshot$` 收起写入口；紧接着 `assertDraftAccess()` 抛 `forbidden`，`failure()` 调 `lockTeam()`：关团队库、离开频道、回到团队列表，只留一行会被下一条提示覆盖的「任务编辑权限已撤销」。已保存未推送的修改留在被锁的库里，没有清单，没有导出。
- 现状（移出）：成员失去查看权或被停用时，服务端另发 `revoked`（`server/signal.ts` 的 `broadcastOf()`）。`onRevoked()` 同样走 `lockTeam()`，提示「你已不是这个团队的成员，团队草稿已锁定」，账号保持登录（D-10 第 3 条）。`lockTeam()` 经 `TeamTasks.logout()` 调 `TaskLedger.lock(userId)`，把该账号在所有团队的本机记录都标为锁定，比「只锁该空间」宽。
- 现状（通知与补齐）：角色变化不产生站内通知。`server/discussion.ts` 的 `notify()` 只给变更请求的订阅者与被提及者写通知，通知表的 `pr_id` 非空（迁移 `202611170002_workspace_tables.sql`）。广播不保证送达，漏收靠修订号跳号与重连后的 `catchUp()` 整页重读；授权快照每个标签页各一份、互不推送（平台 `packages/rxdb/src/grants/grants.ts`）。
- 为什么要变：D-16 之后所有成员（含只读成员）常驻一条工作分支，降权不该把人踢出空间。计划的待办入口分工与契约 C07 规定：权限变化影响本机未推送内容时只进「需要处理」，否则只进通知；C08 规定撤权只锁该空间。规则见[决策 D-14～D-24](../../decisions.md#d-14单一数据通道)中的 D-15、D-16、D-18 与[共享契约的下一版规则](../../collaboration-contract.md#下一版规则)。
- 与旧验收的关系：ADMIN-US-224 AC#2 的后半句「随后任务按现有规则锁定」与 ADMIN-US-203 AC#6 的「客户端收到拒绝后锁定相应上下文」，在本故事交付后只对失去查看权（被移出、被停用）成立；降权但仍有查看权时改为本故事 AC#1。ADMIN-US-201 AC#7「撤权只锁该团队、账号保持登录」继续成立，由 AC#4 重申。旧故事保持 Done 留档，本故事交付时在这两条旧 AC 旁注明。本故事交付前（阶段 1～2）降权仍按现有规则锁定该空间。

## 范围边界

### In Scope

- 降权但仍有查看权：留在空间与当前分支；写入口与推送不刷新即停用，并用文字写明原因
- 失去编辑权且此设备有未推送修改：「需要处理」出现一条，写明新角色与保留的项数，可导出修改清单、可放弃修改；这次变更不进通知
- 其余角色变化（升权、没有未推送修改、新角色仍可推送）：一条站内通知，菜单、路由、顶栏与页面入口按新角色重算
- 恢复编辑权后条目自动消除，修改仍在、可推送
- 被移出空间：只锁该空间；去向、常驻说明、本机副本的锁定保留；重新加入后解锁
- 离线、漏收广播、多标签页下结果相同
- 服务端：`member` 命令为被调整且仍有查看权的成员写一条角色变更通知

### Out of Scope

- 申诉或申请权限的流程：不在本轮
- 管理员改角色的界面与约束（[ADMIN-US-241](ADMIN-US-241-role-presets-member-management.md)）
- 功能权限表与各角色的菜单、路由、入口口径（[ADMIN-US-242](ADMIN-US-242-role-based-visibility.md)）；本故事只验收它们在角色变化时不刷新即重算
- 修改清单的文件格式与导出实现、已锁定副本的移除（[ADMIN-US-234](ADMIN-US-234-device-only-content-protection.md)）；本故事只在条目上挂导出入口
- 「放弃修改」本身（[ADMIN-US-231](ADMIN-US-231-sync-center.md)）；本故事只在条目上挂入口
- 通知进入顶栏铃铛与其余通知类型（[ADMIN-US-265](ADMIN-US-265-review-inbox-notifications-presence-in-shell.md)）
- 主干保护级别变化带来的入口变化（[ADMIN-US-243](ADMIN-US-243-space-settings-protection-stages.md)）
- 给已被移出的成员发站内通知或邮件：失去查看权后读不到该空间的任何内容，不在本轮
- 远程抹除已缓存在设备上的数据：契约 C01 不承诺，不在本轮
- 已锁定副本里的修改清单导出：锁定期间不展示内容（C01），不在本轮

### 前置的平台能力

- 已有并直接使用：授权快照 `rxdb.grants.snapshot` / `snapshot$` / `refresh()`，随库落盘、离线沿用（[US-029](../../../../requirements/stories/core/US-029-rbac-owner-role-permission.md)、[US-039](../../../../requirements/stories/core/US-039-instance-access-scope.md)）；没有 `edit` 时本地写入以 `PermissionDeniedError` 拒绝；三端 EntityList 随 `snapshot$` 显隐。
- 平台没有的：撤权广播与成员管理（平台 US-239 仍是 Backlog），继续用产品私有频道的 `changed` / `revoked`。本故事不依赖平台新能力。

## 验收标准

| #   | 前置条件                                                                                                                 | 操作                                                                                                 | 预期结果                                                                                                                                                                                                                                                                                                | 状态 |
| --- | ------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| 1   | 我是编辑者，在线；在空间甲的分支上有 3 项未推送修改，一张表单里还有未保存输入                                            | 管理员把我改为只读成员；我不刷新，查看实体页、顶栏与同步中心                                         | 我仍在空间甲的同一条分支上，3 项修改照常显示。新增、编辑、删除入口消失；推送保留但停用，上下文条与读屏原因都写明我现在是只读成员。需要处理出现一条，写明新角色与 3 项未推送修改仍保留在此设备，动作为导出修改清单与放弃修改；通知列表与未读数不含这次变更。表单不被关闭，输入可复制，保存被拒并说明原因 | ⬜   |
| 2   | 分两个场景，我都是合并者、在线：我没有未推送修改；我有 2 项未推送修改                                                    | 前一场景管理员把我改为审核者，再改回合并者；后一场景管理员把我改为编辑者；我每次都不刷新观察         | 每次调整后侧栏菜单、路由、顶栏与页面入口都按新角色重算，口径与 ADMIN-US-242 的功能权限表一致；每次只收到一条通知，写明调整人、原角色与新角色；需要处理不出现条目。后一场景里 2 项修改不受影响、仍可推送                                                                                                 | ⬜   |
| 3   | 存在 AC#1 的需要处理条目                                                                                                 | 分两个场景：管理员把我改回编辑者；我在条目上点「放弃修改」并确认                                     | 改回编辑者：不刷新，写入口与推送恢复，条目自动消失，3 项修改仍在且可推送，另收到一条通知。放弃修改：确认框列出将丢失的 3 项，确认后条目消失、↑N 归零，角色仍是只读成员                                                                                                                                  | ⬜   |
| 4   | 我在空间甲的页面上，还加入了空间乙；空间甲里有 2 项未推送修改                                                            | 管理员把我移出空间甲；我不刷新观察，再打开空间切换器与「此设备上的数据」                             | 页面离开空间甲，到空间乙（没有其他空间时到空间列表）；常驻说明写明空间名、我已被移出、此设备保留并锁定了 2 项未推送修改，当时未保存的输入被丢弃时一并写明。账号保持登录；空间乙的数据、分支与离线可用状态不变。空间甲从切换器消失，在「此设备上的数据」里标为已锁定并显示 2 项                          | ⬜   |
| 5   | AC#4 之后，空间甲的本机副本处于锁定                                                                                      | 管理员重新邀请我，我加入后进入空间甲                                                                 | 联网核对成员关系后副本解锁，2 项未推送修改仍在原分支上；新角色有编辑权时可以推送，没有时按 AC#1 进入需要处理                                                                                                                                                                                            | ⬜   |
| 6   | 分两个场景：我离线；实时连接已中断而页面仍在线。期间管理员把我改为只读成员，我又保存了 2 项修改（连同之前共 5 项未推送） | 前一场景联网或回到前台；后一场景直接点推送并确认                                                     | 前一场景：不需任何点击，结果与 AC#1 相同，条目写明 5 项。后一场景：推送被服务端拒绝，页面不跳走、空间不被锁定，随即出现同样的结果。两种情形都不自动推送、不丢弃任何一项。期间被移出的，结果与 AC#4 相同                                                                                                 | ⬜   |
| 7   | 同一账号开着三个标签页：两个在空间甲，一个在空间乙；空间甲有未推送修改                                                   | 管理员把我在空间甲改为只读成员                                                                       | 空间甲的两个标签页都不刷新即停用写入口与推送；需要处理只有一条，两个标签页显示的是同一条，在其中一个放弃修改后另一个随之消失；空间乙的标签页没有任何变化                                                                                                                                                | ⬜   |
| 8   | 我已被改为只读成员；另一场景里我已被移出空间                                                                             | 绕过界面，用我的有效会话直接发推送、合并与改角色命令；被移出后再直接读该空间的读取投影与版本下发函数 | 三条命令逐一被服务端拒绝，分支、主干与成员数据无变化；被移出后读取投影返回空，下发函数不返回任何版本，也读不到该空间的通知                                                                                                                                                                              | ⬜   |
| 9   | 三端（Angular / React / Vue）；ADMIN-US-225 预置的角色账号                                                               | 运行同一份降权、恢复、移出与重新加入用例                                                             | 结果、文案与 testid 一致                                                                                                                                                                                                                                                                                | ⬜   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据：尚未实现。交付时按 AC 编号补测试文件与复验命令，三端各有同层证据。

## 技术笔记

未带前缀的路径相对协作包源码 `rxdb-admin-template/packages/collaboration/src/`；以 `packages/`、`apps/`、`rxdb-admin-template/` 开头的是仓库根路径。

- **条目是派生状态，不是事件**。「是否影响本机未推送内容」只有设备自己知道，所以判定在设备上做：这个空间的授权快照里没有 `edit`，且本机记录里这个空间有未推送修改（含上次未完成上传的版本，口径同 ADMIN-US-229 的 ↑N）时，条目存在；两个条件任一不成立，条目消失。每个空间至多一条，多个标签页各自算出的是同一条，不需要去重；项数每次读本机记录。没有编辑权的成员本地写入被平台拒绝，产生不了新的未推送修改，所以这个状态只会在失去编辑权之后出现。呈现与跨标签页刷新走 ADMIN-US-232 的条目框架。
- **随快照变化重算**。`client/team-database.ts` 今天只暴露同步判定 `permits()` 与 `refreshGrants()`；需要再交出快照变化的订阅（平台 `rxdb.grants.snapshot$`，只在内容变化时发出），内核收到后重算入口与条目。快照落在团队库里、离线沿用：离线期间发生的降权，在联网后第一次 `refresh()` 换进新快照时得出，和在线走同一段代码（AC#6）。
- **每个标签页各自重读**。`RxDBGrants` 的快照是实例级的，一个标签页刷新不会推到别的标签页。每个标签页靠自己频道上的 `changed`（类别含 `members`）重读；漏收时靠修订号跳号与重连后的 `catchUp()`；内核另在页面回到前台时重读一次。条目是派生的，各标签页重读后自然一致，不靠标签页之间互相通知。
- **`client/controller.ts` 要改的三处**：
  1. `applySignals()` 与 `refresh()` 末尾的 `assertDraftAccess()`：今天没有 `edit` 就抛 `forbidden` 并锁团队。改为不抛：留在空间，按新快照重算入口与条目。
  2. `failure()`：今天任何命令返回 `forbidden` 或 `locked` 都调 `lockTeam()`。改为先重读授权快照：仍有 `read` 就留在空间并按新角色重算，只有读不到成员关系（收到 `revoked`，或 `admin_workspaces` 里已没有这个空间）才锁空间。推送途中被降权属于前一种，结果是 AC#1 的条目，不是「结果不确定」。
  3. `onRevoked()` 与 `lockTeam()`：只锁这个空间。`TeamTasks.logout()` 今天调 `TaskLedger.lock(userId)` 锁该账号的全部记录，要补按空间（团队 + 应用）锁定的入口；其他空间的本机记录、已打开的库与离线解锁状态不动。
- **写入口的说明由产品给**。三端 EntityList 已随 `snapshot$` 收起入口，但平台的 `deriveWriteBlockedReason()`（`packages/rxdb-model/src/entity-capabilities.ts`）只报「只读实例」与「还没取到授权」两种原因，没有「权限不足」。「你现在是只读成员」由空间实体页的上下文条（ADMIN-US-249）与顶栏停用原因表（ADMIN-US-227）给出，不改平台组件。
- **已打开的表单**：需在 ADMIN-US-226 验证三端 EntityList 在授权快照变化时对已打开的编辑表单的处理——保留并在保存时由本地 `PermissionDeniedError` 拒绝，还是直接关闭。若会关闭并丢弃输入，AC#1 的最后一句依赖平台缺口「EntityList 外部只读入参、撤销开关与行装饰位」，在平台交付前标 ⚠️，不自写替代表单。
- **服务端：不新增命令，新增一种通知**。`server/membership.ts` 的 `member` 命令在权限集合或启用状态确有变化、且该成员变更后仍有 `read` 时，给他写一条通知：类别为角色变更，带操作者与变更前后的权限集合，不含业务内容。失去 `read` 的成员不写（读取投影 `admin_notifications` 以 `can_read` 为条件，写了也读不到）。新迁移：`admin_private.notifications.pr_id` 放开非空，增加 `kind`（缺省为现有的变更请求类）与 `details`，`public.admin_notifications` 带出新列；迁移幂等，并登记到 `rxdb-admin-template/deploy/migrations.json`。专用角色对通知表已有表级 SELECT / INSERT / UPDATE（`202611180001_service_role.sql`），不用补授权。`server/state-changes.ts` 与 `server/signal.ts` 按通知行推导 `notices` 类别与 `noticeUserIds`，广播不用改。操作者调整自己的权限时不写。「角色变更」这一通知类型在本故事落地；ADMIN-US-265 在阶段 6 把通知放进顶栏铃铛时直接使用，不重复实现。
- **同一事件只进一个入口**。通知是账号级事实，每次角色变更都写。某台设备上条目存在期间，内核把这个空间里「变更后没有编辑权」的未读角色变更通知从本设备的通知列表与未读数里扣除；条目消失时用现有的 `read_notice` 命令把它们标为已读。恢复编辑权的那条通知（变更后有编辑权）不在扣除之列，所以 AC#3 里它照常出现。没有条目的设备照常显示全部通知。扣除机制沿用 ADMIN-US-235 在阶段 2 落进内核的那一个，本故事只增加角色变更这一类。
- **角色名**用 ADMIN-US-241 的角色常量由权限集合映射；不等于任何预设时显示「自定义」并列出六项权限。通知与条目里只出现角色名与项数，不出现记录内容。
- **被移出后的去向**由 ADMIN-US-237 的空间路由与切换器决定：上次访问的另一个空间，否则空间列表。说明条常驻到用户关闭。空间名取切换器的本机缓存（C08），服务端此时已读不到。重新加入后的解锁沿用 C01：联网确认身份与成员关系后才解锁，不借其他标签页的内存。
- **三端对称**：判定、条目、通知扣除都在 ADMIN-US-227 的内核里；条目与说明条是协作包的一份原生 DOM；三端只接内核的「空间被锁定」事件做路由跳转（各端用自己的路由），事件名与载荷进对称性测试。条目与说明条的 testid 登记进 ADMIN-US-227 的契约，文案进 `messages.ts` 的词条目录。
- 用例迁移：`rxdb-admin-template/packages/collaboration/e2e/collaboration.spec.ts` 里「任务打开期间降为只读，不刷新页面即锁定」与「被撤成员回到团队列表」两条，前者按 AC#1 改写，后者按 AC#4 保留并补去向断言。

## 实现文件

- `rxdb-admin-template/packages/collaboration/src/client/controller.ts` —— `assertDraftAccess()`、`failure()`、`onRevoked()`、`lockTeam()` 改为「降权留在空间、移出只锁该空间」
- `rxdb-admin-template/packages/collaboration/src/client/team-database.ts` —— `TeamDatabase` 交出授权快照变化的订阅，供内核重算入口与条目
- `rxdb-admin-template/packages/collaboration/src/client/team-tasks.ts` —— 增加按空间锁定并关库的入口，`logout()` 不再用于撤权
- `rxdb-admin-template/packages/collaboration/src/client/task-ledger.ts` —— `lock()` 增加按空间锁定；本机记录保留空间名供锁定后的说明使用
- `rxdb-admin-template/packages/collaboration/src/client/access-change.ts`（新增）—— 权限变化条目的派生、条目与说明条的原生 DOM、通知扣除
- `rxdb-admin-template/packages/collaboration/src/client/notifications-view.ts` —— 渲染角色变更通知（今天每条通知都按变更请求渲染）
- `rxdb-admin-template/packages/collaboration/src/server/membership.ts` —— `member` 命令写角色变更通知
- `rxdb-admin-template/packages/collaboration/src/server/pg-workspace.ts` —— 通知行的读写带上 `kind`、`details` 与可空的 `pr_id`
- `rxdb-admin-template/packages/collaboration/src/model.ts` —— `Notice` 增加类别与角色变更的载荷
- `rxdb-admin-template/packages/collaboration/src/rows.ts` —— `noticeColumns` 与 `noticeOf()` 带上新列
- `rxdb-admin-template/packages/collaboration/src/reader.ts` —— 通知窗口读取新列
- `rxdb-admin-template/packages/collaboration/src/messages.ts` —— 条目、说明条、通知与拒绝原因的词条
- `rxdb-admin-template/supabase/migrations/` —— 新增一条迁移（新增）：通知表放开 `pr_id` 非空、增加 `kind` 与 `details`，投影带出新列
- `rxdb-admin-template/deploy/migrations.json` —— 登记新迁移的回滚说明
- `rxdb-admin-template/apps/react/src/app/app.tsx` —— 接「空间被锁定」事件，跳到另一个空间或空间列表
- `rxdb-admin-template/apps/angular/src/app/app.ts` —— 同上
- `rxdb-admin-template/apps/vue/src/app/app-layout.vue` —— 同上
- `rxdb-admin-template/packages/collaboration/src/server/engine.spec.ts` —— 角色变更通知的写入条件：有变化才写、失去查看权不写、不通知操作者自己
- `rxdb-admin-template/packages/collaboration/src/client/controller.spec.ts` —— 降权留在空间、命令被拒后的重读、移出只锁该空间、离线后补判
- `rxdb-admin-template/packages/collaboration/src/client/task-ledger.spec.ts` —— 按空间锁定不影响其他空间
- `rxdb-admin-template/packages/collaboration/e2e/collaboration.spec.ts` —— 改写降权用例，补恢复、重新加入、多标签页与绕过界面的负例

## References

- [同步、空间与分支体验重做：方案与实施计划](../../plans/sync-workbench-redesign-tasks.md)
- [协作共享契约](../../collaboration-contract.md)：C01 的会话与离线访问矩阵、C07 的待办入口分工、C08
- [决策 D-14～D-24](../../decisions.md#d-14单一数据通道)：D-15、D-16、D-18；D-10 第 3 条（撤权只锁团队）
- [ADMIN-EPIC-006](../../epics/ADMIN-EPIC-006.md)
- 前置：[ADMIN-US-232 需要处理：分叉、结果不确定与会话过期](ADMIN-US-232-needs-attention-divergence-uncertain-session.md)（条目的存储与呈现）
- 前置：[ADMIN-US-241 角色预设与成员管理](ADMIN-US-241-role-presets-member-management.md)（角色常量）
- 同阶段：[ADMIN-US-242 按角色显隐：菜单、路由、顶栏与页面入口同一口径](ADMIN-US-242-role-based-visibility.md)（功能权限表）
- 前序阶段：[ADMIN-US-234 只在此设备的内容：退出拦截、导出与移除](ADMIN-US-234-device-only-content-protection.md)（导出修改清单、「此设备上的数据」）、[ADMIN-US-231 同步中心](ADMIN-US-231-sync-center.md)（放弃修改）、[ADMIN-US-237 空间切换器、空间路由与上下文恢复](ADMIN-US-237-space-switcher-routes-restore.md)（去向）
- 后续：[ADMIN-US-265 变更请求收件箱、通知与在线成员进入外壳](ADMIN-US-265-review-inbox-notifications-presence-in-shell.md)（铃铛）
- 验证：[ADMIN-US-226 阶段 0 技术验证与平台缺口立项](ADMIN-US-226-tech-validation-platform-gap-stories.md)（已打开表单在授权变化时的行为）
- 旧故事：[ADMIN-US-203 团队操作权限与服务端隔离](ADMIN-US-203-permission-server-isolation.md)（AC#6 的客户端行为在降权情形下由本故事修订）
- 旧故事：[ADMIN-US-224 团队库接入标准 Supabase 适配器：身份核对、成员授权快照与按权限显隐](ADMIN-US-224-team-database-standard-grants.md)（AC#2 的后半句由本故事修订）
- 旧故事：[ADMIN-US-201 Supabase 邮箱验证码登录与会话恢复](ADMIN-US-201-supabase-email-otp-session.md)（AC#7 保留）
- 旧故事：[ADMIN-US-214 评论通知与增强讨论协作](ADMIN-US-214-comment-notifications.md)（通知的读取与已读语义保留）
- 平台能力：[US-029 按作用域的成员写权限：实体声明作用域与所需权限，本地写入口快速拒绝，三端按行显隐入口](../../../../requirements/stories/core/US-029-rbac-owner-role-permission.md)
- 平台能力：[US-039 整库一个作用域：库里每一行都属于同一个团队时，实体不带作用域列也能按授权快照判定写入、三端按权限显隐](../../../../requirements/stories/core/US-039-instance-access-scope.md)
