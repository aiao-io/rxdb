---
id: ADMIN-US-237
title: 空间切换器、空间路由与上下文恢复
status: In Progress
priority: High
epic: ADMIN-EPIC-007
created: 2026-11-29
updated: 2026-12-01
tags: [admin, space, routing, shell, offline, collaboration]
dependsOn: [ADMIN-US-202, ADMIN-US-222, ADMIN-US-226, ADMIN-US-227]
capabilities: [rxdb:US-035, rxdb:US-237]
---

# 用户故事：空间切换器、空间路由与上下文恢复

## 作为/我想要/以便

**作为** 在本机数据和团队空间之间工作的成员
**我想要** 在顶栏切换空间，刷新、新开标签页或点开同事发来的地址，都回到正确的空间与页面，分支停在此设备上我所在的那一条
**以便** 团队数据不再藏在协作页里，换一次地址也不用重新选团队、重新打开分支

## 背景

- 交付阶段：阶段 1，顺序与出口见[计划](../../plans/sync-workbench-redesign-tasks.md#分阶段交付)；归属 [ADMIN-EPIC-007](../../epics/ADMIN-EPIC-007.md)。可与 [ADMIN-US-227](ADMIN-US-227-sync-workbench-kernel-bindings-header.md) 先行，[ADMIN-US-238](ADMIN-US-238-team-space-entity-pages.md)、[ADMIN-US-249](ADMIN-US-249-working-branch-and-branch-chip.md) 在它之上。
- 承接的旧验收：ADMIN-US-202 AC#2、AC#3；ADMIN-US-204 AC#5；ADMIN-US-206 AC#7。旧故事保持 Done 留档，本故事交付时在对应旧 AC 旁注明接替关系。
- 现状：团队数据只有 `/collaboration` 一个地址。三端路由表是静态的（[router.tsx](../../../apps/react/src/app/router.tsx)、[app.routes.ts](../../../apps/angular/src/app/app.routes.ts)、[router.ts](../../../apps/vue/src/app/router.ts)），侧栏由 `buildWorkbenchMenu(entities, translate)` 生成，入参里没有空间。团队切换在协作页页头（`client/chrome.ts` 的 `teamSwitcher()`，标识 `team-switcher`），只列名称；选中的团队只在控制器内存里（`CollaborationController.workspace`），刷新后回到「选择团队」页（`client/team-picker.ts`），要重新选团队、重新打开任务。
- 现状：团队库只在打开自己的任务时才打开（`controller.teamDatabase()`；`openTask()` 要求是所有者且有 `edit`）。只读成员与审核者今天没有本机团队库，看到的主干来自服务端只读面板。空间进入外壳之后，所有持有 `read` 的成员进入空间即开库，此设备首次进入时把主干载入本机（C07 的显式边界把它列为「进」的一种）。
- 现状：离线外壳只接管协作页。`client/offline-shell.ts` 以 `/collaboration` 为范围注册 [collaboration-sw.js](../../../packages/collaboration/public/collaboration-sw.js)，它只应答路径恰为 `/collaboration` 的导航；离线冷启动后要在「离线可继续的任务」里逐个点开，可访问的团队列表不缓存。离线能否解锁按任务记在本机账本里（`client/task-ledger.ts` 的 `locked`、`verifiedAt`），没有任务的成员没有记录。
- 规则依据：契约 C08「本机库与空间上下文」「授权来源」「界面层不是安全边界」与 C01 的会话矩阵（不变），见[下一版规则](../../collaboration-contract.md#下一版规则)；方向见 [D-14～D-24](../../decisions.md#d-14单一数据通道) 中的 D-17（/collaboration 解散）与 D-18（切换器读成员投影并缓存）。

## 范围边界

### In Scope

- 空间路由子树 `/s/:空间标识/…`，三端同一份路由清单。本故事交付时子树里是协作页现有的五个分区，各有地址：工作区、变更请求、历史与审计、通知、成员；每条变更请求另有自己的地址
- 空间列表页 `/s`：我加入的空间、「接受邀请…」；没有任何空间时说明需要先接受邀请
- 顶栏空间切换器：本机数据（未同步）、我加入的团队空间及我的角色、「接受邀请…」（带到空间列表页的接受表单）；离线显示上次缓存并标时间
- 进入空间：持有 `read` 的成员进入即打开该空间的本机库；此设备首次进入时载入主干，之后进入不再自动下载
- 切换空间：地址、侧栏、数据、计数、实时订阅一起切换；原空间的修改留在原库，迟到的回执与通知只归原空间
- 上下文恢复：刷新、新开标签页、打开带空间标识的地址，回到同一空间与页面，并重新判定会话；分支是此设备该空间库里当前的分支，不随地址切换（打开同事发来的地址不会切到同事的分支）
- 有未保存输入时切换空间被拦下并定位到表单
- 外壳页签：其他空间的页签留在页签栏，点击即切换空间；退出账号或换成另一个账号时，空间地址的页签从页签栏关掉
- 旧地址 `/collaboration` 重定向（保留邀请片段）；侧栏与账号菜单里的「团队协作」入口下线；新生成的邀请链接改指空间列表页
- 离线外壳的接管范围从协作页换成空间路由与本机数据路由
- 不可进入的说明页：无权访问或空间不存在（同一张页，不泄露空间名）、离线且此设备没有完成该空间的首次载入、需要重新登录验证

### Out of Scope

- 空间路由下的实体页，以及工作区分区里内嵌编辑区与主干只读表的下线（[ADMIN-US-238](ADMIN-US-238-team-space-entity-pages.md)）
- 首次载入的进度数字、断点续传与载入完成后的离线完整性（[ADMIN-US-239](ADMIN-US-239-first-load-offline-import-local.md)）；本故事只有「载入中」与「重试」
- 分支芯片、分支切换与工作分支的建立（[ADMIN-US-249](ADMIN-US-249-working-branch-and-branch-chip.md)）；本故事只保证回到该空间库里当前的那条分支
- 同一空间多个标签页之间的分支跟随、锁与遮罩（[ADMIN-US-250](ADMIN-US-250-local-consistency-multi-tab-undo-boundary.md)）
- 功能权限表与五个角色的菜单、路由显隐，直达无权页面时的「需要某角色」说明页，应用层自定义页面进入空间的登记口（[ADMIN-US-242](ADMIN-US-242-role-based-visibility.md)）；本故事只保留现有的「成员页只对管理员出现」
- 切换器上的待我审核数、通知铃铛与在线成员进顶栏（[ADMIN-US-265](ADMIN-US-265-review-inbox-notifications-presence-in-shell.md)）
- 切换器里的「创建团队空间…」（[ADMIN-US-244](ADMIN-US-244-self-serve-team-space-lifecycle.md)）、「退出空间」（[ADMIN-US-272](ADMIN-US-272-leave-space-succession.md)）、「已归档」分组与空间改名后的即时刷新（[ADMIN-US-271](ADMIN-US-271-space-rename-archive-restore.md)）；邀请落地卡片与「接受邀请…」打开后的粘贴框（[ADMIN-US-245](ADMIN-US-245-role-based-invite-landing-card.md)）
- 没有任何团队空间时的引导页与切换器里「还没有团队空间」一行（[ADMIN-US-240](ADMIN-US-240-first-use-guidance-empty-states.md)）
- 被移出、降权时的说明条与文案（[ADMIN-US-233](ADMIN-US-233-permission-change-feedback.md)）；本故事提供去向：仍可访问的上一个空间，否则空间列表页
- 分支页、审计页、设置页、概览与搜索、备份页的路由（[ADMIN-US-253](ADMIN-US-253-branch-management.md)、[ADMIN-US-259](ADMIN-US-259-space-audit-log.md)、[ADMIN-US-243](ADMIN-US-243-space-settings-protection-stages.md)、[ADMIN-US-247](ADMIN-US-247-team-space-search-dashboard.md)、[ADMIN-US-268](ADMIN-US-268-backup-restore-cloud-reconcile.md)）
- 工作树子树 `/s/:空间/w/:工作树/…` 及其在多个标签页里的占用说明（[ADMIN-US-260](ADMIN-US-260-worktree-parallel-editing-management.md)）
- 数据模式与本应用不一致的空间的处理（[ADMIN-US-246](ADMIN-US-246-entity-space-declaration-schema-rollout.md)）
- 个人空间与切换器里置顶的「个人空间」一行（[ADMIN-US-266](ADMIN-US-266-personal-space.md)）；本机数据路由在工作台库下线后的去向（[ADMIN-US-267](ADMIN-US-267-migrate-local-data-into-personal-space.md)）；跨空间搜索：不在本轮

### 前置的平台能力

- 三端 `AdminLayout` 的顶栏扩展位 `headerStart` / `headerEnd`（Vue 为 `header-start` / `header-end`）：已有。两个扩展位都排在弹性占位之后，切换器落在顶栏右半、平台部件区之前；放到面包屑一侧要等平台缺口「AdminLayout 在弹性占位之前的扩展位」，计划登记为非阻塞。
- 按身份命名并绑定本机库（[US-035](../../../../requirements/stories/core/US-035-identity-bound-local-database.md)）、会话层的离线身份与跨标签页退出（[US-237](../../../../requirements/stories/adapter/US-237-supabase-session-layer.md)）：已有，[ADMIN-US-222](ADMIN-US-222-identity-bound-local-databases.md)、[ADMIN-US-223](ADMIN-US-223-platform-supabase-session.md) 已接入。
- 路由子树里换绑到空间库、实体类反复克隆：对应计划的平台缺口「三端在路由子树里换绑 RxDB 实例」（最接近的平台故事是根 [US-240](../../../../requirements/stories/framework/US-240-swap-rxdb-instance-on-identity-change.md)），需在 [ADMIN-US-226](ADMIN-US-226-tech-validation-platform-gap-stories.md) 验证（V1）。不通过时本故事与 [ADMIN-US-238](ADMIN-US-238-team-space-entity-pages.md) 暂停开工。推荐出路：进入或切换空间时整页重新载入（与换账号同一做法），产品负责人确认后两条按此改做法、阶段 1 不顺延；不接受则两条标 Blocked、等根 US-240 交付，阶段 1 顺延。按整页重新载入做时本故事的 AC 不变：离开前的未保存输入照常拦下（AC#8）；在途请求的回执随页面卸载不再到达，待确认记录留在会话存储里，切回该空间后按原幂等键确认结果（AC#3）；另一个标签页不随之重新载入（AC#3）。

## 验收标准

| #   | 前置条件                                                                                                                                                                                       | 操作                                                                                                                                                         | 预期结果                                                                                                                                                                                                                                                                                                                                                                                               | 状态 |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---- |
| 1   | 账号加入了两个团队空间，在其中一个是管理员、另一个是只读成员；在线                                                                                                                             | 在本机数据页面与团队空间页面各打开一次顶栏的空间切换器，团队空间页面上那次点底部的「接受邀请…」；断网后再打开一次                                            | 开关显示当前位置：本机数据页面上是「本机数据（未同步）」，团队空间页面上是空间名。展开后列出「本机数据（未同步）」与两个团队空间，每个空间带名称与我的角色，当前所在的一项有文字标记；底部有「接受邀请…」，点它后焦点落在粘贴邀请链接的输入框；只用键盘可以展开、移动、选择与收起。断网后仍列出同样三项，并写明这是上次更新的内容与更新时间                                                            | ⚠️   |
| 2   | 只读成员与管理员各一次；此设备从未进入该空间，空间主干已有数据；另做一次，在载入中途断网                                                                                                       | 在切换器里点该空间，等载入完成；离开后再次进入同一空间。断网的那次：恢复联网后先等待，再点「重试」                                                           | 载入期间显示载入中，不显示任何记录，顶栏没有同步组；完成后地址含该空间的标识，侧栏换成该空间的菜单，逐项与空间路由清单相同，成员页的菜单项只在管理员的侧栏出现；顶栏出现同步组，协作页原有的团队切换与分区页签不再出现。再次进入时不再载入，也不下载主干版本。断网的那次停在载入页，写明原因并给出「重试」；恢复联网本身不触发下载，点「重试」后载入完成                                               | ⚠️   |
| 3   | 同一账号在空间甲有 2 条未推送的修改，并有一条已发出、尚未返回的云端请求；另一个标签页也停在空间甲                                                                                              | 用切换器切到空间乙；其间另一成员在空间甲产生一条给我的通知；停留后切回空间甲                                                                                 | 切到乙：地址、侧栏、数据、↑N、通知与在线成员都是乙的；甲的回执与新通知到达时，乙的数据与计数不变，那条请求的未确认提示写明它属于空间甲。切回甲：2 条未推送的修改都在，那条请求可以按原请求确认结果，不重复生效，新通知可见。另一个标签页始终停在空间甲                                                                                                                                                 | ⚠️   |
| 4   | 在空间甲打开了一条变更请求，当前分支有未推送的修改                                                                                                                                             | 刷新；在新标签页打开同一地址；把地址发给空间甲的另一名成员打开                                                                                               | 刷新与新标签页都回到空间甲的同一条变更请求与同一条分支，未推送的修改都在，不需要重新选择空间、分支或变更请求。另一名成员打开的是同一条变更请求，看不到我未推送的修改                                                                                                                                                                                                                                   | ⚠️   |
| 5   | 此设备完成过空间甲的首次载入；空间丙从未进入过（另做一次：进入过，但首次载入中途断网）；三种情形：离线，本机记下的身份未过期；离线，身份已过期，另一个标签页仍开着空间甲；在线，已主动退出账号 | 前两种在新标签页打开空间甲的地址，第一种再打开空间丙的地址，第二种随后恢复联网并从登录入口登录同一账号；第三种打开空间甲的地址后重新登录同一账号             | 第一种：外壳、切换器与空间甲的页面可用，顶栏写明离线；空间丙两次都显示「首次进入需要联网」，不空白、不报错、不显示已载入的部分。第二种：新标签页不显示空间内容，写明需要联网重新登录，登录入口保留、可聚焦但停用并写明需要联网，不因另一个标签页仍开着而放行；恢复联网后入口不刷新即可用，登录并在线确认仍是成员后显示空间甲，未推送的修改仍在。第三种：先到登录页，登录后回到该地址，未推送的修改仍在 | ⚠️   |
| 6   | 三种情形：账号上次停在空间甲；账号没有任何空间；地址带一条发给本账号邮箱的有效邀请                                                                                                             | 分别打开旧地址 /collaboration；之后查看侧栏与账号菜单，并以管理员在成员页新建一条邀请                                                                        | 第一种到空间甲上次停留的页面。第二种到空间列表页，给出「接受邀请…」，账号没有因登录成为任何空间的管理员。第三种到空间列表页并带出这条邀请，确认后加入并进入该空间。侧栏与账号菜单里不再有「团队协作」入口；新邀请链接的地址是空间列表页                                                                                                                                                                | ⚠️   |
| 7   | 非成员的有效会话；另准备一个不存在的空间标识；另一个账号曾是该空间的成员、已被移出，此设备留有它锁定的副本；都在线                                                                             | 非成员分别直接打开两个空间地址，曾是成员的账号直接打开原空间的地址；再绕过界面，用非成员的会话直接读取真实空间的成员、主干版本与记录，并向命令入口发一条推送 | 三次都显示同一张「无权访问或空间不存在」页，并给出回到空间列表的入口；曾是成员的那次不显示要求重新登录的锁定页；非成员的两次，页面、标题与切换器里都不出现真实空间的名称。直接读取得不到任何行，命令被服务端拒绝，空间数据无变化                                                                                                                                                                       | ⚠️   |
| 8   | 空间甲的表单里有未保存的输入                                                                                                                                                                   | 依次尝试：在切换器里选空间乙；选「本机数据（未同步）」；点浏览器后退离开空间甲                                                                               | 三次都被拦下，仍停在空间甲，焦点回到那个表单，并提示先保存或取消；保存或取消后切换成功                                                                                                                                                                                                                                                                                                                 | ⚠️   |
| 9   | 页签栏按偏好持久化在本机；账号甲在此设备打开过空间甲的两个页面与本机数据的一个页面                                                                                                             | 在同一个浏览器里退出甲、登录账号乙，查看页签栏；乙退出后甲重新登录，再从切换器进入空间甲                                                                     | 乙的页签栏里没有任何空间地址的页签；甲重新登录后页签栏里同样没有空间地址的页签，从切换器进入空间甲回到上次停留的页面                                                                                                                                                                                                                                                                                   | ⚠️   |
| 10  | 此设备在线打开过本机数据的一个实体页与 /search；离线，本机记下的身份未过期                                                                                                                     | 关闭全部标签页后，在新标签页分别打开这两个地址，在实体页新增并保存一条记录并刷新；再打开空间列表页 /s                                                        | 两个页面可用，记录与离线前相同，新增的记录保存成功、刷新后仍在，页面上没有同步组；空间列表页 /s 与旧地址 /collaboration 不在离线范围内，离线时打不开                                                                                                                                                                                                                                                   | ⚠️   |
| 11  | 三端                                                                                                                                                                                           | 以 Angular、React、Vue 三个应用为目标运行同一份切换、首次进入、刷新恢复、离线冷启动、页签、旧地址与无权访问的用例，界面语言中文与英文各一遍                  | 结果一致；三端的空间路由清单与侧栏菜单逐项相同，任一端缺一个地址或菜单即失败                                                                                                                                                                                                                                                                                                                           | ⚠️   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据（进行中，三步都已有实现，逐条待三端复验后改 ✅）：

- 复验入口：`pnpm nx run rxdb-admin-template-fullstack-e2e:e2e`（三端各跑一遍并比对结果，ADMIN-US-225 AC#7）；单测 `pnpm nx test admin-collaboration`。
- AC#1：`packages/collaboration/e2e/shell/space-routes.spec.ts` 的「切换器：列出本机数据与我加入的空间及角色……」；单测 `src/client/space-switcher.spec.ts`、`src/client/shell-location.spec.ts`。
- AC#2：同文件「进入空间：地址含空间标识……」；首次载入与重试 `src/client/team-tasks.spec.ts`、`src/client/controller.spec.ts` 的「进入空间即开库」。
- AC#3 ⚠️：切换隔离的单测在 `src/client/controller.spec.ts`；`e2e/collaboration.spec.ts` 的「两个空间之间切换保留本机分支并隔离查询、通知与在线成员」迁到切换器与空间地址待补。
- AC#4：`e2e/shell/space-routes.spec.ts` 的「刷新与新标签页回到同一空间……」；进入空间回到库里当前的分支 `src/client/controller.spec.ts` 的「刷新后回到原位……」。
- AC#5 ⚠️：`e2e/shell/space-session.spec.ts` 的「离线：此设备载入过的空间在新标签页可用……（AC#5）」（第一种与第三种情形）；离线进入 `src/client/controller.spec.ts` 的「离线进入载入过的空间……」与 `src/client/mount.spec.ts` 的「离线打开空间地址」。第二种情形（身份已过期、另一个标签页仍开着）由应用的登录门禁带到登录页、离线时登录停用，浏览器用例待补。
- AC#6：`e2e/shell/space-routes.spec.ts` 的「旧地址 /collaboration……（AC#6）」。
- AC#7：同文件「非成员：直接打开真实空间与不存在的空间……」。
- AC#8：`e2e/shell/space-session.spec.ts` 的「编辑界面有未保存的输入……（AC#8）」；单测 `src/client/mount.spec.ts`、`src/client/space-leave.spec.ts`。
- AC#9：同文件「退出后在同一浏览器登录另一个账号……（AC#9）」；`closeSpaceTabs` 单测 `src/client/space-directory.spec.ts`。
- AC#10：同文件「本机数据路由离线可用……（AC#10）」；离线外壳 `src/client/offline-shell.spec.ts`、`src/client/collaboration-sw.spec.ts`。
- AC#11 ⚠️：三端同一份用例（中文）；英文一遍随三端英文运行的用例基础补上。

## 交付阶段

1. 步骤一，路由与进入：路由清单与空间标识、空间守卫与空间布局（换库）、进入即开库与首次载入、协作页分区搬进子树、变更请求的地址、旧地址重定向、「团队协作」入口下线、邀请链接改基地址、不可进入页的 `no-access` 与 `load-failed`。这一步空间只能从空间列表页进入。对应 AC#2、AC#4、AC#6、AC#7，以及 AC#11 的路由与菜单部分。
2. 步骤二，切换器与切换：顶栏切换器、空间清单与角色的读取和缓存、上次位置、切换隔离、离开子树的未保存拦截、换账号时关掉空间页签。对应 AC#1、AC#3、AC#8、AC#9。
3. 步骤三，离线：离线外壳的接管范围（空间路由与本机数据路由）、空间级的验证与锁定记录、`offline-first-entry` 与 `locked`、离线冷启动的各种情形。对应 AC#5、AC#10。

三步可以分开合入；全部 AC 通过后故事才标 Done。三步都在阶段 1 内完成，不单独发布：D-17 的「不做过渡形态」管的是阶段 1 发布时的形态。阶段内各故事之间的中间形态，以及阶段 1 之后由后续故事接替的行为，都列在技术笔记「之后会被接替的行为」，AC 只断言接替前后都成立的部分。

## 技术笔记

本节路径省略前缀 `rxdb-admin-template/`；`client/` 指 `packages/collaboration/src/client/`。

**路由与空间标识**

- 三端路由表新增 `/s`（空间列表页）与 `/s/:space` 子树。子树的段名、所属菜单分组与所需分区来自协作包导出的一份清单，三端路由表与侧栏都从它生成；后续故事往清单里加段（实体页、分支、审计、设置、概览、搜索、备份）。ADMIN-US-242 给清单的每一项加功能键，并加上应用层自定义页面的登记口；ADMIN-US-260 按同一份清单再生成工作树子树 `/s/:space/w/:worktree/…`，工作树地址在第二个标签页里只显示占用说明，AC#4 的「新标签页回到同一条分支」只针对主工作树的地址。本机数据的路由（`/`、`/dashboard`、`/entities/…`、`/search`、`/backup`）在阶段 1～7 不变，阶段 8 起由 ADMIN-US-267 改为重定向。
- 本故事交付时清单里的段：`workspace`（工作区，只在阶段 1 内存在，ADMIN-US-238 交付时下线，不做重定向，子树的第一段随之变为第一个实体页）、`changes` 与 `changes/:id`（变更请求）、`history`（今天历史与审计同页，ADMIN-US-259 拆出 `audit`）、`notifications`（ADMIN-US-265 移进顶栏铃铛后下线、旧地址重定向到变更请求页）、`members`（成员）。进入子树不带段时到清单里的第一段。AC#2 与 AC#11 按清单比对菜单，清单增减段时用例不用改断言。
- 变更请求的地址是 `changes` 与 `changes/:id`。今天选中的变更请求只在内存里（`client/pr-view.ts` 的 `PullRequestView.selected`），通知点开也只改这个内存值；改为与路由参数双向同步，详情里的页签不进地址。在线成员的「正在查看」（`controller.trackPresence()`）照旧。
- 服务端的空间是「团队标识 × 应用标识」一行（`admin_workspaces` 的 `team_id`、`app_id`）。地址里的空间标识是一个路径段，可逆地编码这两项，不含空间名；编码与解析在协作包里一处定义，带往返用例。分支不进地址：C08 规定分支只用来恢复位置，恢复的是该空间库里当前激活的分支，它持久在库里、同一空间的标签页共用。
- 守卫顺序：全站登录门禁（三端 `shell/auth-gate.ts` 的 `requireLogin`）之后是新增的空间守卫（三端同名）。守卫解析空间标识，判定能否进入（是否可读、离线时此设备是否进入过、本机副本是否锁定），按结果放行或落到不可进入页；开库不在守卫里做，见下面「换库的先后」。React 用路由 `loader`，Angular 用 `canActivate`，Vue 用路由级 `beforeEnter`。
- 子树里的库：空间布局把注入的库换成空间库。React 嵌套 `RxDBProvider`；Angular 在路由级 `providers` 重新提供 `RxDB` 与 `Dialog`（原因见 `apps/angular/src/app/pages/team-editor-renderer.ts` 的注释：不重新提供时对话框读到根注入器里的本机库）；Vue 在包裹组件里 `provideRxDB`。
- 换库的先后：旧空间的页面先卸载，再关旧库，然后开新库（现有约定「编辑界面先卸载，之后才切分支或关库」）。React 的 `loader` 早于旧页面卸载运行，所以守卫只做判定，开库放在空间布局挂载时。
- 空间布局以库实例为键重建页面出口：换空间、重新打开同一个空间库（ADMIN-US-236 的重新载入）之后，出口里的页面整体卸载再挂上，不留旧库的引用。ADMIN-US-249 在键里加上当前平台分支，ADMIN-US-250 的跟随与 ADMIN-US-236 的修复都依赖这一点。
- 协作页今天把 `createTeamDatabase`、`importAnonymous`、`labels` 作为 `mountCollaboration()` 的选项传入，`signIn` 写死回 `/collaboration`（三端 `pages/collaboration-page.*`）。这些改由空间布局在挂载前登记给 ADMIN-US-227 的内核，`signIn` 回到当前的空间地址；外壳根组件仍不导入团队库工厂（ADMIN-US-227 的首屏约束）。
- 侧栏在空间布局的 Provider 之外渲染：进入空间后菜单按内核的当前空间生成，不读 `useRxDB()`。命令面板的记录搜索来源（三端 `shell/record-search.ts`）查的是本机数据库，跳转会离开空间；团队空间路由下不登记这个来源，空间内的搜索归 ADMIN-US-247。
- 外壳页签按地址持久化（平台 `tabs-store.ts`，存储键是 `<前缀>.tabs`，不含用户标识；偏好可选会话级或本机）。其他空间的页签留在页签栏，点击即按本故事的规则切换空间。页签标题由平台按地址取菜单项的名称（`layout/menu.ts` 的 `menuTitleOf()`），不含空间名与变更请求标题，所以两个空间的同一页面页签同名；要带空间名需改平台的页签标题来源，不在本轮。
- 页签随账号隔离：页签栏是设备共用的（前缀 `aiao.workbench` 按设备共用，ADMIN-US-222），空间地址里有空间标识与变更请求标识。三端外壳在会话层报告身份变化（退出账号，或登录为另一个用户）时，经外壳的关闭页签接口关掉地址以 `/s/` 开头的全部页签，本机数据的页签不动（同一组地址、内容按账号隔离）。同一账号重新登录后不恢复这些页签，进入空间时按「上次位置」回到原页面。

**进入、切换与离开（在 ADMIN-US-227 的内核之上）**

- ADMIN-US-227 交付 `enterSpace({ teamId, appId })` / `leaveSpace()`，由协作页触发。本故事把触发点换成路由：进入子树时进入空间，离开子树或换空间时离开。
- 进入即开库：今天 `TeamTasks.attach()` 是私有的，只被打开任务的路径调用。改为进入空间时对所有持有 `read` 的成员调用。开库之后按本机的空间记录判断是否首次进入：是，则把主干载入本机主干镜像；否，则不发起任何下载，之后只由用户点拉取（C07）。载入今天在 `TeamTasks.createTaskBranch()` 里（先 `switchBranch(sharedBranchId)` 再逐页 `pull()`），拆出来单独调用，仍走 `client/team-tasks.ts` 里拉取共用的逐页导入例程 `pull()`，不另写一套：它在主干每导入一页后记下 ADMIN-US-230 的空间级字段「本机主干头」，所以首次进入之后 ↓N、ADMIN-US-258 的「尚未拉取到此设备」与 ADMIN-US-260 的工作树标签页都读得到值。「已载入完成」的标记在最后一页导入成功之后才写下；没有这个标记的空间再次进入时按首次进入处理，`pull()` 以本机主干头为已知版本，已导入的版本不重下。载入中途失败停在不可进入页的「载入失败，可重试」，不放行到页面；重连与回到前台不自动重试（C07 不允许由重连导入版本），只由用户点「重试」或重新进入。载入期间与载入失败时不放行到页面、不显示任何记录，由本故事 AC#2、AC#5 验收；进度数字与断点续传由 ADMIN-US-239 验收。
- 首次载入进入 ADMIN-US-250 的独占段（与拉取同一把跨标签页锁）：另一个标签页同时进入时等待并显示载入中，不重复下载。本故事先于 ADMIN-US-250 合入时，这一条随 ADMIN-US-250 生效，本故事的 AC 不覆盖两个标签页同时首次进入。
- 首次载入期间顶栏没有同步组（AC#2）：内核进入空间时写给位置信号的空间带「载入中」状态，开关照常显示空间名，同步组宿主见到这个状态不挂同步组；最后一页导入成功、写下「已载入完成」后清除，同步组随之出现。停在 `load-failed` 时同样不挂。之后的进入不需要载入，信号不带这个状态。所以首次载入不进 ADMIN-US-227 的停用原因表，推送与拉取不以「正在载入」停用；ADMIN-US-239 的进度页沿用这条。
- 首次载入之后库停在哪条分支由 ADMIN-US-249 定（所有成员常驻主干头上的一条工作分支）。ADMIN-US-249 合入之前，没有打开自己分支的成员停在主干镜像上，写入口必须整体停用，见 ADMIN-US-238 的技术笔记。
- 切换的隔离沿用控制器的纪元：`selectWorkspace()` 推进 `generation`，`current()` 丢弃旧纪元的结果，`WorkspaceFeed.stop()` 离开原空间的实时频道。AC#3 的用例由现有「两个空间之间切换保留本机分支并隔离查询、通知与在线成员」迁移而来。↓N 由 ADMIN-US-230 交付，它随空间切换（本机主干头是空间级字段）由 230 的 AC 验收，本故事的 AC 不断言 ↓N。
- 待确认请求今天是每个标签页、每个账号一个槽（`sessionStorage` 的 `admin-collaboration-pending:<用户>`，`controller.pending()`）。请求在途时切走，回执到达时纪元已变，`executeCommand()` 按「上下文已切换」保留这条记录；切到另一个空间后，它仍会挡住新空间里的云端变更并提示先确认，切换本身不受阻。提示改为写明请求所属的空间名。「确认或重试」今天经 `replayPending()` 直接调用 `selectWorkspace(pending.workspace)`，路由驱动之后改为先导航到该空间的地址、由路由进入空间，再按原幂等键重放，地址与控制器不会停在两个不同的空间。按分支收窄归 ADMIN-US-232。
- 未保存输入：今天由 `selectWorkspace()` 里的 `assertSaved()` 抛 `unsaved`。路由驱动后改为离开子树的导航守卫（React `useBlocker`、Angular `canDeactivate`、Vue `onBeforeRouteLeave`）读内核的未保存状态；「定位到表单」用实体页登记的定位函数（ADMIN-US-238），它合入之前定位到内嵌编辑区。

**空间切换器、空间列表页与上次位置**

- 落点：ADMIN-US-227 的位置标识 `shell-location`（`headerStart`）成为切换器的开关，下拉面板标识 `space-switcher`，取代 `team-switcher`。开关上的文字读 ADMIN-US-227 在轻量入口里写的位置信号（本机数据，或空间标识、空间名与我的角色），不另读一份；ADMIN-US-241 的账号菜单角色行读同一个信号。一份原生 DOM，约定同 `mountAccount()`（`translate`、`subscribeLanguage`、`navigate`，返回卸载函数）；三端各一个薄宿主。位置限制见「前置的平台能力」第一条；平台缺口交付后改挂新扩展位，部件本身不变。
- 数据：在线读两次只读投影。空间清单用现有的 `CollaborationReader.workspaces()`（`admin_workspaces`）；我的角色用 `admin_members` 按本人的用户标识过滤（不按空间过滤），权限集合经 ADMIN-US-227 的 `roleOf()` 映射成角色名。两者都只返回我可读的空间，不新增服务端对象。空间的状态（已归档）由 ADMIN-US-271 的迁移带进 `admin_workspaces`，切换器上的「已归档」分组随 271 交付；ADMIN-US-265 在同一次读取里加各空间的待我审核数。
- 「接受邀请…」：点它导航到空间列表页 `/s`（离开空间子树时同样经未保存输入的离开守卫），焦点放到空间列表页沿用的接受邀请表单的邀请链接输入框；已在 `/s` 时只移焦点。离线时空间列表页今天不显示接受表单（`client/team-picker.ts` 的 `teamPicker()` 按 `controller.online` 判定），焦点落在页面标题；离线时接受邀请的呈现归 ADMIN-US-245（AC#7）。今天团队切换菜单打开的接受邀请对话框（`openInvitationDialog()`）随 `teamSwitcher()` 下线：切换器在本机数据路由下也出现，那里不加载内核，导航到 `/s` 就不必在切换器里引入接受邀请的命令。阶段 3 由 ADMIN-US-245 改为打开粘贴框，解析成功后仍转到 `/s#join=…`。
- 缓存：结果连同取到时间按用户存在 `localStorage`，离线或读取失败时显示缓存并标时间；展开切换器、重连、收到成员变化的通知时刷新，在线进入空间时也读一次并写缓存（这时内核已加载，不影响首屏），所以没展开过切换器的用户离线时也有一份。从未取到过时，切换器只列「本机数据（未同步）」与当前所在的空间（取位置信号里的空间名与角色），并写明空间列表需要联网后才能取到。缓存只决定界面呈现，不作为授权（C08）。失去查看权的空间，其名称仍取自这份缓存（ADMIN-US-233 的说明条要用）。普通退出不清这份缓存：它按用户分键，其他账号读不到；「全部移除并退出」随 ADMIN-US-234 清掉它。
- 上次位置：按用户记「最近进入的空间」与「各空间内最后停留的地址」。`/collaboration` 重定向到最近空间的最后地址；没有记录或该空间已不可访问时到 `/s`。点切换器里的空间进入它的最后地址，没有则进入子树的第一个页面；记下的地址的段已不在路由清单里（例如阶段 1 内下线的 `workspace`）时同样进入第一个页面。点「本机数据（未同步）」回到本机数据上次停留的地址，没有则 `/`；阶段 8 起（ADMIN-US-267 步骤二）`/` 重定向到个人空间，这里改为本机数据子树的首页。
- 空间列表页复用 `client/team-picker.ts` 的卡片与接受邀请表单，侧栏沿用本机数据菜单，位置标识显示「选择空间」。空态文案沿用现有的「需要先接受邀请，登录不会自动成为管理员」（ADMIN-US-202 AC#2）。阶段 3 由 ADMIN-US-240 换成带「创建团队空间…」「接受邀请…」的引导页，ADMIN-US-245 把预填的接受表单换成落地卡片；AC#6 第二、三种情形只断言两者都成立的部分（到达空间列表页、给出「接受邀请…」、带出邀请并能加入），空态的文字与表单的样子不进 AC。
- 邀请链接：`client/admin-view.ts` 今天以 `location.href` 为基调用 `client/invitation-link.ts` 的 `createInvitationLink()`，成员页搬进空间路由后会生成带空间标识的地址，受邀人还不是成员，会落到无权访问页。基地址改为 `/s`。已发出的 `/collaboration#join=…` 在重定向时保留片段落到 `/s`。未登录时，三端门禁 `shell/auth-gate.ts` 的 `loginUrl()` 今天把含片段的原地址整体编码进登录页的 `redirect` 查询参数，令牌会出现在查询串里；这个缺陷由 [ADMIN-US-245](ADMIN-US-245-role-based-invite-landing-card.md) 修复，本故事不改门禁，AC#6 的邀请情形在已登录状态下验收。
- 首屏：本机数据路由下不加载内核（ADMIN-US-227 AC#2）。切换器宿主的静态部分只有当前位置的文字，清单的读取与渲染在展开时动态导入。

**不可进入的说明页**

- 一个组件，标识 `space-unavailable` 带 `data-reason`。本故事交付四种原因：`no-access`、`offline-first-entry`、`locked`、`load-failed`；后续故事在同一组件上追加：ADMIN-US-242 的 `missing-permission`、`grants-unknown`（功能级的「需要某角色」页），ADMIN-US-250 的 `locks-unavailable`（浏览器不支持跨标签页锁）。`offline-first-entry` 覆盖离线时此设备从未进入、以及进入过但没有「已载入完成」标记两种（C08：首次载入尚未完成的空间离线不可进入，不显示半截数据）。
- 非成员、没有 `read`、空间不存在三者同一文案：只读投影按成员关系过滤，读取函数对不可读返回空，客户端分不出这三者，也不应分出。页面不显示空间名，页面标题不带空间名。
- `locked` 沿用 C01 的矩阵：会话过期、主动退出或被移出后，本机副本保留但不展示，联网确认同一用户仍是成员后才解锁；不读其他标签页的内存。
- 判定的先后：在线时以服务端为准，读取得不到这个空间就是 `no-access`，不论此设备有没有它锁定的副本，所以曾是成员、已被移出的人看到的与非成员相同；锁定的副本仍在「此设备上的数据」里（ADMIN-US-234），ADMIN-US-233 的说明条照常常驻，它的空间名取自切换器缓存，不来自这次判定。在线且可读时，本机副本锁定则联网确认后解锁、放行。离线时只看本机记录：锁定为 `locked`，没有「已载入完成」标记为 `offline-first-entry`，其余放行。
- 每种原因都给出下一步：`no-access` 回到空间列表；`offline-first-entry` 写明首次进入需要联网；`locked` 给出登录入口，离线时入口保留、可聚焦但停用并写明需要联网重新登录，恢复联网后不刷新即可用；`load-failed` 给出「重试」。

**离线外壳**

- `client/offline-shell.ts` 的注册范围由 `/collaboration` 改为站点根 `/`，脚本仍在站点根（三端的拷贝配置不变）。`collaboration-sw.js` 的导航应答由「路径恰为 `/collaboration`」改为两类地址：以 `/s/` 开头的空间地址，与本机数据的路由（`/`、`/dashboard`、`/entities/…`、`/search`、`/backup`）；两类共用一份外壳文档、一个固定的缓存键。空间列表页 `/s`、旧地址 `/collaboration`、登录页与其他地址不应答，离线时照旧打不开。资源仍只缓存同源、不带查询参数的静态资源，`/collaboration-api` 与其他业务请求不经缓存。缓存名升版，激活时清掉旧缓存；旧范围 `/collaboration` 的注册在升级后注销。
- 离线入口：空间地址与本机数据地址（页签栏、书签或历史记录里的）。本机数据页面离线能打开哪些，取决于在线时缓存过的资源：实体页与空间实体页是同一个页面组件，ADMIN-US-239 的预取一并覆盖；概览、搜索、备份等页面在线打开过一次后可离线打开。
- `prepareOfflineShell()` 今天由 `mountCollaboration()` 在挂载与渲染编辑区之后调用，结果写在协作页宿主的 `data-offline-ready`。空间路由下改由内核在开库之后调用，属性移到空间布局的根元素。本机数据路由不加载内核（ADMIN-US-227 的首屏约束）：协作包为 `client/offline-shell.ts` 另开一个只含它的子入口（与轻量入口 `auth` 同样的做法），三端在工作台库连接成功后动态导入并调用同一个函数。
- 本机数据路由离线冷启动时，全站登录门禁按会话层的离线身份判定，与在线打开时相同；工作台库不按空间锁定，没有 `locked` 与 `offline-first-entry` 这两种情形。
- 离线能否解锁改为按空间记：本机账本增加空间级的「上次在线验证时间、是否锁定」，沿用 C01 的判定（`TeamTasks.coldRestore()` 的口径）。只读成员也有记录。这些空间级字段与首次载入标记各放在单独的 `localStorage` 键里，不与分支条目共用一个键（ADMIN-US-249 把本机记录改为按条目分键）。存量任务条目不迁移（ADMIN-US-251）：升级后要先联网进入一次空间才建立空间级记录；逐条迁移归价值待证的 ADMIN-US-274。ADMIN-US-252 读同一份记录里的「已载入完成」标记，决定切换器里该空间离线时的呈现。

**协作页分区搬进空间路由**

- `mountCollaboration()` 今天在一个宿主里整块重绘：页头（`pageHeader()`）、分区页签（`viewTabs()`）、内容区。改为按分区挂载，三端各一个薄页面组件；页头的团队切换与分区页签下线，分区由侧栏菜单与地址表达。
- 页头里尚未被接替的两件东西随页面保留：在线成员下拉（ADMIN-US-265 移进顶栏之前留在变更请求页页眉）与「刷新团队状态」（由 ADMIN-US-230 下线）。在线状态标识由 ADMIN-US-227 的同步组承担。
- 工作区分区（任务面板、任务状态条、内嵌编辑区、主干只读表）本故事原样搬到子树里，不改内容。它由 ADMIN-US-238（内嵌编辑区、主干只读表）、ADMIN-US-249（任务面板）与 ADMIN-US-229、ADMIN-US-231、ADMIN-US-232（任务状态条上的入口）分别接替。
- 「成员」菜单沿用今天的判定（持有 `manage`，`client/chrome.ts` 的 `canManage()`），改读空间库的授权快照（`useSpaceAccess()`）。没有 `manage` 的成员直接打开成员页地址时回到该空间的第一个页面，与今天 `mount.ts` 里回落到工作区的做法一致；本故事的 AC 不断言这次回跳。ADMIN-US-242 交付后改为停在原地址、显示 `missing-permission` 说明页，其余显隐也归 242。
- 账号菜单（`client/account-menu.ts`）去掉「团队协作」入口与 `collaborationPath` 选项；三端侧栏去掉 `collaboration` 菜单项（标识 `collaboration-nav-link`）与词条 `nav.collaboration`。

**之后会被接替的行为**

下面这些是本故事交付时的样子，由后续故事改写；它们不进 AC，接替的故事交付时直接改实现与用例，不改本故事的 AC。

- 路由清单：`workspace` 段（ADMIN-US-238 交付时下线，只在阶段 1 内存在）、`notifications` 段（ADMIN-US-265 移进顶栏铃铛）、`history` 含审计（ADMIN-US-259 拆出 `audit`）、菜单项叫「成员」（ADMIN-US-241 改称「成员与角色」）。
- 空间列表页：没有空间时的旧空态文字（ADMIN-US-240 换成引导页）、预填邀请的接受表单（ADMIN-US-245 换成落地卡片）；切换器的「接受邀请…」导航到 `/s`（245 改为打开粘贴框）。
- 没有 manage 的成员直达成员页时回到第一个页面（ADMIN-US-242 改为停在原地址并显示 `missing-permission`）。
- 变更请求页页眉的在线成员下拉（ADMIN-US-265 移进顶栏）与「刷新团队状态」（ADMIN-US-230 下线）。
- 搬进子树的工作区分区：内嵌编辑区与主干只读表（ADMIN-US-238）、任务面板（ADMIN-US-249）、任务状态条上的入口（ADMIN-US-229、ADMIN-US-231、ADMIN-US-232）。

**三端对称**

- 切换器、空间列表页、不可进入页与各分区内容是协作包里的一份原生 DOM；路由表、守卫、空间布局与 Provider 各端原生，由同一份路由清单生成。
- 对称性用例扫描三端的路由表与菜单：段名、菜单标识与顺序和清单逐项相同，做法同 ADMIN-US-227 的对称性测试。浏览器用例放在 ADMIN-US-225 的三端外壳用例目录，三个 Playwright 项目跑同一份文件。

**用例迁移**

- `packages/collaboration/e2e/collaboration.spec.ts` 的「两个空间之间切换保留本机分支并隔离查询、通知与在线成员」「离线冷启动只恢复有效授权的空间；过期和退出会锁定保留的修改」迁到空间地址与切换器（承载 ADMIN-US-202 AC#3、ADMIN-US-204 AC#5、ADMIN-US-206 AC#7 与 C01 矩阵），登记进 ADMIN-US-228 的迁移清单。用例里每次刷新后的「重新选团队、重新打开任务」两步删除，改为断言直接回到原位。
- AC#7 的直接调用用 ADMIN-US-225 的共享助手（以页面里的会话调用命令入口与只读投影）。
- ADMIN-US-227 的 AC#1、AC#2 在本故事交付前经协作页选择团队取证，交付后改经空间路由定位，断言不变。227 AC#4 里「没有编辑权」一种的浏览器证据随本故事补上：只读成员进入空间即开库，推送保留、停用并写明原因。

**需在 ADMIN-US-226 验证**

- V1：三端在路由子树里换绑到空间库，往返切换后旧库已关闭、实体类重新克隆且不报重复注册。
- V3：两个标签页开同一个空间库时的并发，决定 AC#3 里「另一个标签页始终停在空间甲」之外是否还要限制同一空间只有一个标签页可编辑（归 ADMIN-US-250）。

## 实现文件

- `rxdb-admin-template/apps/react/src/app/router.tsx`、`rxdb-admin-template/apps/angular/src/app/app.routes.ts`、`rxdb-admin-template/apps/vue/src/app/router.ts` —— 新增 `/s` 与 `/s/:space` 子树，`/collaboration` 改为重定向。
- `rxdb-admin-template/apps/react/src/app/app.tsx`、`rxdb-admin-template/apps/angular/src/app/app.ts`、`rxdb-admin-template/apps/vue/src/app/app-layout.vue` —— 侧栏按当前位置切换菜单；`headerStart` 挂切换器；团队空间路由下不登记本机记录搜索来源。
- `rxdb-admin-template/apps/react/src/app/shell/workbench-menu.tsx`、`rxdb-admin-template/apps/angular/src/app/shell/workbench-menu.ts`、`rxdb-admin-template/apps/vue/src/app/shell/workbench-menu.ts` —— 去掉 `collaboration` 菜单项；按路由清单生成空间菜单。
- `rxdb-admin-template/apps/react/src/app/shell/`、`rxdb-admin-template/apps/angular/src/app/shell/`、`rxdb-admin-template/apps/vue/src/app/shell/` —— 各新增空间守卫、空间布局（换库、以库实例为键重建页面出口、离开守卫）、切换器宿主及其单测（新增）；身份变化时关掉空间地址的页签；本机数据路由在工作台库连接后调用离线外壳的准备函数。
- `rxdb-admin-template/apps/react/src/app/pages/collaboration-page.tsx`、`rxdb-admin-template/apps/angular/src/app/pages/collaboration-page.ts`、`rxdb-admin-template/apps/vue/src/app/pages/collaboration-page.vue` —— 删除，连同各自的单测；改为空间列表页与分区页两个薄页面（新增）。
- `rxdb-admin-template/apps/react/src/app/i18n/domain-messages.ts` 及 Angular、Vue 的同名文件 —— 去掉 `nav.collaboration`，新增空间菜单分组的词条。
- `rxdb-admin-template/packages/collaboration/src/client/mount.ts` —— 拆成按分区挂载；不再渲染页头的团队切换与分区页签；待确认请求的提示写明所属空间。
- `rxdb-admin-template/packages/collaboration/src/client/chrome.ts` —— `teamSwitcher()` 与 `viewTabs()` 下线；在线成员下拉改挂变更请求页页眉。
- `rxdb-admin-template/packages/collaboration/src/client/pr-view.ts` —— 选中的变更请求与路由参数同步。
- `rxdb-admin-template/packages/collaboration/src/client/team-picker.ts` —— 改作空间列表页的内容；接受邀请表单的链接输入框可由切换器的「接受邀请…」移入焦点；`openInvitationDialog()` 删除。
- `rxdb-admin-template/packages/collaboration/src/client/space-switcher.ts`（新增）—— 切换器的原生 DOM。
- `rxdb-admin-template/packages/collaboration/src/client/space-directory.ts`（新增）—— 空间清单与角色的读取、缓存（含进入空间时写入与从未取到过的呈现）、上次位置，空间标识的编码与解析，路由清单。
- `rxdb-admin-template/packages/collaboration/src/client/space-unavailable.ts`（新增）—— 不可进入的说明页。
- `rxdb-admin-template/packages/collaboration/src/client/controller.ts` —— 进入空间即开库与首次载入；`selectWorkspace()` 由内核的进入与离开驱动；`replayPending()` 经路由回到请求所属的空间再重放。
- `rxdb-admin-template/packages/collaboration/src/client/team-tasks.ts` —— 开库对外；主干镜像的载入从 `createTaskBranch()` 拆出。
- `rxdb-admin-template/packages/collaboration/src/client/task-ledger.ts` —— 空间级的验证与锁定记录、首次载入标记。
- `rxdb-admin-template/packages/collaboration/src/client/offline-shell.ts`、`rxdb-admin-template/packages/collaboration/public/collaboration-sw.js` —— 注册范围改为站点根，导航应答换成空间地址与本机数据路由；旧注册与旧缓存的清理。
- `rxdb-admin-template/packages/collaboration/package.json` —— 新增只含离线外壳准备函数的子入口，供本机数据路由动态导入。
- `rxdb-admin-template/packages/collaboration/src/client/offline-shell.spec.ts`、`rxdb-admin-template/packages/collaboration/src/client/collaboration-sw.spec.ts` —— 应答 `/s/…` 与本机数据路由、不应答 `/s`、`/collaboration` 与登录页、不缓存业务请求，以及旧缓存清理的单测。
- `rxdb-admin-template/packages/collaboration/src/client/account-menu.ts` —— 去掉「团队协作」入口。
- `rxdb-admin-template/packages/collaboration/src/client/admin-view.ts` —— 邀请链接的基地址改为空间列表页。
- `rxdb-admin-template/packages/collaboration/src/reader.ts` —— 读取本人在各空间的成员行。
- `rxdb-admin-template/packages/collaboration/src/messages.ts` —— 切换器、空间列表页与说明页的中英文词条。
- `rxdb-admin-template/packages/collaboration/e2e/collaboration.spec.ts` —— 两条现有用例迁到空间地址。
- `rxdb-admin-template/README.md`、`rxdb-admin-template/packages/collaboration/README.md` —— `/collaboration` 的说明改为空间路由。

## References

- [同步、空间与分支体验重做：方案与实施计划](../../plans/sync-workbench-redesign-tasks.md)：信息架构、角色与显隐
- [协作共享契约](../../collaboration-contract.md)：C01（会话矩阵不变）、C07（显式边界）、C08
- [Admin 产品决策](../../decisions.md)：D-10、D-17、D-18
- [ADMIN-EPIC-007](../../epics/ADMIN-EPIC-007.md)
- 前置：[ADMIN-US-227 同步工作台内核、三端同名绑定与顶栏同步组](ADMIN-US-227-sync-workbench-kernel-bindings-header.md)
- 前置：[ADMIN-US-202 团队邀请、成员与工作区选择](ADMIN-US-202-team-membership-workspace.md)
- 前置：[ADMIN-US-222 本机库按账号隔离：工作台库与团队库按身份命名并绑定](ADMIN-US-222-identity-bound-local-databases.md)
- 前置：[ADMIN-US-226 阶段 0 技术验证与平台缺口立项](ADMIN-US-226-tech-validation-platform-gap-stories.md)（V1、V3）
- 承接其旧验收：[ADMIN-US-204 本地数据上下文隔离与显式导入](ADMIN-US-204-local-context-explicit-import.md)（AC#5）、[ADMIN-US-206 草稿云同步、跨设备续作与离线恢复](ADMIN-US-206-draft-sync-offline-recovery.md)（AC#7）
- 相关：[ADMIN-US-223 全局会话改用平台 Supabase 会话层](ADMIN-US-223-platform-supabase-session.md)、[ADMIN-US-224 团队库接入标准 Supabase 适配器](ADMIN-US-224-team-database-standard-grants.md)（授权快照）
- 在本故事之上：[ADMIN-US-238 团队空间的实体页](ADMIN-US-238-team-space-entity-pages.md)、[ADMIN-US-239 首次载入、离线浏览与从本机数据导入](ADMIN-US-239-first-load-offline-import-local.md)、[ADMIN-US-240 首次使用引导与空态](ADMIN-US-240-first-use-guidance-empty-states.md)、[ADMIN-US-249 工作分支与分支芯片](ADMIN-US-249-working-branch-and-branch-chip.md)、[ADMIN-US-242 按角色显隐](ADMIN-US-242-role-based-visibility.md)、[ADMIN-US-244 自助创建团队空间与空间生命周期](ADMIN-US-244-self-serve-team-space-lifecycle.md)、[ADMIN-US-245 邀请：按角色、落地卡片一键加入](ADMIN-US-245-role-based-invite-landing-card.md)、[ADMIN-US-260 工作树](ADMIN-US-260-worktree-parallel-editing-management.md)、[ADMIN-US-266 个人空间](ADMIN-US-266-personal-space.md)、[ADMIN-US-267 旧本机数据搬入个人空间与工作台库下线](ADMIN-US-267-migrate-local-data-into-personal-space.md)、[ADMIN-US-268 备份恢复与云端对账](ADMIN-US-268-backup-restore-cloud-reconcile.md)
- 边界相邻：[ADMIN-US-230 顶栏显式拉取](ADMIN-US-230-explicit-pull-visible.md)（↓N 随空间切换）、[ADMIN-US-225 三端全栈验收基座](ADMIN-US-225-fullstack-acceptance-base-evidence-continuity.md)、[ADMIN-US-228 术语一次切换与协作用例迁移](ADMIN-US-228-terminology-switch-e2e-migration.md)、[ADMIN-US-233 权限变化的即时反馈](ADMIN-US-233-permission-change-feedback.md)、[ADMIN-US-250 本机一致性保护](ADMIN-US-250-local-consistency-multi-tab-undo-boundary.md)、[ADMIN-US-252 离线开工](ADMIN-US-252-offline-start.md)、[ADMIN-US-265 变更请求收件箱、通知与在线成员进入外壳](ADMIN-US-265-review-inbox-notifications-presence-in-shell.md)
- 平台能力：[US-035 每个身份一个本地库：打开时核对身份，换账号不混数据](../../../../requirements/stories/core/US-035-identity-bound-local-database.md)
- 平台能力：[US-237 Supabase 会话层：一个客户端负责登录、会话恢复、离线身份与按身份换库，应用不再各写一套](../../../../requirements/stories/adapter/US-237-supabase-session-layer.md)
- 平台缺口相关：[根 US-240](../../../../requirements/stories/framework/US-240-swap-rxdb-instance-on-identity-change.md)（V1 不通过时的出路之一）
