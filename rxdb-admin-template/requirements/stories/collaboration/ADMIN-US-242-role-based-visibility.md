---
id: ADMIN-US-242
title: 按角色显隐：菜单、路由、顶栏与页面入口同一口径
status: Backlog
priority: High
epic: ADMIN-EPIC-007
created: 2026-11-29
updated: 2026-11-29
tags: [admin, permission, role, navigation, routing, collaboration]
dependsOn: [ADMIN-US-241, ADMIN-US-237, ADMIN-US-224]
capabilities: [rxdb:US-029, rxdb:US-039, rxdb:US-238]
---

# 用户故事：按角色显隐：菜单、路由、顶栏与页面入口同一口径

## 作为/我想要/以便

**作为** 团队空间里任一角色的成员（管理员、合并者、编辑者、审核者、只读成员，或自定义权限）
**我想要** 侧栏、页面、顶栏和页面里的按钮只出现我能用的；用不了又值得解释的地方保留下来并告诉我为什么
**以便** 不用靠点了报错才知道自己能做什么，界面也不再对所有账号一个样

## 背景

- 交付阶段：阶段 3，顺序与出口见[计划](../../plans/sync-workbench-redesign-tasks.md#分阶段交付)；归属 [ADMIN-EPIC-007](../../epics/ADMIN-EPIC-007.md)。同阶段的分工：[ADMIN-US-241](ADMIN-US-241-role-presets-member-management.md) 管管理员怎么改角色；[ADMIN-US-233](ADMIN-US-233-permission-change-feedback.md) 验收角色变化那一刻不刷新即重算，重算机制由本故事提供；[ADMIN-US-237](ADMIN-US-237-space-switcher-routes-restore.md) 管非成员直达空间地址时的说明页，并在阶段 1 只做到「成员页只对管理员出现」：没有 manage 的成员直达成员页地址会被带回空间的第一个页面，没有任何说明。本故事管成员在空间内缺某项权限时的全部呈现。
- 承接的旧验收：ADMIN-US-203 AC#7（范围扩到菜单与路由）。「入口、拒绝语义和服务端结果三端一致」保留并扩到侧栏与路由。旧故事保持 Done 留档，本故事交付时在该 AC 旁注明接替关系。ADMIN-US-224 的评估结论「审核、合并、评论入口不改读授权快照」由本故事按 D-18 反转；它不是 AC，交付时在该故事正文注明。
- 现状（外壳）：三端 `buildWorkbenchMenu(entities, translate)`（`rxdb-admin-template/apps/react/src/app/shell/workbench-menu.tsx`，Angular、Vue 的 `workbench-menu.ts` 同构）入参只有实体与翻译函数，没有会话与权限；三端路由表（同在 `rxdb-admin-template/apps/` 下：`react/src/app/router.tsx`、`angular/src/app/app.routes.ts`、`vue/src/app/router.ts`）只有全站登录门禁。所有已登录账号的菜单与可达路由相同。平台的 `MenuNode`（仓库根的 `packages/rxdb-admin/src/layout/menu.ts`）没有权限或隐藏字段。
- 现状（协作页内）：同一个「我有没有这项权限」有四个判定来源。协作包 `rxdb-admin-template/packages/collaboration/src/client/` 下，`pr-view.ts` 的 `has()` 与 `chrome.ts` 的 `canManage()` 读在线成员列表；`controller.ts` 的 `permits()` 在团队库打开时读授权快照，否则读成员列表；三端 `EntityList` 读 `rxdb.grants.snapshot$`。离线时前两个没有数据，后两个沿用快照，同一屏口径不一。
- 服务端不变：每条命令经 `authorize()` 逐项裁决（`rxdb-admin-template/packages/collaboration/src/server/access.ts`），读取投影按成员关系过滤，邀请投影 `public.admin_invitations` 只对持有 manage 的成员返回行。本故事不新增命令，不改授权。
- 规则来源：四层共用一张功能权限表、空间内只读授权快照、每个按角色隐藏或停用的入口都要有绕过界面被拒的用例，见[共享契约的下一版规则](../../collaboration-contract.md#下一版规则) C08 与计划的体验原则第 6、11 条；方向见[决策](../../decisions.md#d-14单一数据通道) D-18。

## 范围边界

### In Scope

- 功能权限表：一份「功能 → 所需权限 → 无权时的呈现 → 对应的服务端命令」常量与判定纯函数
- 三端绑定增加按功能判定的键；空间内的入口全部改读它，去掉读成员列表判定权限的三处
- 侧栏：空间菜单按表过滤，命令面板随菜单一致
- 路由：空间路由按表设门，缺权限时显示无权访问页并写明需要的角色
- 顶栏同步组与页面内入口按表显隐：实体页写入口、新建分支、变更请求页的评论、批准、退回修改、合并到主干、撤销阻塞意见，历史页的恢复，成员与设置
- 值得解释的入口保留、可聚焦、读屏读出原因；纯管理入口隐藏
- 离线沿用上次取到的授权；从未取到时写入口全部关闭并提示
- 实体菜单与自定义页面可以声明所需权限；本机数据路由不受影响
- 契约测试：表与服务端授权逐项一致，新入口必须登记
- 五个预置账号加一名自定义权限成员在三端的逐项断言，以及绕过界面的负例

### Out of Scope

- 实体级、行级、字段级读隔离：不在本轮。声明所需权限只隐藏入口，数据仍随拉取进入本机；要隔离数据只能拆空间
- 本机数据路由的权限：不适用功能权限表，照常显示
- 访客与匿名身份：不引入
- 非成员直达空间地址的无权访问页、空间切换器里的空间列表与角色（[ADMIN-US-237](ADMIN-US-237-space-switcher-routes-restore.md)）
- 角色变化那一刻的即时反馈、「需要处理」与通知（[ADMIN-US-233](ADMIN-US-233-permission-change-feedback.md)）
- 改角色的界面（[ADMIN-US-241](ADMIN-US-241-role-presets-member-management.md)）；空间设置页的内容（[ADMIN-US-243](ADMIN-US-243-space-settings-protection-stages.md)）
- 之后才出现的入口：顶栏主动作送审、请求合并、合并到主干（[ADMIN-US-261](ADMIN-US-261-direct-push-to-main.md)、[ADMIN-US-262](ADMIN-US-262-one-step-submit-request-merge.md)），分支的改名、归档、删除与移交（[ADMIN-US-253](ADMIN-US-253-branch-management.md)、[ADMIN-US-254](ADMIN-US-254-team-branches-transfer.md)），更新分支（[ADMIN-US-256](ADMIN-US-256-update-branch-local-or-unreviewed.md)），批准并合并与自动合并（[ADMIN-US-263](ADMIN-US-263-single-screen-review-merge-checklist.md)）。这些故事把各自的入口登记进本故事的表，并各带自己的负例
- 平台 `MenuNode` 增加权限字段：不做，过滤在产品层完成

### 前置的平台能力

- 授权快照 `rxdb.grants.snapshot` / `snapshot$`，状态分未知与已知，随库落盘、离线沿用：已有（[US-029](../../../../requirements/stories/core/US-029-rbac-owner-role-permission.md)、[US-039](../../../../requirements/stories/core/US-039-instance-access-scope.md)、[US-238](../../../../requirements/stories/adapter/US-238-supabase-adapter-identity-grants-only.md)），ADMIN-US-224 已接入团队库。
- 三端 `EntityList` 随快照显隐写入口，本机写入口没有 edit 时以 `PermissionDeniedError` 拒绝：已有（仓库根的 `packages/rxdb-model/src/entity-capabilities.ts` 的 `deriveEntityCapabilities()`、`deriveRowCapabilities()`）。
- 外壳菜单是可替换的状态，命令面板的菜单来源读同一份（仓库根的 `packages/rxdb-admin/src/shell/builtins.ts` 的 `menuSource()`）：已有。
- 本故事不依赖平台新能力。

## 验收标准

| #   | 前置条件                                                                                               | 操作                                                                                                               | 预期结果                                                                                                                                                                                                                                                                                                                                                                 | 状态 |
| --- | ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---- |
| 1   | 只读成员进入团队空间，在线                                                                             | 查看侧栏、顶栏与各页面，用键盘聚焦顶栏「推送」；再切到本机数据                                                     | 侧栏没有「成员与角色」「空间设置」；实体页没有新增入口，行只读并写明原因；没有新建分支入口；变更请求页没有评论、批准、退回修改与合并到主干；顶栏「推送」保留、可聚焦但不可用，读屏读出没有编辑权；「拉取」与同步中心可用。切到本机数据后菜单与写入口照常完整                                                                                                             | ⬜   |
| 2   | 审核者、编辑者、合并者、管理员，以及一名自定义权限成员（查看、评论、合并）分别进入同一个空间           | 各自查看侧栏、顶栏与各页面                                                                                         | 审核者：有评论、批准与退回修改，没有写入口与合并到主干，「推送」保留但不可用。编辑者：有写入口、新建分支、可用的「推送」与评论，没有批准、合并到主干与成员页。合并者：另有批准、退回修改与合并到主干，没有成员页与设置页。管理员：另有「成员与角色」「空间设置」与撤销阻塞意见。自定义成员：有评论与合并到主干，没有写入口与批准。每个账号看到的入口与功能权限表逐项相符 | ⬜   |
| 3   | 编辑者已进入空间                                                                                       | 直接打开「成员与角色」「空间设置」的地址并刷新；在命令面板里搜这两个页面                                           | 地址不变，内容区显示无权访问页：写明需要管理员、我当前是编辑者，并给出回到该空间第一个页面的入口；页面上不出现成员表与设置表单；刷新后仍是无权访问页；命令面板搜不到这两个页面                                                                                                                                                                                           | ⬜   |
| 4   | 分三个场景：在线取到过授权之后断网冷启动；从未取到过授权就进入空间；同一账号在第二个标签页打开同一空间 | 查看侧栏、顶栏与实体页                                                                                             | 第一场景：菜单与入口同断网之前，云端入口按离线停用并写明原因。第二场景：可以浏览，写入口全部关闭，「成员与角色」「空间设置」不出现，直达这两个地址时写明还没取到授权而不是需要某个角色；页面常驻写明还没取到授权，联网取到后不刷新即按角色放开。第三场景：两个标签页的菜单与入口相同                                                                                     | ⬜   |
| 5   | 五个预置账号各有一个有效会话                                                                           | 每个账号绕过界面，直接调用功能权限表里自己没有权限的每一条命令；非管理员另外直接读邀请记录的读取投影               | 每条命令都被服务端以无权限拒绝，分支、版本、主干、变更请求、成员与主干保护都没有变化；邀请投影返回空。至少包括：只读成员调用推送、评论、批准、合并到主干与改角色；审核者调用推送与合并到主干；编辑者调用批准、合并到主干、改角色与修改主干保护；合并者调用改角色与修改主干保护                                                                                           | ⬜   |
| 6   | 二次开发者按文档为一个实体菜单和一个自定义页面各声明了所需权限（例如合并权），没有改外壳代码           | 以五个角色分别进入团队空间，查看侧栏并直达这两个地址；再切到本机数据；另用一份声明了不存在的实体或权限名的配置启动 | 团队空间内：有该权限的角色看到菜单并能打开页面，其余角色看不到菜单，直达地址显示无权访问页并写明需要的角色。本机数据下两处照常显示。配置有误时应用启动即报错并指出是哪一项。文档写明：声明只隐藏入口，数据仍会随拉取进入本机，不是数据隔离                                                                                                                               | ⬜   |
| 7   | 功能权限表、三端的空间菜单与空间内的入口代码                                                           | 运行契约测试及其负例夹具                                                                                           | 表里每个功能的所需权限与对应服务端命令的授权要求相同：对六项权限的各种组合，界面判定为可用当且仅当服务端放行；三端按同一组权限构建出的空间菜单标识集合相同；空间内没有入口再读成员列表判定权限。四种负例夹具各被判失败并指出位置：入口比命令宽；新增入口没有登记到表里；表里某一行缺少对应的绕过界面负例；某一端的菜单多出或缺少一项                                     | ⬜   |
| 8   | 三端（Angular / React / Vue）；五个预置账号与一名自定义权限成员                                        | 运行同一份按角色显隐与绕过界面的用例，界面语言中文与英文各一遍                                                     | 菜单、路由、顶栏、页面入口、无权访问页的文案与 testid 一致，任一端多出或缺少入口即失败                                                                                                                                                                                                                                                                                   | ⬜   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据：尚未实现。交付时按 AC 编号补测试文件与复验命令，三端各有同层证据。

## 技术笔记

未带前缀的路径相对协作包源码 `rxdb-admin-template/packages/collaboration/src/`；以 `apps/`、`packages/collaboration/` 开头的相对产品根 `rxdb-admin-template/`；以 `packages/rxdb` 开头的是仓库根的平台包。

**功能权限表**

- 新增 `space-features.ts`，不放 `client/`：契约测试要在服务端用例里同时引它与引擎。每一行有功能键、所需权限（全部满足的一组，或几组里任一组满足）、无权时的呈现（隐藏，或保留并停用且带原因码）、对应的服务端命令类型、所在的层（菜单、路由、顶栏、页面）与菜单标识。
- 判定是纯函数：入参是授权状态（未知或已知）与权限集合，不接角色名。自定义组合与五个预设走同一条路径（AC#2 的自定义成员）。授权未知时一律判为不可用，原因码 `grants-unknown`；浏览不受影响，能否进入空间由读取接口校验。
- 阶段 3 交付时的行。权限口径逐条取自今天的服务端代码，`server/` 下的文件名写在括号里：

| 功能                                   | 入口                                 | 所需权限                                     | 服务端命令与出处                                                                  | 无权时                                   |
| -------------------------------------- | ------------------------------------ | -------------------------------------------- | --------------------------------------------------------------------------------- | ---------------------------------------- |
| 浏览                                   | 进入空间、各只读页面、拉取、同步中心 | read                                         | 读取投影与下发函数按成员关系过滤；每条命令先核 read（`engine.ts`）                | 见 ADMIN-US-237                          |
| 写数据                                 | 实体页的新增、编辑、删除             | edit                                         | 本机写入被平台以 `PermissionDeniedError` 拒绝；上传时 `editTask()`（`access.ts`） | 行只读并写明原因                         |
| 新建分支                               | 分支芯片的「新建分支…」              | edit                                         | `task`（`tasks.ts`）                                                              | 不出现                                   |
| 推送                                   | 顶栏「推送」                         | edit，且是分支所有者                         | `task`、`upload`（`tasks.ts`）                                                    | 保留、停用、写明原因（原因码 `no-edit`） |
| 创建变更请求并请求审核                 | 变更请求入口                         | edit，且是分支所有者                         | `pr`（`tasks.ts`）                                                                | 不出现                                   |
| 生成合并预览、选择冲突取值、撤回或关闭 | 变更请求页                           | 作者且有 edit，或有 merge                    | `candidate`（`governance.ts`）、`pr_state`（`tasks.ts`），都经 `managePr()`       | 不出现                                   |
| 恢复到某个版本                         | 历史页                               | edit                                         | `task`                                                                            | 不出现                                   |
| 评论                                   | 发表、回复、编辑自己的评论           | comment                                      | `thread`、`reply`、`edit_comment`（`discussion.ts`）                              | 不出现                                   |
| 标为必须处理                           | 评论表单                             | comment，且有 review 或 merge                | `thread` 的 `required`（`discussion.ts`）                                         | 不出现                                   |
| 处理讨论                               | 讨论                                 | comment，且是发起者，或有 review，或有 merge | `resolve_thread`（`discussion.ts`）                                               | 不出现                                   |
| 批准、退回修改                         | 变更请求页                           | review，且不是作者、在该阶段的审核人范围内   | `review`（`governance.ts`）                                                       | 不出现                                   |
| 撤销阻塞意见                           | 变更请求页                           | manage 与 review                             | `dismiss`（`governance.ts`）                                                      | 不出现                                   |
| 合并到主干                             | 变更请求页                           | merge                                        | `merge`（`governance.ts`）                                                        | 不出现                                   |
| 成员与角色、邀请                       | 侧栏、路由、页面                     | manage                                       | `member`、`invite`、`revoke_invite`（`membership.ts`）                            | 菜单不出现；直达显示无权访问页           |
| 空间设置                               | 侧栏、路由、页面                     | manage                                       | `policy`（`membership.ts`）                                                       | 同上                                     |

- 表只管空间级权限。对象级条件（是不是分支所有者、是不是作者、阶段的审核人名单、变更请求的状态）仍在各页面里叠加判断，不进表。
- 表里的所需权限必须等于对应命令的授权要求，不得更宽（C08）。契约测试在引擎层做矩阵：对含 read 的全部 32 种权限组合，逐功能比对「纯函数判为可用」与「`execute()` 不以 `forbidden` 拒绝」，对象级条件用夹具满足。做法同 ADMIN-US-224 AC#7 的 `server/caller-grants.integration.spec.ts`。
- 登记完整性：表的每一行登记入口的 testid 与负例用例的标题。源码扫描（做法同 `domain-free.spec.ts`）核对 `client/` 里不再有读成员列表里的权限做显隐的代码；用例清单核对每个隐藏或停用的行都有同名负例。之后的故事新增入口时在表里加行，不加行则扫描失败。

**判定来源收敛（C08）**

- `useSpaceAccess()` 由 ADMIN-US-227 交付，只读当前空间库的授权快照。本故事在它的键清单 `spaceAccessKeys` 里增加按功能判定的键；三端对称性测试以键清单为准，随之覆盖。
- 收敛三处各自为政的判定：`client/pr-view.ts` 的 `has()`（读在线成员列表）；`client/chrome.ts` 的 `canManage()`（ADMIN-US-237 已把它改读授权快照，本故事并进功能权限表后删除）；`client/controller.ts` 的 `permits()` 里「团队库没打开时读成员列表」的分支（ADMIN-US-237 之后进入空间即开库，这个分支不再有调用场景）。`client/mount.ts`、`client/workspace-view.ts`、`client/history-view.ts` 里的 `controller.permits('edit')` 改为按功能判定。

**菜单**

- 空间菜单由 ADMIN-US-237 的路由清单（`client/space-directory.ts`）生成，三端 `buildWorkbenchMenu()` 各自保留（图标类型不同）。本故事给清单的每一项加上功能键；三端在把菜单交给 `AdminLayout` 之前调用同一个过滤函数（协作包导出，入参是清单与判定结果）去掉无权的项，空分组一并去掉。平台 `MenuNode` 不加字段。
- 命令面板的菜单来源读的就是交给外壳的这份菜单，过滤后自动一致。页签按访问过的地址持久化（`packages/rxdb-admin/src/tabs/tabs-store.ts`），菜单过滤不会关掉已打开的页签；点开后由路由的门显示无权访问页。
- 三端菜单一致性在单测层验证：三个应用的 `workbench-menu.spec.*` 调用协作包导出的同一份契约断言，对同一组权限比对产出的菜单标识集合。

**路由**

- 不用一次性的导航守卫，用包住路由内容的门：三端各一个同名的薄组件，挂在 ADMIN-US-237 的空间布局之内，按路由清单里该项的功能键、经 `useSpaceAccess()` 订阅判定；不满足时在内容区渲染说明页，地址不变。直达、刷新、从页签进入，以及角色中途变化（ADMIN-US-233 AC#2）走同一段代码。ADMIN-US-237 的「直达成员页被带回第一个页面」随之改为停在原地址并写明原因。
- 说明页复用 ADMIN-US-237 的不可进入页（`client/space-unavailable.ts`，标识 `space-unavailable`，原因在 `data-reason`），在它的四种原因之外增加两种：`missing-permission`（写明需要的角色与当前角色，给出回到该空间第一个页面的入口）与 `grants-unknown`（写明还没取到授权、联网后自动恢复）。237 的 `no-access`（非成员，不显示空间名）不变。
- 「需要的角色」由角色常量反推：持有所需权限的权限最少的预设角色名。自定义声明对不上单个角色时列出权限的用户词（查看权、编辑权、合并权等）。
- 门只决定呈现，不拦读取。安全边界仍是服务端对每条命令的重新授权与读取接口对成员关系的校验（C08）。

**声明所需权限（AC#6）**

- 落点：三端 `app.config.json` 增加一个可选键（建议名 `spaceAccess`），按「`<命名空间>/<实体名>`」或自定义菜单标识映射到所需权限数组；三端 `app-config.ts` 的 `AppConfig` 同步加类型。默认模板不声明任何项。
- 启动期校验：键指向不存在的实体或菜单标识、权限名不在六项之内时抛错，不静默忽略。校验函数由协作包导出，三端 `app-config.spec.ts` 用同一组正负例。
- 声明只作用于空间路由：实体菜单项、空间实体页的门、自定义页面的菜单与门。本机数据路由不读这份声明。
- 证据层：三端同名单测注入配置验证菜单与门，浏览器层不为此另构建一套产物。文档写进三端应用的 README 与页面扩展指南，原文写明「不是数据隔离」。
- 与 ADMIN-US-246 的关系：246 给实体增加「进空间 / 仅本机」的声明。它沿用本故事定下的落点，作为同一张声明表的另一列，不出现第二处登记。

**顶栏**

- 同步组的停用原因表已由 ADMIN-US-227 交付（`no-edit`、`grants-unknown`）。本故事把其中的权限判定改为查功能权限表的「推送」行，原因码与文案不变。
- 阶段 3 的顶栏还没有主动作，表里先不放这几行；ADMIN-US-261、ADMIN-US-262 接入时登记。

**三端对称**

- 表、判定函数、过滤函数、无权访问页、契约断言各一份，都在协作包。三端只有三样薄代码：绑定里多一个键、路由的门、菜单过滤的一次调用。门组件与绑定进 ADMIN-US-227 的三端对称性扫描。

**用例**

- 浏览器用例放 ADMIN-US-225 的三端外壳用例目录，用它的五个角色账号；自定义权限成员由用例以管理员会话调用改角色命令临时生成。负例用它的绕过界面助手：断言 403 与错误码 `forbidden`，并比对命令前后经读取投影读到的空间状态。
- `packages/collaboration/e2e/collaboration.spec.ts` 的「六项权限独立生效，指定审核人与并行人数门槛不能绕过」是 ADMIN-US-203 AC#7 的现有证据：按权限逐项显隐的部分迁到本故事的多账号用例，指定审核人与人数门槛的部分原样保留。

**需在 ADMIN-US-226 验证**

- 本故事没有自己的待验证假设。间接依赖 V1（三端实体页在路由子树里换绑到空间库）：结论改变空间路由的形态时，门组件的挂载点随 ADMIN-US-237 调整，表与判定不变。

## 实现文件

- `rxdb-admin-template/packages/collaboration/src/space-features.ts`（新增）—— 功能权限表、判定纯函数、菜单过滤函数、所需权限声明的校验
- `rxdb-admin-template/packages/collaboration/src/space-features.spec.ts`（新增）—— 判定与过滤的单测；登记完整性与「不再读成员列表」的源码扫描及负例夹具
- `rxdb-admin-template/packages/collaboration/src/server/space-features.contract.spec.ts`（新增）—— 表与引擎授权的 32 种权限组合矩阵比对
- `rxdb-admin-template/packages/collaboration/src/client/space-unavailable.ts`（由 ADMIN-US-237 新增）—— 不可进入页增加缺权限与授权未知两种原因
- `rxdb-admin-template/packages/collaboration/src/client/space-directory.ts`（由 ADMIN-US-237 新增）—— 路由清单的每一项增加功能键
- `rxdb-admin-template/packages/collaboration/src/client/pr-view.ts` —— `has()` 改为按功能判定
- `rxdb-admin-template/packages/collaboration/src/client/chrome.ts` —— `canManage()` 下线
- `rxdb-admin-template/packages/collaboration/src/client/controller.ts` —— `permits()` 去掉读成员列表的分支
- `rxdb-admin-template/packages/collaboration/src/client/mount.ts`、`workspace-view.ts`、`history-view.ts` —— `controller.permits('edit')` 改为按功能判定
- `rxdb-admin-template/packages/collaboration/src/client/sync-reasons.ts`（由 ADMIN-US-227 新增）—— 推送的权限判定改查功能权限表
- `rxdb-admin-template/packages/collaboration/src/index.ts` —— 导出表、判定、过滤函数与契约断言
- `rxdb-admin-template/packages/collaboration/src/messages.ts` —— 无权访问页与各原因的中英文词条
- `rxdb-admin-template/apps/react/src/app/shell/workbench-menu.tsx`、`rxdb-admin-template/apps/angular/src/app/shell/workbench-menu.ts`、`rxdb-admin-template/apps/vue/src/app/shell/workbench-menu.ts` —— 空间菜单经过滤函数再交给外壳
- `rxdb-admin-template/apps/react/src/app/shell/workbench-menu.spec.tsx`、`rxdb-admin-template/apps/angular/src/app/shell/workbench-menu.spec.ts`、`rxdb-admin-template/apps/vue/src/app/shell/workbench-menu.spec.ts` —— 三端同一份菜单标识契约断言
- `rxdb-admin-template/apps/react/src/app/shell/`、`rxdb-admin-template/apps/angular/src/app/shell/`、`rxdb-admin-template/apps/vue/src/app/shell/` —— 绑定增加按功能判定的键；各新增一个路由的门组件及其单测（新增）
- `rxdb-admin-template/apps/react/src/app/router.tsx`、`rxdb-admin-template/apps/angular/src/app/app.routes.ts`、`rxdb-admin-template/apps/vue/src/app/router.ts` —— 空间路由包上门
- `rxdb-admin-template/apps/react/app.config.json`、`rxdb-admin-template/apps/angular/app.config.json`、`rxdb-admin-template/apps/vue/app.config.json` —— 可选的所需权限声明（默认不声明）
- `rxdb-admin-template/apps/react/src/app/app-config.ts`、`rxdb-admin-template/apps/angular/src/app/app-config.ts`、`rxdb-admin-template/apps/vue/src/app/app-config.ts` —— `AppConfig` 增加声明的类型与启动期校验；各自的 `app-config.spec.ts` 加同一组正负例
- `rxdb-admin-template/apps/react/README.md`、`rxdb-admin-template/apps/angular/README.md`、`rxdb-admin-template/apps/vue/README.md` —— 声明所需权限的步骤与「不是数据隔离」的说明
- `rxdb-admin-template/requirements/plans/custom-pages-navigation.md` —— 页面扩展指南增加声明所需权限的一步
- `rxdb-admin-template/packages/collaboration/e2e/collaboration.spec.ts` —— 「六项权限独立生效…」里按权限逐项显隐的部分迁出
- `rxdb-admin-template/packages/collaboration/e2e/shell/`（由 ADMIN-US-225 新增的目录）—— 六个账号的按角色显隐用例与绕过界面负例（新增）

## References

- [同步、空间与分支体验重做：方案与实施计划](../../plans/sync-workbench-redesign-tasks.md)
- [协作共享契约](../../collaboration-contract.md)：C08（授权来源、功能权限表、界面层不是安全边界）
- [决策 D-14～D-24](../../decisions.md#d-14单一数据通道)：D-18
- [ADMIN-EPIC-007](../../epics/ADMIN-EPIC-007.md)
- 前置：[ADMIN-US-241 角色预设与成员管理](ADMIN-US-241-role-presets-member-management.md)
- 前置：[ADMIN-US-237 空间切换器、空间路由与上下文恢复](ADMIN-US-237-space-switcher-routes-restore.md)
- 前置：[ADMIN-US-224 团队库接入标准 Supabase 适配器：身份核对、成员授权快照与按权限显隐](ADMIN-US-224-team-database-standard-grants.md)
- 绑定、停用原因表与对称性测试：[ADMIN-US-227 同步工作台内核、三端同名绑定与顶栏同步组](ADMIN-US-227-sync-workbench-kernel-bindings-header.md)
- 角色账号与绕过界面助手：[ADMIN-US-225 三端全栈验收基座、角色预置账号与旧验收证据连续性](ADMIN-US-225-fullstack-acceptance-base-evidence-continuity.md)
- 入口所在的页面：[ADMIN-US-238 团队空间的实体页](ADMIN-US-238-team-space-entity-pages.md)、[ADMIN-US-249 工作分支：保存即有分支与顶栏分支芯片](ADMIN-US-249-working-branch-and-branch-chip.md)
- 同阶段：[ADMIN-US-233 权限变化的即时反馈](ADMIN-US-233-permission-change-feedback.md)、[ADMIN-US-243 空间设置：主干保护与审批阶段配置](ADMIN-US-243-space-settings-protection-stages.md)
- 之后登记入口的故事：[ADMIN-US-253 分支管理：列表、改名、归档、恢复与删除](ADMIN-US-253-branch-management.md)、[ADMIN-US-261 直接推送到主干](ADMIN-US-261-direct-push-to-main.md)、[ADMIN-US-262 一步送审与请求合并](ADMIN-US-262-one-step-submit-request-merge.md)、[ADMIN-US-263 审核一屏完成：合并条件清单、批准并合并与自动合并](ADMIN-US-263-single-screen-review-merge-checklist.md)
- 相关：[ADMIN-US-246 实体接入空间：声明、启动期校验与数据模式升级](ADMIN-US-246-entity-space-declaration-schema-rollout.md)、[ADMIN-US-226 阶段 0 技术验证与平台缺口立项](ADMIN-US-226-tech-validation-platform-gap-stories.md)
- 旧故事：[ADMIN-US-203 团队操作权限与服务端隔离](ADMIN-US-203-permission-server-isolation.md)（AC#7 由本故事接替）、[ADMIN-US-102 自定义页面与导航扩展路径](../domain/ADMIN-US-102-custom-pages-navigation.md)（原 AC 继续成立，增加声明所需权限）
- 平台能力：[US-029 按作用域的成员写权限：实体声明作用域与所需权限，本地写入口快速拒绝，三端按行显隐入口](../../../../requirements/stories/core/US-029-rbac-owner-role-permission.md)
- 平台能力：[US-039 整库一个作用域：库里每一行都属于同一个团队时，实体不带作用域列也能按授权快照判定写入、三端按权限显隐](../../../../requirements/stories/core/US-039-instance-access-scope.md)
- 平台能力：[US-238 Supabase 适配器只接身份与授权：不走日志同步的库不订阅变更频道、不探日志表，服务端只需授权函数](../../../../requirements/stories/adapter/US-238-supabase-adapter-identity-grants-only.md)
