---
id: ADMIN-US-245
title: 邀请：按角色、落地卡片一键加入
status: Backlog
priority: Medium
epic: ADMIN-EPIC-007
created: 2026-11-29
updated: 2026-11-29
tags: [admin, space, invitation, role, security, collaboration]
dependsOn: [ADMIN-US-241, ADMIN-US-202]
capabilities: []
---

# 用户故事：邀请：按角色、落地卡片一键加入

## 作为/我想要/以便

**作为** 要拉同事进空间的管理员，以及收到邀请链接的人
**我想要** 邀请时选一个角色；对方打开链接就看到是哪个空间、谁邀请的、会得到什么角色，点一下加入或拒绝
**以便** 管理员不用逐项勾权限，受邀人不用到处找「接受」按钮，也不会在不知情的情况下加入

## 背景

- 交付阶段：阶段 3，顺序与出口见[计划](../../plans/sync-workbench-redesign-tasks.md#分阶段交付)；归属 [ADMIN-EPIC-007](../../epics/ADMIN-EPIC-007.md)。阶段 3 的出口「新账号不经运维完成创建空间 → 邀请 → 对方加入」的后两步在本故事，第一步在 [ADMIN-US-244](ADMIN-US-244-self-serve-team-space-lifecycle.md)。
- 现状（发邀请）：管理员在「邀请成员」里填邮箱并勾六项权限，默认勾查看、编辑与提交、评论（协作包 `rxdb-admin-template/packages/collaboration/src/` 下的 `client/admin-view.ts`，本节其余路径同此前缀）。创建后的结果框只有「复制链接」。链接由 `client/invitation-link.ts` 的 `createInvitationLink()` 以管理员当时所在页面的地址为底，把空间标识、邀请标识与一次性令牌写进片段 `#join=…`；服务端只存令牌摘要，明文只在这个结果框里出现一次。邀请记录表按权限徽标显示，可重发、可撤销。
- 现状（接受）：受邀人要先进协作页的选择团队页，在「接受团队邀请」里确认已预填的链接再点「接受邀请」（`client/team-picker.ts`）。点之前看不到空间名、邀请人与将获得的权限：受邀人还不是成员，读不到工作区投影；邀请投影 `admin_invitations` 只对管理员可见（迁移 `202611170004_supabase_native.sql`）。没有拒绝；邀请只有待接受、已撤销、已接受三种状态（`model.ts` 的 `Invitation`，表上有同样的检查约束）。
- 现状（两处缺陷）：未登录打开链接时，三端应用的门禁（`rxdb-admin-template/apps/{react,angular,vue}/src/app/shell/auth-gate.ts` 的 `loginUrl()`）把含片段的原地址整体编码进登录页的 `redirect` 查询参数，令牌因此出现在登录页地址的查询串里，刷新登录页就会进入请求行。登录页的「已识别邀请链接」提示实际不出现：`carriesInvitation()` 只认绝对地址，三端登录页传给它的是站内相对路径。
- 为什么要变：计划的待确认决策第 12 项按「落地卡片一键加入或拒绝」写成；契约 C01 的修订③规定邀请按角色发出、匹配邮箱的登录用户先看后点、拒绝与接受按同一事务顺序裁决，C10 规定受邀默认角色随主干保护给出（见[共享契约的下一版规则](../../collaboration-contract.md#下一版规则)与 [D-18](../../decisions.md)）。接受邀请的服务端事务语义不变。
- 承接的旧验收：ADMIN-US-202 AC#1（拟授权限的界面呈现改为角色）。ADMIN-US-202 AC#4～AC#9 保留，其中 AC#6 的原子接受语义由本故事 AC#4 重申，AC#7 的错误账号不消耗邀请由 AC#5 重申并收紧到「不显示空间信息」。旧故事保持 Done 留档，本故事交付时在对应旧 AC 旁注明接替关系。

## 范围边界

### In Scope

- 邀请时选角色：五个角色各带一句说明；默认角色随主干保护给出，可改；超出邀请人自己权限的角色不可选并写明原因
- 邀请落地页与落地卡片：空间名、邀请人、角色、有效期；「加入」与「拒绝」
- 未登录打开链接：登录后回到落地卡片；令牌全程只在地址片段里
- 拒绝：邀请作废，通知管理员，邀请记录显示已拒绝并可重发
- 结果框的「复制链接」与「复制邀请文案」
- 邀请记录按角色显示，保留重发与撤销
- 卡片对过期、已撤销、旧链接、邀请人失权、已是成员、空间已归档、离线各有明确呈现
- 安全负例：不匹配账号看不到空间信息、非管理员不能邀请或读邀请记录、超范围与非预设的权限集合被拒

### Out of Scope

- 系统代发邀请邮件：不在本轮；命令入口不接 SMTP（计划「已考虑并否决的做法」）
- 公开加入链接、不绑定邮箱的邀请、批量导入成员：不在本轮
- 访客与匿名身份：不引入（契约 C08）
- 角色常量、成员表里改角色与「自定义」权限：[ADMIN-US-241](ADMIN-US-241-role-presets-member-management.md)；邀请只接受五个预设角色，要自定义组合在加入后到成员表调整
- 成员页的显隐与无权访问页：[ADMIN-US-242](ADMIN-US-242-role-based-visibility.md)
- 空间切换器及其底部「接受邀请…」入口的位置：[ADMIN-US-237](ADMIN-US-237-space-switcher-routes-restore.md)；本故事提供该入口打开后的粘贴框与落地卡片
- 没有空间时的引导页：[ADMIN-US-240](ADMIN-US-240-first-use-guidance-empty-states.md)
- 通知进入顶栏铃铛：[ADMIN-US-265](ADMIN-US-265-review-inbox-notifications-presence-in-shell.md)；非变更请求类通知的存储扩展由 [ADMIN-US-233](ADMIN-US-233-permission-change-feedback.md) 落地，本故事只增加「邀请被拒绝」一类
- 加入之后的首次载入与进度：[ADMIN-US-239](ADMIN-US-239-first-load-offline-import-local.md)
- 成员主动退出与重新加入前的本机副本锁定：[ADMIN-US-244](ADMIN-US-244-self-serve-team-space-lifecycle.md)、[ADMIN-US-233](ADMIN-US-233-permission-change-feedback.md)
- 邀请有效期可配置：不在本轮，保持 7 天上限

### 前置的平台能力

- 不依赖平台新能力。平台的成员邀请能力（[US-239](../../../../requirements/stories/adapter/US-239-supabase-team-membership-realtime.md)）仍是 Backlog，继续用产品私有的协作服务端。

## 验收标准

| #   | 前置条件                                                                                                                      | 操作                                                                                                                                                                                             | 预期结果                                                                                                                                                                                                                                                                                                                    | 状态 |
| --- | ----------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| 1   | 甲是两个空间的管理员：一个主干保护为直接推送，一个为需要审核；在线                                                            | 在两个空间的成员页各点「邀请成员」，查看默认角色；在直接推送空间填乙的邮箱、把角色改为审核者后创建                                                                                               | 默认角色在直接推送空间是合并者，在需要审核空间是编辑者；五个角色各带一句说明，可改。创建后结果框显示一次性链接与 7 天有效期，提供「复制链接」与「复制邀请文案」；文案含邀请人、空间名、角色、有效期与须用受邀邮箱登录。邀请记录新增一行：乙的邮箱、角色审核者、状态待接受。审计有一条创建邀请并写明角色，不含受邀邮箱与令牌 | ⬜   |
| 2   | 乙未登录；甲的成员页开着                                                                                                      | 乙打开邀请链接，用受邀邮箱登录，在落地卡片点「加入」                                                                                                                                             | 登录页提示已识别邀请。登录后回到落地卡片，显示空间名、邀请人、角色及其一句说明、有效期。点加入后乙进入该空间，切换器出现它与乙的角色，地址栏不再带令牌。甲不刷新，成员表新增乙，邀请记录变为已接受。从打开链接到加入，令牌只出现在地址的片段里，没有出现在任何请求的地址或查询参数里                                        | ⬜   |
| 3   | 乙已用受邀邮箱登录并打开落地卡片；空间有两名管理员                                                                            | 乙点「拒绝」并确认；之后再打开同一链接                                                                                                                                                           | 邀请作废，卡片显示已拒绝，不建立成员关系，乙的切换器里没有该空间。再次打开时卡片写明已拒绝，没有加入入口。两名管理员各收到一条通知，写明哪份邀请被拒绝；邀请记录显示已拒绝并可重发。审计有一条拒绝邀请，不含邮箱                                                                                                            | ⬜   |
| 4   | 分两个场景：发出邀请后邀请人被改为编辑者或被移出空间；邀请人的权限已不再包含所邀角色里的某一项                                | 受邀人用受邀邮箱打开落地卡片并点「加入」；另一种时序是卡片已经打开之后邀请人才失去授权，受邀人再点「加入」                                                                                       | 打开时卡片即写明这份邀请已失效、请联系空间管理员重新邀请，加入停用。卡片打开之后才失效的，点加入被整笔拒绝并说明。两种时序都不建立成员关系，邀请不被消耗，管理员重发后新链接可用                                                                                                                                            | ⬜   |
| 5   | 分两个场景：丙用另一个邮箱的账号登录；链接里的令牌或邀请标识被改动                                                            | 打开邀请链接；丙再点「换用其他账号」并用受邀邮箱登录                                                                                                                                             | 两个场景的卡片都不显示空间名、邀请人、角色与受邀邮箱，只写明邀请无效或不属于当前登录的邮箱；邀请不被消耗，丙没有成为成员。换用受邀邮箱登录后回到同一张卡片，显示完整内容并可加入                                                                                                                                            | ⬜   |
| 6   | 分三个场景：乙已经加入后再次打开同一链接；乙在两个标签页打开同一份待接受的邀请；乙已是编辑者，又收到一份角色为合并者的新邀请  | 打开链接并按卡片操作；第二个场景在两个标签页先后点「加入」                                                                                                                                       | 第一个场景：卡片写明已是成员并提供进入空间，不重复加入。第二个场景：两个标签页都进入空间，成员关系只有一条。第三个场景：卡片写明当前角色是编辑者、这份邀请不会改变角色，进入空间后角色仍是编辑者                                                                                                                            | ⬜   |
| 7   | 分五个场景：邀请已过期；邀请已被管理员撤销；管理员重发后乙打开旧链接；空间已归档；设备离线                                    | 乙用受邀邮箱登录后打开链接；撤销场景另让管理员的撤销与乙的加入同时发出                                                                                                                           | 过期、撤销与已归档：卡片分别写明原因，没有加入入口。旧链接：按无效处理，新链接可以加入。离线：卡片写明查看邀请需要联网，不消耗邀请，联网后不用刷新即显示内容；管理员一侧的邀请、重发与撤销入口离线时停用并写明原因。撤销与加入同时发出时只有一个结果：加入先完成则成员关系保留，撤销先完成则加入被拒                        | ⬜   |
| 8   | ADMIN-US-225 预置的角色账号；一份发给乙的待接受邀请；管理员丁的权限是自定义组合：查看、编辑、评论、审核与成员管理，没有合并权 | 以有效会话绕过界面直接请求：编辑者调用创建邀请与撤销邀请；丁邀请合并者；管理员发出权限集合不等于任何角色的邀请；丙（邮箱不匹配）调用加入、拒绝与邀请预览；非管理员读邀请记录；未登录调用邀请预览 | 全部被拒或返回空，成员、邀请状态与审计无变化。预览对丙与未登录者不返回空间名、邀请人、角色与受邀邮箱。丙的拒绝请求不使邀请作废。界面上丁的角色下拉里合并者与管理员不可选，并写明不能授予自己没有的权限                                                                                                                      | ⬜   |
| 9   | 三端（Angular / React / Vue）；ADMIN-US-225 预置的角色账号                                                                    | 运行同一份用例：按角色邀请、未登录到加入、拒绝、错误账号、已是成员、过期与重发                                                                                                                   | 结果、文案与 testid 一致                                                                                                                                                                                                                                                                                                    | ⬜   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据：尚未实现。交付时按 AC 编号补测试文件与复验命令，三端各有同层证据。

## 技术笔记

未带前缀的路径相对协作包源码 `rxdb-admin-template/packages/collaboration/src/`；以 `rxdb-admin-template/` 开头的是仓库根路径。

- **要新增的服务端面，共三处**：一个只读的邀请预览函数、一条拒绝命令、邀请状态增加「已拒绝」。接受邀请的命令与事务不改。
- **邀请预览函数**（新迁移）。受邀人不是成员，今天没有任何读面能给出空间名与邀请人。新增一个定义者读取函数，只授给 authenticated：入参是空间与应用标识、邀请标识与令牌摘要；只有摘要与邀请的 `token_hash` 相同、且调用者在 `auth.users` 里的邮箱已验证并与邀请邮箱相同时，才返回空间名、邀请人邮箱、权限集合、有效期、状态（待接受、已过期、已撤销、已拒绝、已接受）、邀请人是否仍有权发出这份邀请、空间是否已归档、调用者是否已是成员及其当前权限。其余情形一律返回空，不区分「空间不存在、邀请不存在、令牌不对、邮箱不匹配、邮箱未验证」。读 `auth.users` 的做法与 `public.rxdb_caller_grants()` 相同（迁移 `202611290001_rxdb_caller_grants.sql`）。它是第一个对非成员开放的读面，纳入阶段 3 的安全评审，与 ADMIN-US-244 同批。
- **令牌不离开浏览器，除了加入与拒绝两条命令**。预览传的是令牌摘要：浏览器用 WebCrypto 算 SHA-256 的十六进制小写，与 `server/encoding.ts` 的 `sha256Hex()` 同一种写法；摘要不能用来加入（加入要明文，由命令入口再求摘要）。预览经 `read-source.ts` 的 `call()` 走 PostgREST 的 POST，参数在请求体里。
- **令牌不进查询参数**。三端应用 `rxdb-admin-template/apps/{react,angular,vue}/src/app/shell/auth-gate.ts` 的 `loginUrl()` 今天把片段编码进 `redirect`。改为：`redirect` 只带路径与查询，邀请片段原样留在登录页地址的片段里，登录成功后整页载入目标地址时再接回去。`client/invitation-link.ts` 的 `carriesInvitation()` 改为同时接受站内相对路径，登录页的「已识别邀请」提示才会出现。加入、拒绝或离开卡片后用 `history.replaceState` 去掉片段（`client/mount.ts` 的接受流程已有这一步）。
- **落地页**。新增外壳内、空间路由之外的 `/join`，三端各登记同名路由，页面只做宿主；卡片是协作包的一份原生 DOM。`createInvitationLink()` 改为以 `/join` 为底，不再用管理员当时所在页面的地址。升级前发出的链接指向旧协作页地址，最长还有 7 天有效：ADMIN-US-237 的 `/collaboration` 重定向在片段带邀请时转到 `/join` 并保留片段。切换器底部的「接受邀请…」打开一个粘贴框，解析成功后进入同一张卡片。
- **卡片的状态判定只信预览的返回，裁决只信命令**。卡片据预览显示「可加入、已失效、已过期、已撤销、已拒绝、已是成员、空间已归档、无效或不属于当前邮箱」；点加入后由 `server/membership.ts` 的 `accept()` 在事务里重新校验身份、状态、有效期与邀请人当下的授权（现有逻辑，不改），卡片显示命令的结果。预览与命令之间的变化由命令兜住（AC#4 的第二种时序、AC#7 的并发）。
- **拒绝命令**。与接受同样要求认证服务确认的邮箱与令牌匹配：`server/handler.ts` 对它同样先求令牌摘要、再走 `identities.confirm()`。只对待接受且未过期的邀请生效，状态改为已拒绝；加入 `server/scope.ts` 的 `exclusive`，与接受、撤销、重发按提交顺序裁决（C01）。已拒绝的邀请可以重发（`invite()` 今天只禁止重发已接受的）。表 `admin_private.invitations` 的状态检查约束加上已拒绝。
- **拒绝者不是成员，有两处要绕开现有假设**。`server/engine.ts` 的 `plan()` 与 `execute()` 今天只对 `accept_invite` 免去「先有 read」的检查，拒绝命令同样免去。`receipt()` 对任何重放都要求 read，拒绝的重放不能走它：同一人对已拒绝的邀请再次拒绝，按邀请状态返回原结果。客户端不预读回执，做法同 `client/controller.ts` 对 `accept_invite` 的处理。
- **邀请只接受预设角色**。`invite()` 今天只校验「含 read、每一项邀请人自己都有」。增加一条：权限集合必须等于五个预设之一（ADMIN-US-227 新增的 `roles.ts`）。升级前已发出的自定义组合邀请在有效期内照常可接受，邀请记录里显示「自定义」；重发时须改选一个角色。
- **默认角色**。由当前审批策略的阶段数得出：零个阶段（直接推送）为合并者，否则为编辑者（C10）。邀请人自己没有的权限所在的角色在下拉里停用并写明原因；服务端的「超出可授予范围」校验不变。
- **拒绝的通知**。给当时全部有效的管理员各写一条，类别为「邀请被拒绝」，详情只有邀请标识；管理员在邀请记录里按标识看到邮箱。存储用 ADMIN-US-233 落地的通知扩展（通知表 `pr_id` 可空、带类别与详情）；两条故事谁先合入谁带这条迁移，后者只加类别。审计详情沿用 `engine.ts` 的 `auditExcluded`，不含邮箱与令牌摘要。
- **邀请文案**。按当前界面语言由词条生成，内容为邀请人、空间名、角色名、链接、有效期与「须用受邀邮箱登录」；令牌只出现在链接的片段里。剪贴板不可用时沿用现有做法：选中文本并提示手动复制。明文链接只在创建或重发后的结果框里出现一次，邀请记录不能再次显示旧链接。
- **已是成员**。预览返回当前权限，卡片写明当前角色与「这份邀请不会改变角色」。点进入空间时仍发接受命令：`accept()` 对有效成员不改权限、只把邀请记为已接受（C01「已有成员接受邀请不隐式提升权限」）。
- **加入前的拦截**。`client/controller.ts` 的 `acceptInvitation()` 先调 `assertSaved()`：当前页面有未保存输入时先拦下，不会出现邀请已消耗却切不过去。保留。
- **三端对称**。卡片、粘贴框、邀请表单与结果框都是协作包的一份原生 DOM；三端只登记 `/join` 路由并响应「已加入」事件跳进空间。testid 登记进 ADMIN-US-227 的契约，文案进 `messages.ts` 的词条目录。
- 用例迁移：`rxdb-admin-template/packages/collaboration/e2e/collaboration.spec.ts` 里「错误账号不能消费邀请；验证码不可重复登录」按 AC#5 改写，其余用例里的接受邀请步骤改走落地卡片。

## 实现文件

- `rxdb-admin-template/supabase/migrations/` —— 新增一条迁移（新增）：邀请预览读取函数及其授权、邀请状态约束加「已拒绝」
- `rxdb-admin-template/deploy/migrations.json` —— 登记新迁移的回滚说明
- `rxdb-admin-template/packages/collaboration/src/server/membership.ts` —— `invite()` 校验权限集合等于预设角色；新增拒绝命令
- `rxdb-admin-template/packages/collaboration/src/server/engine.ts` —— 拒绝命令免去成员读权限检查，重放按邀请状态返回
- `rxdb-admin-template/packages/collaboration/src/server/handler.ts` —— 拒绝命令与接受一样求令牌摘要并走 `identities.confirm()`
- `rxdb-admin-template/packages/collaboration/src/server/input.ts` —— 拒绝命令的字段规则
- `rxdb-admin-template/packages/collaboration/src/server/scope.ts` —— 拒绝命令加入治理行排他锁与邀请行加载
- `rxdb-admin-template/packages/collaboration/src/server/pg-workspace.ts` —— 邀请行读写新状态
- `rxdb-admin-template/packages/collaboration/src/model.ts` —— `Invitation` 的状态加已拒绝；`Command` 加拒绝命令
- `rxdb-admin-template/packages/collaboration/src/reader.ts` —— 读取邀请预览
- `rxdb-admin-template/packages/collaboration/src/client/invitation-link.ts` —— 链接以 `/join` 为底；`carriesInvitation()` 接受站内相对路径
- `rxdb-admin-template/packages/collaboration/src/client/invitation-card.ts`（新增）—— 落地卡片与粘贴框的原生 DOM、各状态的呈现
- `rxdb-admin-template/packages/collaboration/src/client/admin-view.ts` —— 邀请表单改为角色下拉与默认角色；结果框加「复制邀请文案」；邀请记录按角色显示并增加已拒绝
- `rxdb-admin-template/packages/collaboration/src/client/team-picker.ts` —— 移除「接受团队邀请」表单与对话框
- `rxdb-admin-template/packages/collaboration/src/client/controller.ts` —— 增加预览与拒绝；`acceptInvitation()` 保留未保存输入的拦截
- `rxdb-admin-template/packages/collaboration/src/client/mount.ts` —— 接受流程移到落地卡片
- `rxdb-admin-template/packages/collaboration/src/client/notifications-view.ts` —— 渲染「邀请被拒绝」通知
- `rxdb-admin-template/packages/collaboration/src/messages.ts` —— 角色说明、卡片各状态、邀请文案与通知的词条
- `rxdb-admin-template/apps/react/src/app/shell/auth-gate.ts`、`rxdb-admin-template/apps/angular/src/app/shell/auth-gate.ts`、`rxdb-admin-template/apps/vue/src/app/shell/auth-gate.ts` —— `loginUrl()` 不再把片段编码进查询参数
- `rxdb-admin-template/apps/react/src/app/pages/login-page.tsx`、`rxdb-admin-template/apps/angular/src/app/pages/login-page.ts`、`rxdb-admin-template/apps/vue/src/app/pages/login-page.vue` —— 登录成功后把邀请片段接回目标地址
- `rxdb-admin-template/apps/react/src/app/router.tsx`、`rxdb-admin-template/apps/angular/src/app/app.routes.ts`、`rxdb-admin-template/apps/vue/src/app/router.ts` —— 登记 `/join` 路由
- `rxdb-admin-template/packages/collaboration/src/server/engine.spec.ts` —— 预设角色校验、拒绝的各状态与并发顺序、拒绝的重放
- `rxdb-admin-template/packages/collaboration/src/server/read-projections.integration.spec.ts` —— 预览函数：匹配者得到内容，不匹配、未验证、未登录与令牌不对都得到空
- `rxdb-admin-template/packages/collaboration/src/server/repository.integration.spec.ts` —— 拒绝与接受、撤销、重发的并发裁决
- `rxdb-admin-template/packages/collaboration/src/client/invitation-link.spec.ts` —— 新的链接底址与相对路径识别
- `rxdb-admin-template/packages/collaboration/e2e/collaboration.spec.ts` —— 三端的邀请、落地卡片、拒绝与负例；断言令牌不出现在任何请求地址里

## References

- [同步、空间与分支体验重做：方案与实施计划](../../plans/sync-workbench-redesign-tasks.md)（待确认决策第 8 项、第 12 项）
- [协作共享契约](../../collaboration-contract.md)：C01「邀请消费」及其修订③、C08「角色与权限」、C10「个人空间与默认值」
- [决策 D-14～D-24](../../decisions.md#d-14单一数据通道)：D-18；D-06 第 7 条的「邀请绑定已验证邮箱并原子消费」保持不变
- [ADMIN-EPIC-007](../../epics/ADMIN-EPIC-007.md)
- 前置：[ADMIN-US-241 角色预设与成员管理](ADMIN-US-241-role-presets-member-management.md)（角色常量与一句说明）
- 前置：[ADMIN-US-202 团队邀请、成员与工作区选择](ADMIN-US-202-team-membership-workspace.md)（AC#1 的呈现由本故事接替；AC#4～AC#9 保留）
- 同阶段：[ADMIN-US-244 自助创建团队空间与空间生命周期](ADMIN-US-244-self-serve-team-space-lifecycle.md)（创建后的邀请入口、归档期间不能加入、同批安全评审）、[ADMIN-US-233 权限变化的即时反馈](ADMIN-US-233-permission-change-feedback.md)（通知的存储扩展）、[ADMIN-US-243 空间设置：主干保护与审批阶段配置](ADMIN-US-243-space-settings-protection-stages.md)（主干保护三档）、[ADMIN-US-242 按角色显隐：菜单、路由、顶栏与页面入口同一口径](ADMIN-US-242-role-based-visibility.md)
- 前序阶段：[ADMIN-US-237 空间切换器、空间路由与上下文恢复](ADMIN-US-237-space-switcher-routes-restore.md)（切换器入口、旧地址重定向）、[ADMIN-US-227 同步工作台内核、三端同名绑定与顶栏同步组](ADMIN-US-227-sync-workbench-kernel-bindings-header.md)（角色常量文件、testid 契约）、[ADMIN-US-225 三端全栈验收基座、角色预置账号与旧验收证据连续性](ADMIN-US-225-fullstack-acceptance-base-evidence-continuity.md)
- 后续：[ADMIN-US-265 变更请求收件箱、通知与在线成员进入外壳](ADMIN-US-265-review-inbox-notifications-presence-in-shell.md)（铃铛）、[ADMIN-US-259 空间审计日志](ADMIN-US-259-space-audit-log.md)（邀请事件的可读文案）
- 旧故事：[ADMIN-US-201 Supabase 邮箱验证码登录与会话恢复](ADMIN-US-201-supabase-email-otp-session.md)（登录后回到原地址）
- 旧故事：[ADMIN-US-203 团队操作权限与服务端隔离](ADMIN-US-203-permission-server-isolation.md)（服务端逐命令授权）
- 旧故事：[ADMIN-US-219 协作读取、实时与身份校验改用 Supabase 原生能力](ADMIN-US-219-supabase-native-read-realtime.md)（只读投影的可见范围）
