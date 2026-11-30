---
id: ADMIN-US-245
title: 邀请：按角色、落地卡片一键加入
status: Backlog
priority: Medium
epic: ADMIN-EPIC-007
created: 2026-11-29
updated: 2026-11-29
tags: [admin, space, invitation, role, security, collaboration]
dependsOn: [ADMIN-US-202, ADMIN-US-233, ADMIN-US-237, ADMIN-US-241, ADMIN-US-244]
capabilities: []
---

# 用户故事：邀请：按角色、落地卡片一键加入

## 作为/我想要/以便

**作为** 要拉同事进空间的管理员，以及收到邀请链接的人
**我想要** 邀请时选一个角色；对方打开链接就看到是哪个空间、谁邀请的、会得到什么角色，点一下加入或拒绝
**以便** 管理员不用逐项勾权限，受邀人不用到处找「接受」按钮，也不会在不知情的情况下加入

## 背景

- 交付阶段：阶段 3，顺序与出口见[计划](../../plans/sync-workbench-redesign-tasks.md#分阶段交付)；归属 [ADMIN-EPIC-007](../../epics/ADMIN-EPIC-007.md)。阶段 3 的出口「新账号不经运维完成创建空间 → 邀请 → 对方加入」的后两步在本故事，第一步在 [ADMIN-US-244](ADMIN-US-244-self-serve-team-space-lifecycle.md)。
- 现状（发邀请）：管理员在「邀请成员」里填邮箱并勾六项权限，默认勾查看、编辑与提交、评论（协作包 `rxdb-admin-template/packages/collaboration/src/` 下的 `client/admin-view.ts`，本节其余路径同此前缀）。创建后的结果框只有「复制链接」。链接由 `client/invitation-link.ts` 的 `createInvitationLink()` 以管理员当时所在页面的地址为底（[ADMIN-US-237](ADMIN-US-237-space-switcher-routes-restore.md) 在阶段 1 把基地址改为空间列表页 `/s`），把空间标识、邀请标识与一次性令牌写进片段 `#join=…`；服务端只存令牌摘要，明文只在这个结果框里出现一次。邀请记录表按权限徽标显示，可重发、可撤销。
- 现状（接受）：受邀人要先进协作页的选择团队页，在「接受团队邀请」里确认已预填的链接再点「接受邀请」（`client/team-picker.ts`；ADMIN-US-237 把这张表单原样搬到空间列表页）。点之前看不到空间名、邀请人与将获得的权限：受邀人还不是成员，读不到工作区投影；邀请投影 `admin_invitations` 只对管理员可见（迁移 `202611170004_supabase_native.sql`）。没有拒绝；邀请只有待接受、已撤销、已接受三种状态（`model.ts` 的 `Invitation`，表上有同样的检查约束）。
- 现状（三处缺陷）：未登录打开链接时，三端应用的门禁（`rxdb-admin-template/apps/{react,angular,vue}/src/app/shell/auth-gate.ts` 的 `loginUrl()`）把含片段的原地址整体编码进登录页的 `redirect` 查询参数，令牌因此出现在登录页地址的查询串里，刷新登录页就会进入请求行。登录页的「已识别邀请链接」提示实际不出现：`carriesInvitation()` 只认绝对地址，三端登录页传给它的是站内相对路径。创建与接受邀请的请求体带明文令牌，`client/controller.ts` 的 `executeCommand()` 把整条请求写进 `sessionStorage` 的待确认槽，结果不确定时令牌一直留在本机。
- 为什么要变：计划「待产品负责人确认的决策」的「实施口径 · 空间、路由与成员」一组按「落地卡片一键加入或拒绝」写成；契约 C01 的修订③规定邀请按角色发出、匹配邮箱的登录用户先看后点、拒绝与接受按同一事务顺序裁决，C10 规定受邀默认角色随主干保护给出（见[共享契约的下一版规则](../../collaboration-contract.md#下一版规则)与[决策](../../decisions.md) D-18）。D-21 要求邀请预览读取函数（第一个对非成员开放的读面）与 ADMIN-US-244 的建空间函数同批通过独立安全评审；同样对非成员开放、免去「先有 read」检查的拒绝命令一并纳入这次评审，即「预览函数与拒绝命令」。接受邀请的服务端事务语义不变。
- 承接的旧验收：ADMIN-US-202 AC#1（拟授权限的界面呈现改为角色）。ADMIN-US-202 AC#4～AC#9 保留，其中 AC#6 的原子接受语义由本故事 AC#4 重申，AC#7 的错误账号不消耗邀请由 AC#5 重申并收紧到「不显示空间信息」。旧故事保持 Done 留档，本故事交付时在对应旧 AC 旁注明接替关系。

## 范围边界

### In Scope

- 邀请时选角色：五个角色各带一句说明；默认角色随主干保护给出，可改；超出邀请人自己权限的角色不可选并写明原因；从 ADMIN-US-244 创建结果提示的「邀请成员」打开时焦点落在角色下拉上
- 落地卡片（在空间列表页上，取代预填的接受表单）：空间名、邀请人、角色、有效期；「加入」与「拒绝」
- 未登录打开链接：登录后回到落地卡片；明文令牌全程只在地址片段、内存与加入或拒绝命令的请求体里，不进任何请求地址，也不进本机存储（含结果不确定时）
- 拒绝：邀请作废，通知管理员，邀请记录显示已拒绝并可重发
- 结果框的「复制链接」与「复制邀请文案」
- 邀请记录按角色显示，保留重发与撤销
- 卡片对可加入、已过期、已失效（已撤销、邀请人失权、已被使用三者不区分）、已拒绝、旧链接、已是成员、空间已归档、离线各有明确呈现；只有待接受、未过期且邀请人仍有权的邀请显示空间名、邀请人与角色（调用者已是成员时显示空间名与当前角色），其余只显示状态
- 安全负例：不匹配账号与失效邀请看不到空间信息、非成员推知不了邀请人是否失权、非管理员不能邀请或读邀请记录、超范围与非预设的权限集合被拒

### Out of Scope

- 系统代发邀请邮件：不在本轮；命令入口不接 SMTP（计划「已考虑并否决的做法」）
- 公开加入链接、不绑定邮箱的邀请、批量导入成员：不在本轮
- 访客与匿名身份：不引入（契约 C08）
- 角色常量、成员表里改角色与「自定义」权限：[ADMIN-US-241](ADMIN-US-241-role-presets-member-management.md)；邀请只接受五个预设角色，要自定义组合在加入后到成员表调整
- 成员页的显隐与无权访问页：[ADMIN-US-242](ADMIN-US-242-role-based-visibility.md)
- 空间列表页、邀请链接的基地址与旧地址 `/collaboration` 的重定向，空间切换器及其底部「接受邀请…」入口的位置：[ADMIN-US-237](ADMIN-US-237-space-switcher-routes-restore.md)；本故事在空间列表页上提供落地卡片，并提供该入口打开后的粘贴框
- 没有空间时的引导页：[ADMIN-US-240](ADMIN-US-240-first-use-guidance-empty-states.md)
- 通知进入顶栏铃铛：[ADMIN-US-265](ADMIN-US-265-review-inbox-notifications-presence-in-shell.md)；非变更请求类通知的存储扩展由 [ADMIN-US-233](ADMIN-US-233-permission-change-feedback.md) 落地，本故事只增加「邀请被拒绝」一类
- 审计页与邀请事件的可读句式：[ADMIN-US-259](ADMIN-US-259-space-audit-log.md)；本故事只在现有的审计动作标签里补拒绝的名称
- 加入之后的首次载入与进度：[ADMIN-US-239](ADMIN-US-239-first-load-offline-import-local.md)
- 成员主动退出与重新加入前的本机副本锁定：[ADMIN-US-244](ADMIN-US-244-self-serve-team-space-lifecycle.md)、[ADMIN-US-233](ADMIN-US-233-permission-change-feedback.md)
- 邀请有效期可配置：不在本轮，保持 7 天上限

### 前置的平台能力

- 不依赖平台新能力。平台的成员邀请能力（[US-239](../../../../requirements/stories/adapter/US-239-supabase-team-membership-realtime.md)）仍是 Backlog，继续用产品私有的协作服务端。

## 验收标准

| #   | 前置条件                                                                                                                                                                                                                                | 操作                                                                                                                                                                                                                                                                                                                         | 预期结果                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | 状态 |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| 1   | 甲是两个空间的管理员：一个主干保护为直接推送，一个为需要审核；在线                                                                                                                                                                      | 在两个空间的成员页各点「邀请成员」，查看默认角色；在直接推送空间填乙的邮箱、把角色改为审核者后创建                                                                                                                                                                                                                           | 默认角色在直接推送空间是合并者，在需要审核空间是编辑者；五个角色各带一句说明，可改。创建后结果框显示一次性链接与 7 天有效期，提供「复制链接」与「复制邀请文案」；文案含邀请人、空间名、角色、有效期与须用受邀邮箱登录。邀请记录新增一行：乙的邮箱、角色审核者、状态待接受。审计有一条创建邀请，详情带审核者对应的权限集合，不含受邀邮箱与令牌。创建前后，甲一侧的 localStorage、sessionStorage 与 IndexedDB 里都没有明文令牌                                                                                                 | ⬜   |
| 2   | 乙未登录；甲的成员页开着                                                                                                                                                                                                                | 乙打开邀请链接，用受邀邮箱登录，在落地卡片点「加入」                                                                                                                                                                                                                                                                         | 登录页提示已识别邀请。登录后回到落地卡片，显示空间名、邀请人、角色及其一句说明、有效期。点加入后乙进入该空间，切换器出现它与乙的角色，地址栏不再带令牌。甲不刷新，成员表新增乙，邀请记录变为已接受。从打开链接到加入，明文令牌只出现在地址的片段与加入请求的请求体里，没有出现在任何请求的地址或查询参数里；全程乙一侧的 localStorage、sessionStorage 与 IndexedDB 里都没有明文令牌                                                                                                                                          | ⬜   |
| 3   | 乙已用受邀邮箱登录并打开落地卡片；空间有两名管理员                                                                                                                                                                                      | 乙点「拒绝」并确认；之后再打开同一链接                                                                                                                                                                                                                                                                                       | 邀请作废，卡片显示已拒绝，不建立成员关系，乙的切换器里没有该空间。再次打开时卡片写明已拒绝、如需加入请空间管理员重发邀请，没有加入入口。两名管理员各收到一条通知，写明哪份邀请被拒绝；邀请记录显示已拒绝并可重发。审计有一条拒绝邀请，不含邮箱。从打开到拒绝，明文令牌同样不出现在任何请求地址与本机存储里                                                                                                                                                                                                                   | ⬜   |
| 4   | 分三个场景：发出邀请后邀请人被改为编辑者或被移出空间；邀请人仍有成员管理权，但已失去所邀角色里的某一项（例如失去合并权，邀请的是合并者）；乙接受邀请后被移出空间，手里还有当初的链接                                                    | 受邀人用受邀邮箱打开落地卡片；前两个场景再做一次：卡片打开时邀请仍可加入，打开之后邀请人才失去授权，受邀人再点「加入」                                                                                                                                                                                                       | 前两个场景打开时，卡片不显示空间名、邀请人与角色，只写明「这份邀请已失效，请空间管理员重新邀请」，没有加入与拒绝入口；卡片的状态、文案与已撤销的邀请完全相同，看不出邀请人被降权或移出。卡片打开之后才失效的，点加入被整笔拒绝，卡片换成同样的说明并移除空间名与邀请人，拒绝的提示也不说明原因。两种时序都不建立成员关系，邀请不被消耗；管理员重发后新链接可用。第三个场景：卡片同样只写明已失效，不显示空间名、邀请人、角色与空间是否已归档，没有加入入口                                                                   | ⬜   |
| 5   | 分两个场景：丙用另一个邮箱的账号登录；链接里的令牌或邀请标识被改动                                                                                                                                                                      | 打开邀请链接；丙再点「换用其他账号」并用受邀邮箱登录                                                                                                                                                                                                                                                                         | 两个场景的卡片都不显示空间名、邀请人、角色与受邀邮箱，只写明邀请无效或不属于当前登录的邮箱，并给出两条出路：「换用其他账号」，以及向发来链接的人索取最新的邀请链接；邀请不被消耗，丙没有成为成员。换用受邀邮箱登录后回到同一张卡片，显示完整内容并可加入                                                                                                                                                                                                                                                                     | ⬜   |
| 6   | 分四个场景：乙已经加入后再次打开同一链接；乙在两个标签页打开同一份待接受的邀请；乙已是编辑者，又收到一份角色为合并者的新邀请；乙点「加入」或「拒绝」后请求已到服务端但回执丢失                                                          | 打开链接并按卡片操作；第二个场景在两个标签页先后点「加入」；第四个场景在卡片上按提示操作                                                                                                                                                                                                                                     | 第一个场景：卡片写明已是成员并提供进入空间，不重复加入。第二个场景：两个标签页都进入空间，成员关系只有一条。第三个场景：卡片写明当前角色是编辑者、这份邀请不会改变角色、要换角色请空间管理员在成员表调整；点进入空间后角色仍是编辑者，邀请记为已接受。第四个场景：卡片不显示成功，先自动核对结果：加入的空间已出现在空间列表里即进入空间，拒绝的邀请已是已拒绝即显示已拒绝；核对不出时写明结果未确认并给出「重试」，重试后成员关系至多一条、拒绝只生效一次。全程不产生「需要处理」条目，本机存储里没有带明文令牌的待确认记录 | ⬜   |
| 7   | 分五个场景：邀请已过期；邀请已被管理员撤销；管理员重发后乙打开旧链接；空间已归档；应用页面已载入后设备离线                                                                                                                              | 乙用受邀邮箱登录后打开链接，离线场景从切换器的「接受邀请…」粘贴链接；撤销场景另让管理员的撤销与乙的加入同时发出                                                                                                                                                                                                              | 过期：卡片写明邀请已过期、请空间管理员重发邀请。撤销：卡片与 AC#4 的已失效相同。两者都不显示空间名、邀请人与角色，没有加入与拒绝入口。已归档：写明空间恢复后可以加入，邀请仍在有效期内时不需要重发，没有加入与拒绝入口。旧链接：卡片与 AC#5 相同，新链接可以加入。离线：卡片写明查看邀请需要联网，不消耗邀请，联网后不用刷新即显示内容；管理员一侧的邀请、重发与撤销入口离线时停用并写明原因。撤销与加入同时发出时只有一个结果：加入先完成则成员关系保留，撤销先完成则加入被拒、卡片换成已失效的说明                         | ⬜   |
| 8   | ADMIN-US-225 预置的角色账号；发给乙的四份邀请：待接受、已拒绝、已撤销、邀请人已失去所邀角色的某一项；戊接受邀请后被移出空间，留着当初的链接；成员丁的权限是自定义组合（显示为「自定义」）：查看、编辑、评论、审核与成员管理，没有合并权 | 以有效会话绕过界面直接请求：编辑者调用创建邀请与撤销邀请；丁邀请合并者；管理员发出权限集合不等于任何角色的邀请；丙（邮箱不匹配）调用加入、拒绝与邀请预览；乙对已拒绝、已撤销与邀请人已失权的三份调用邀请预览与加入；戊用旧链接调用邀请预览与加入；非管理员读邀请记录；未登录调用邀请预览；另让预览与拒绝各触发一次未处理错误 | 写请求全部被拒，读请求返回空或只返回状态，成员、邀请状态与审计无变化。预览对丙与未登录者返回空。乙的三份与戊的旧链接，预览只返回状态，不带空间名、邀请人、角色与归档状态；已撤销与邀请人已失权两份的预览状态相同，加入被拒的提示逐字相同。丙的拒绝请求不使邀请作废。两次未处理错误进入错误收集器，错误记录与函数日志里没有明文令牌、令牌摘要与受邀邮箱（同 ADMIN-US-217 AC#7）。界面上丁的角色下拉里合并者与管理员不可选，并写明不能授予自己没有的权限                                                                       | ⬜   |
| 9   | 三端（Angular / React / Vue）；ADMIN-US-225 预置的角色账号                                                                                                                                                                              | 运行同一份用例：按角色邀请、未登录到加入、拒绝、错误账号、已是成员、已失效、过期与重发、本机存储不含令牌                                                                                                                                                                                                                     | 结果、文案与 testid 一致                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | ⬜   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据：尚未实现。交付时按 AC 编号补测试文件与复验命令，三端各有同层证据。

## 技术笔记

未带前缀的路径相对协作包源码 `rxdb-admin-template/packages/collaboration/src/`；以 `rxdb-admin-template/` 开头的是仓库根路径。

- **要新增的服务端面，共三处**：一个只读的邀请预览函数、一条拒绝命令、邀请状态增加「已拒绝」。接受邀请的事务与裁决顺序不改，只统一失效类拒绝的错误码与消息（见「失效类拒绝不说明原因」）。
- **邀请预览函数**（新迁移）。受邀人不是成员，今天没有任何读面能给出空间名与邀请人。新增一个定义者读取函数（建议名 `public.admin_invitation_preview()`），只授给 authenticated：入参是空间与应用标识、邀请标识与令牌摘要。先核身份：摘要与邀请的 `token_hash` 相同，且调用者在 `auth.users` 里的邮箱已验证并与邀请邮箱相同；不满足一律返回空，不区分「空间不存在、邀请不存在、令牌不对、邮箱不匹配、邮箱未验证」。读 `auth.users` 的做法与 `public.rxdb_caller_grants()` 相同（迁移 `202611290001_rxdb_caller_grants.sql`）。身份满足后，只在两种情形返回内容：
  1. 调用者当前是有效成员：状态 `member`，带空间名、当前权限集合与邀请的权限集合。这些他本来就读得到。
  2. 邀请待接受、未过期，且邀请人当下仍有权发出它（与 `accept()` 的同一组判断）：状态 `joinable`，带空间名、邀请人邮箱、权限集合、有效期与空间是否已归档。
     其余情形只返回一个状态码，不带空间名、邀请人、角色与归档状态：`expired`（待接受但已过期）、`declined`（已拒绝）、`voided`（已撤销、邀请人已失权，或已接受而调用者已不是成员）。三种失效共用 `voided` 一个码，邀请人被降权或移出、前成员被移出这类治理事实因此不会透露给非成员；「邀请人是否仍有权」只在函数内部判断，不作为返回字段。它是第一个对非成员开放的读面，纳入阶段 3 的安全评审，与 ADMIN-US-244 同批。
- **受邀人一侧，明文令牌只进加入与拒绝两条命令的请求体**。预览传的是令牌摘要：浏览器用 WebCrypto 算 SHA-256 的十六进制小写，与 `server/encoding.ts` 的 `sha256Hex()` 同一种写法；摘要不能用来加入（加入要明文，由命令入口再求摘要）。预览经 `read-source.ts` 的 `call()` 走 PostgREST 的 POST，参数在请求体里。
- **令牌不进本机存储**。创建或重发邀请、接受邀请这两条命令的请求体今天都带明文令牌（字段名是 `tokenHash`，`server/handler.ts` 收到后才求摘要），`client/controller.ts` 的 `executeCommand()` 把整条请求写进 `sessionStorage` 的待确认槽，结果不确定时一直留着。[ADMIN-US-232](ADMIN-US-232-needs-attention-divergence-uncertain-session.md) 把这个槽换成按 用户 × 空间 存进 `localStorage`、带请求体、跨关页保留的待确认记录；照搬会让令牌长期落在本机。规则：创建、重发、加入、拒绝四条带明文令牌的命令都不写 232 的待确认记录，也不产生「需要处理」条目（由本故事向 232 的记录登记声明这四类不落盘）。幂等键与令牌只留在发起它的对话框或卡片的内存里。结果不确定时按 [ADMIN-US-244](ADMIN-US-244-self-serve-team-space-lifecycle.md) 处理退出的做法判定，不预读回执（加入与拒绝的调用者还不是成员，读不到回执）：加入重读空间列表（成员投影），空间在列表里即已加入；拒绝重读预览，状态为 `declined` 即已生效；创建与重发由管理员重读邀请记录，版本已变即已生效，此时链接无法再显示，结果框写明请点「重发」生成新链接。核对不出时写明结果未确认并给出「重试」，以内存里的原幂等键与令牌重发，服务端按幂等返回原结果。页面关掉后令牌只在用户手里的链接里，重新打开链接即可。AC#1～AC#3、AC#6 在操作全程逐项检查 `localStorage`、`sessionStorage` 与 IndexedDB 的全部键值都不含明文令牌。
- **日志里的令牌**。预览（带令牌摘要）与拒绝（带明文令牌）是新增的两条路径，按 [ADMIN-US-217](ADMIN-US-217-production-deployment-operations.md) AC#7 复验（AC#8）。拒绝经命令入口，未处理错误走 `server/monitor.ts` 的 `redact()`，`monitor.spec.ts` 补拒绝命令的请求体样例，`deploy/scripts/monitor-drill.mjs`（`rxdb-admin-template:monitor-drill`）加一次拒绝。预览走 PostgREST、不经命令入口：函数内的报错消息不带任何入参，触发一次报错后核对数据库函数日志里没有令牌摘要与邮箱。
- **令牌不进查询参数**。三端应用 `rxdb-admin-template/apps/{react,angular,vue}/src/app/shell/auth-gate.ts` 的 `loginUrl()` 今天把片段编码进 `redirect`。改为：`redirect` 只带路径与查询，邀请片段原样留在登录页自己地址的片段里（`/login?redirect=%2Fs#join=…`）。三端登录页今天把 `redirectTarget()` 返回的站内相对路径交给 `carriesInvitation()`，而它用 `URL.canParse()` 只认绝对地址，所以提示从不出现；改为对登录页自身的 `location.href`（绝对地址、带片段）调用，`carriesInvitation()` 本身不改。登录成功后以 `target + location.hash` 整页载入（今天是 `window.location.replace(target)`）。加入、拒绝或离开卡片后用 `history.replaceState` 去掉片段（`client/mount.ts` 的接受流程已有这一步）。
- **落地位置不新增路由**。ADMIN-US-237 已把邀请链接的基地址改为空间列表页 `/s`，`/collaboration` 的重定向也保留片段落到 `/s`。本故事在空间列表页上把预填的接受表单换成落地卡片：地址片段带邀请时，卡片显示在列表之上；卡片是协作包的一份原生 DOM。切换器底部的「接受邀请…」打开一个粘贴框，解析成功后转到 `/s#join=…`，进入同一张卡片。`/s` 不在离线外壳的范围内（ADMIN-US-237），离线时只能从已载入的页面经粘贴框打开卡片，AC#7 的离线场景按此设定。
- **卡片的状态判定只信预览的返回，裁决只信命令**。卡片据预览显示「可加入、空间已归档、已是成员、已过期、已拒绝、已失效、无效或不属于当前邮箱」；只有前三种显示空间名。点加入后由 `server/membership.ts` 的 `accept()` 在事务里重新校验身份、状态、有效期与邀请人当下的授权（现有逻辑；ADMIN-US-241 把其中对邀请人权限的子集判断换成共用的「可否授予」函数，语义不变）。命令被拒时卡片重读一次预览，按返回的状态换成对应呈现，不按错误消息拼文案。预览与命令之间的变化由命令兜住（AC#4 的第二种时序、AC#7 的并发）。
- **失效类拒绝不说明原因**。`accept()` 今天对已撤销与已过期返回 `expired`（「邀请已过期或撤销」），对邀请人失权返回 `forbidden`（「邀请人的授权已失效」），对已被移出者的旧邀请返回 `forbidden`（「旧邀请不能恢复已移除的成员」）：绕过界面直接调用加入，就能从消息里推知邀请人被降权或移出。改为已撤销、邀请人失权、已被使用三种返回同一个错误码与同一句消息（「邀请已失效，请空间管理员重新邀请」），已过期与已拒绝各单独一句；拒绝命令照此。裁决顺序与事务不变，AC#8 断言两者逐字相同。
- **拒绝命令**。与接受同样要求认证服务确认的邮箱与令牌匹配：`server/handler.ts` 对它同样先求令牌摘要、再走 `identities.confirm()`。只对待接受且未过期的邀请生效，状态改为已拒绝；空间已归档时与加入一样被拒（ADMIN-US-244 的归档白名单只放行恢复、退出与标记通知已读）；加入 `server/scope.ts` 的 `exclusive`，与接受、撤销、重发按提交顺序裁决（C01）。已拒绝的邀请可以重发（`invite()` 今天只禁止重发已接受的）。表 `admin_private.invitations` 的状态检查约束加上已拒绝。
- **拒绝者不是成员，有两处要绕开现有假设**。`server/engine.ts` 的 `plan()` 与 `execute()` 今天只对 `accept_invite` 免去「先有 read」的检查，拒绝命令同样免去。`receipt()` 对任何重放都要求 read，拒绝的重放不能走它：同一人对已拒绝的邀请再次拒绝，按邀请状态返回原结果。客户端不预读回执，做法同 `client/controller.ts` 对 `accept_invite` 的处理。拒绝命令与预览函数、ADMIN-US-244 的建空间函数同批安全评审，范围是免 read 检查的范围、身份与令牌核对、重放语义。
- **邀请只接受预设角色**。`invite()` 今天只校验「含 read、每一项邀请人自己都有」（ADMIN-US-241 把这项子集判断换成共用的「可否授予」函数）。增加一条：权限集合必须等于五个预设之一（ADMIN-US-227 新增的 `roles.ts`）。升级前已发出的自定义组合邀请在有效期内照常可接受，邀请记录里显示「自定义」；重发时须改选一个角色。
- **默认角色**。用 ADMIN-US-243 新增的 `protection.ts` 里的 `protectionOf()` 由当前审批策略得出档位：直接推送（零个阶段）为合并者，需要审核与多级审批为编辑者（C10）。不在邀请表单里另写一份阶段数判断。邀请人自己没有的权限所在的角色在下拉里停用并写明原因，判断用 ADMIN-US-241 在 `roles.ts` 里加的「可否授予」函数，与服务端 `invite()` 的校验是同一段代码。默认角色不因空间里缺能批准的人而改变：刚建好的需要审核空间只有创建者一人，按默认发出的编辑者邀请仍凑不出审核人，这段空档由 ADMIN-US-244 创建结果提示里的缺人提示承担（「至少再邀请一名审核者、合并者或管理员」），阶段 6 由 [ADMIN-US-263](ADMIN-US-263-single-screen-review-merge-checklist.md) 在变更请求页补缺人说明，计划「分阶段与过渡」登记为接受。
- **从创建结果提示进入**。邀请表单今天是成员页上的一个分区（`client/admin-view.ts` 的 `inviteCard()`），不是对话框，也没有焦点管理。本故事给它加一个入口参数：从 ADMIN-US-244 创建结果提示的「邀请成员」（`space-create-invite`）进入时，导航到成员页的邀请分区，渲染后把焦点放在角色下拉 `invite-role` 上（244 AC#1）；从侧栏进入成员页时不移焦点。入口参数只决定焦点，角色下拉的默认值与可选范围照上一条，不因入口不同而改变，也不另做一份表单。
- **空间已归档时**。服务端拒绝邀请、重发、撤销、加入与拒绝（ADMIN-US-244 的归档白名单只放行恢复、退出与标记通知已读）。管理员一侧的邀请表单、重发与撤销入口保留、停用并写明空间已归档，原因码 `space-archived` 由 ADMIN-US-242 的判定函数给出（空间状态入参由 244 增加），不在邀请表单里另写判断；受邀人一侧的卡片取 `archived` 状态（AC#7）。
- **拒绝的通知**。给当时全部持有 manage 的有效成员各写一条（含自定义权限的成员管理者），类别为「邀请被拒绝」，详情只有邀请标识；他们在邀请记录里按标识看到邮箱。存储用 ADMIN-US-233 落地的通知扩展（通知表 `pr_id` 可空、带 `kind` 与 `details`，迁移归 233）：本故事在 `model.ts` 的通知类别清单里登记这一类别（`kind` 取 `invite-declined`），在通知页补它的渲染，点开进入成员页的邀请记录；顶栏铃铛归 ADMIN-US-265，不新增类别。审计详情沿用 `engine.ts` 的 `auditExcluded`，不含邮箱与令牌摘要。
- **审计标签**。ADMIN-US-259（阶段 5）交付前审计仍是现有的折叠表：拒绝命令的动作名称补进 `client/pr-view.ts` 的 `auditLabels`，邀请、撤销、接受三个已有标签按 ADMIN-US-228 的术语核对；259 交付时并入它的事件文案登记表。
- **邀请文案**。按当前界面语言由词条生成，内容为邀请人、空间名、角色名、链接、有效期与「须用受邀邮箱登录」；令牌只出现在链接的片段里。剪贴板不可用时沿用现有做法：选中文本并提示手动复制。明文链接只在创建或重发后的结果框里出现一次，邀请记录不能再次显示旧链接。
- **已是成员**。预览返回当前权限，卡片写明当前角色与「这份邀请不会改变角色」。点进入空间时仍发接受命令：`accept()` 对有效成员不改权限、只把邀请记为已接受（C01「已有成员接受邀请不隐式提升权限」）。
- **加入前的拦截**。`client/controller.ts` 的 `acceptInvitation()` 先调 `assertSaved()`：当前页面有未保存输入时先拦下，不会出现邀请已消耗却切不过去。保留。
- **三端对称**。卡片、粘贴框、邀请表单与结果框都是协作包的一份原生 DOM，挂在 ADMIN-US-237 的空间列表页与切换器上；三端不新增路由，只响应「已加入」事件跳进空间，登录门禁与登录页的改动三端同形。文案进 `messages.ts` 的词条目录。
- **testid**（登记进 ADMIN-US-227 的契约）：落地卡片 `invite-card`，带 `data-state`（`joinable`、`archived`、`member`、`expired`、`declined`、`voided`、`invalid`、`offline`、`uncertain`；已撤销与邀请人失权都是 `voided`，不单列）；卡片上的 `invite-join`、`invite-decline`、`invite-decline-confirm`、`invite-switch-account`、`invite-enter-space`、`invite-retry`；切换器打开的粘贴框 `invite-paste`；邀请表单的角色下拉 `invite-role`，结果框的 `invite-copy-link`、`invite-copy-text`；邀请记录行沿用现有行并加 `data-role` 与 `data-state`；通知行的 `data-notice-kind` 取 `invite-declined`。
- **用例账号**。受邀人乙、邮箱不匹配的丙取 [ADMIN-US-225](ADMIN-US-225-fullstack-acceptance-base-evidence-continuity.md) 角色夹具的追加账号（不属于任何空间）；AC#8 的自定义权限成员丁由用例以管理员会话调用改权限命令临时生成（225 不预置）；前成员戊由用例邀请一个追加账号、接受后再以管理员会话移出生成；邀请人失权的邀请由用例以另一名管理员的会话改动发出邀请者的权限来构造。过期的邀请由用例以管理员会话直接发 `invite` 命令、把 `expiresAt` 设为几秒之后来构造（`server/membership.ts` 只要求它晚于当前时间且不超过 7 天），不等 7 天。
- 用例迁移：`rxdb-admin-template/packages/collaboration/e2e/collaboration.spec.ts` 里「错误账号不能消费邀请；验证码不可重复登录」按 AC#5 改写，其余用例里的接受邀请步骤改走落地卡片。本故事新增的浏览器用例放 ADMIN-US-225 的外壳用例目录 `e2e/shell/`。

## 实现文件

- `rxdb-admin-template/supabase/migrations/` —— 新增一条迁移（新增）：邀请预览读取函数及其授权、邀请状态约束加「已拒绝」
- `rxdb-admin-template/deploy/migrations.json` —— 登记新迁移的回滚说明
- `rxdb-admin-template/packages/collaboration/src/server/membership.ts` —— `invite()` 校验权限集合等于预设角色；新增拒绝命令；`accept()` 与拒绝对已撤销、邀请人失权、已被使用三种失效返回同一错误码与消息
- `rxdb-admin-template/packages/collaboration/src/server/engine.ts` —— 拒绝命令免去成员读权限检查，重放按邀请状态返回
- `rxdb-admin-template/packages/collaboration/src/server/handler.ts` —— 拒绝命令与接受一样求令牌摘要并走 `identities.confirm()`
- `rxdb-admin-template/packages/collaboration/src/server/input.ts` —— 拒绝命令的字段规则
- `rxdb-admin-template/packages/collaboration/src/server/scope.ts` —— 拒绝命令加入治理行排他锁与邀请行加载
- `rxdb-admin-template/packages/collaboration/src/server/pg-workspace.ts` —— 邀请行读写新状态
- `rxdb-admin-template/packages/collaboration/src/model.ts` —— `Invitation` 的状态加已拒绝；`Command` 加拒绝命令；通知类别清单（ADMIN-US-233 新增）登记 `invite-declined`
- `rxdb-admin-template/packages/collaboration/src/reader.ts` —— 读取邀请预览
- `rxdb-admin-template/packages/collaboration/src/client/invitation-card.ts`（新增）—— 落地卡片与粘贴框的原生 DOM、各状态的呈现
- `rxdb-admin-template/packages/collaboration/src/client/admin-view.ts` —— 邀请表单改为角色下拉与默认角色（默认取 `protectionOf()`，可选范围取「可否授予」），从创建结果提示进入时焦点落在角色下拉；空间已归档时邀请、重发与撤销停用；结果框加「复制邀请文案」，创建与重发结果不确定时在对话框内核对与重试；邀请记录按角色显示并增加已拒绝
- `rxdb-admin-template/packages/collaboration/src/client/team-picker.ts` —— 空间列表页上预填的「接受团队邀请」表单换成落地卡片
- `rxdb-admin-template/packages/collaboration/src/client/space-switcher.ts`（由 ADMIN-US-237 新增）—— 切换器底部的「接受邀请…」由 ADMIN-US-237 的导航到 `/s` 改为打开粘贴框（237 已删除 `openInvitationDialog()`）
- `rxdb-admin-template/packages/collaboration/src/client/controller.ts` —— 增加预览与拒绝；`acceptInvitation()` 保留未保存输入的拦截；创建、重发、加入、拒绝四条带明文令牌的命令不写待确认记录，结果不确定时重读空间列表、预览或邀请记录核对
- `rxdb-admin-template/packages/collaboration/src/client/controller.spec.ts` —— 四条带令牌的命令在成功、失败与结果不确定时，`localStorage` 与 `sessionStorage` 里都没有明文令牌
- `rxdb-admin-template/packages/collaboration/src/server/monitor.spec.ts` —— 拒绝命令请求体里的令牌被 `redact()` 脱敏
- `rxdb-admin-template/deploy/scripts/monitor-drill.mjs` —— 演练加一次拒绝命令的未处理错误
- `rxdb-admin-template/packages/collaboration/src/client/mount.ts` —— 接受流程移到落地卡片
- `rxdb-admin-template/packages/collaboration/src/client/notifications-view.ts` —— 渲染「邀请被拒绝」通知
- `rxdb-admin-template/packages/collaboration/src/client/pr-view.ts` —— `auditLabels` 补拒绝邀请的名称（ADMIN-US-259 交付时并入登记表）
- `rxdb-admin-template/packages/collaboration/src/messages.ts` —— 角色说明、卡片各状态、邀请文案与通知的词条
- `rxdb-admin-template/apps/react/src/app/shell/auth-gate.ts`、`rxdb-admin-template/apps/angular/src/app/shell/auth-gate.ts`、`rxdb-admin-template/apps/vue/src/app/shell/auth-gate.ts` —— `loginUrl()` 不再把片段编码进查询参数
- `rxdb-admin-template/apps/react/src/app/pages/login-page.tsx`、`rxdb-admin-template/apps/angular/src/app/pages/login-page.ts`、`rxdb-admin-template/apps/vue/src/app/pages/login-page.vue` —— 对登录页自身地址调用 `carriesInvitation()`；登录成功后把邀请片段接回目标地址
- `rxdb-admin-template/packages/collaboration/src/server/engine.spec.ts` —— 预设角色校验、拒绝的各状态与并发顺序、拒绝的重放；三种失效的拒绝消息逐字相同
- `rxdb-admin-template/packages/collaboration/src/server/read-projections.integration.spec.ts` —— 预览函数：待接受且有效的邀请与已是成员得到内容；已过期、已拒绝、已撤销、邀请人失权、前成员的旧邀请只得到状态，撤销与失权状态相同；不匹配、未验证、未登录与令牌不对都得到空
- `rxdb-admin-template/packages/collaboration/src/server/repository.integration.spec.ts` —— 拒绝与接受、撤销、重发的并发裁决
- `rxdb-admin-template/packages/collaboration/src/client/invitation-link.spec.ts` —— 补登录页地址（`/login?redirect=…#join=…`）带邀请的识别用例
- `rxdb-admin-template/apps/react/src/app/shell/auth-gate.spec.ts`、`rxdb-admin-template/apps/angular/src/app/shell/auth-gate.spec.ts`、`rxdb-admin-template/apps/vue/src/app/shell/auth-gate.spec.ts` —— 登录页地址的查询参数里不出现邀请片段
- `rxdb-admin-template/packages/collaboration/e2e/collaboration.spec.ts` —— 既有的邀请用例按 AC#5 改写，接受邀请的步骤改走落地卡片
- `rxdb-admin-template/packages/collaboration/e2e/shell/`（由 ADMIN-US-225 新增的目录）—— 三端的按角色邀请、落地卡片、拒绝与负例；断言令牌不出现在任何请求地址里，也不出现在 `localStorage`、`sessionStorage` 与 IndexedDB 里

## References

- [同步、空间与分支体验重做：方案与实施计划](../../plans/sync-workbench-redesign-tasks.md)（待产品负责人确认的决策：「先定的方向」第 8 项，「实施口径 · 空间、路由与成员」一组）
- [协作共享契约](../../collaboration-contract.md)：C01「邀请消费」及其修订③、C08「角色与权限」、C10「个人空间与默认值」
- [决策 D-14～D-24](../../decisions.md#d-14单一数据通道)：D-18；D-21（预览读取函数与建空间函数同批安全评审）；D-06 第 7 条的「邀请绑定已验证邮箱并原子消费」保持不变
- [ADMIN-EPIC-007](../../epics/ADMIN-EPIC-007.md)
- 前置：[ADMIN-US-241 角色预设与成员管理](ADMIN-US-241-role-presets-member-management.md)（角色常量与一句说明、「可否授予」函数）
- 前置：[ADMIN-US-233 权限变化的即时反馈](ADMIN-US-233-permission-change-feedback.md)（通知表的类别与详情两列）
- 前置：[ADMIN-US-237 空间切换器、空间路由与上下文恢复](ADMIN-US-237-space-switcher-routes-restore.md)（空间列表页、邀请链接的基地址、切换器入口、旧地址重定向保留片段）
- 前置：[ADMIN-US-202 团队邀请、成员与工作区选择](ADMIN-US-202-team-membership-workspace.md)（AC#1 的呈现由本故事接替；AC#4～AC#9 保留）
- 同阶段：[ADMIN-US-244 自助创建团队空间与空间生命周期](ADMIN-US-244-self-serve-team-space-lifecycle.md)（创建后的邀请入口；空间归档状态与归档白名单，AC#7 已归档场景的前提；退出结果不确定时的核对做法；同批安全评审）、[ADMIN-US-243 空间设置：主干保护与审批阶段配置](ADMIN-US-243-space-settings-protection-stages.md)（`protectionOf()`）、[ADMIN-US-242 按角色显隐：菜单、路由、顶栏与页面入口同一口径](ADMIN-US-242-role-based-visibility.md)、[ADMIN-US-240 首次使用引导与空态](ADMIN-US-240-first-use-guidance-empty-states.md)（引导页的「接受邀请…」）
- 前序阶段：[ADMIN-US-227 同步工作台内核、三端同名绑定与顶栏同步组](ADMIN-US-227-sync-workbench-kernel-bindings-header.md)（角色常量文件、testid 契约）、[ADMIN-US-225 三端全栈验收基座、角色预置账号与旧验收证据连续性](ADMIN-US-225-fullstack-acceptance-base-evidence-continuity.md)（追加账号）、[ADMIN-US-228 术语一次切换与协作用例迁移](ADMIN-US-228-terminology-switch-e2e-migration.md)（邀请相关词条的术语）
- 后续：[ADMIN-US-265 变更请求收件箱、通知与在线成员进入外壳](ADMIN-US-265-review-inbox-notifications-presence-in-shell.md)（铃铛）、[ADMIN-US-259 空间审计日志](ADMIN-US-259-space-audit-log.md)（邀请事件的可读文案）
- 旧故事：[ADMIN-US-201 Supabase 邮箱验证码登录与会话恢复](ADMIN-US-201-supabase-email-otp-session.md)（登录后回到原地址）
- 旧故事：[ADMIN-US-203 团队操作权限与服务端隔离](ADMIN-US-203-permission-server-isolation.md)（服务端逐命令授权）
- 旧故事：[ADMIN-US-217 协作服务生产部署与运维闭环](ADMIN-US-217-production-deployment-operations.md)（AC#7 错误收集器与日志的令牌脱敏）
- 前序阶段：[ADMIN-US-232 需要处理：分叉、结果不确定与会话过期](ADMIN-US-232-needs-attention-divergence-uncertain-session.md)（待确认记录；带明文令牌的命令不进记录）
- 旧故事：[ADMIN-US-219 协作读取、实时与身份校验改用 Supabase 原生能力](ADMIN-US-219-supabase-native-read-realtime.md)（只读投影的可见范围）
