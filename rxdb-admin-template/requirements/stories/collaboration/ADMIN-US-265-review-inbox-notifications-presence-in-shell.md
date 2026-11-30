---
id: ADMIN-US-265
title: 变更请求收件箱、通知与在线成员进入外壳
status: Backlog
priority: Medium
epic: ADMIN-EPIC-009
created: 2026-11-29
updated: 2026-11-29
tags: [admin, notification, presence, shell, collaboration]
dependsOn: [ADMIN-US-237, ADMIN-US-214, ADMIN-US-215, ADMIN-US-254]
capabilities: []
---

# 用户故事：变更请求收件箱、通知与在线成员进入外壳

## 作为/我想要/以便

**作为** 团队空间的成员，尤其是审核者与有合并权的成员
**我想要** 在任何页面的顶栏就看到别人做了哪些与我有关的事、有几条变更请求在等我、谁在线
**以便** 不用专门进一个页面刷新，才知道有没有事要处理

## 背景

- 交付阶段：阶段 6，顺序与出口见[计划](../../plans/sync-workbench-redesign-tasks.md#分阶段交付)；归属 [ADMIN-EPIC-009](../../epics/ADMIN-EPIC-009.md)。阶段 6 的出口写明「通知与在线成员进顶栏」。
- 承接的旧验收：ADMIN-US-214 AC#1（入口位置与新增类型）；ADMIN-US-215 AC#1（入口位置）。通知只在本空间内可见、能跳到正确的变更请求与字段，在线成员只对本空间成员可见，这两条保证保留；214 AC#2～AC#5 与 215 AC#2～AC#6 不变。旧故事保持 Done 留档，本故事交付时在对应旧 AC 旁注明接替关系。
- 现状（通知）：通知是协作页里的一个分区（协作包 `rxdb-admin-template/packages/collaboration/src/` 下的 `client/notifications-view.ts`，本节其余路径同此前缀；[ADMIN-US-237](ADMIN-US-237-space-switcher-routes-restore.md) 之后是空间侧栏的「通知」一项），离开这一页就看不到未读数。通知行没有类别（`model.ts` 的 `Notice` 只带变更请求、讨论与合并预览三个标识），界面只有两句话：「讨论里有新的意见或提及了你」与「你订阅的 PR 有新动态」。服务端只给订阅者与被提及者写通知（`server/discussion.ts` 的 `notify()`；`server/engine.ts` 的 `execute()` 在 `review`、`merge`、`pr_state` 之后调用它），订阅者缺省只有作者：变更请求进入待审核时没有任何审核者被告知；作者收到的被合并、被退回、有人评论是同一句话。
- 现状（变更请求列表与切换器）：`client/pr-view.ts` 的 `list()` 把最近 50 条（`client/controller.ts` 的 `teamWindowSize`）按时间倒序排成一列，没有分组与筛选；哪些在等我审核，要逐条点开看审核记录。空间切换器只列名称与角色（ADMIN-US-237），看不出别的空间有没有事。
- 现状（在线成员）：在线成员是协作页页头的一个下拉（`client/chrome.ts` 的 `presence()`；ADMIN-US-237 之后暂放在变更请求页页眉），数据来自私有频道的 Realtime Presence（`client/workspace-feed.ts`）。当前位置只在变更请求页重绘时上报（`client/mount.ts` 调 `trackPresence()`），在实体页上的成员只显示「在线」。
- 规则来源：待办入口分工、同一事件只进一个入口、元数据自动刷新见[共享契约的下一版规则](../../collaboration-contract.md#下一版规则) C07；切换器上待我审核数的读取与缓存见 C08「授权来源」；直接推送产生的隐式变更请求不进列表见 C09。顶栏布局与折叠优先级见计划的「信息架构」。

## 范围边界

### In Scope

- 顶栏通知铃铛（团队空间路由下）：未读数、通知面板、「全部」「未读」「待我审核」三个筛选、点条目标为已读并直达目标
- 新增四类通知：被请求审核（直接推送的空间里是被请求合并）、被提及、我的变更请求被合并、我的变更请求被退回修改；已有类别在铃铛里按各自的文案与去向呈现
- 审核中作者再次推送时，对旧版本给过结论的审核者再次收到被请求审核
- 变更请求页的列表分三组：待我审核、我发起的、全部；直接推送产生的隐式变更请求不列出
- 「待我审核」的统一口径：一个服务端读取函数，同时供列表分组、铃铛筛选与切换器计数使用
- 空间切换器上各空间的待我审核数：展开与重连时刷新，缓存并标注时间
- 顶栏在线成员：人数、名单、每人所在的分支或正在查看的变更请求；在任何空间页面都上报位置
- 旧入口下线：侧栏「通知」项与通知分区、变更请求页页眉的在线成员下拉
- 离线、漏收实时通知、多标签页与切换空间下的一致性

### Out of Scope

- 邮件、短信与移动推送：不在本轮
- 给非成员（含已被移出的成员）的站内通知：不做，失去查看权后读不到该空间的任何通知
- 指派审核人、看板、到期提醒：不在本轮（Epic 的非目标）
- 「全部标为已读」与通知偏好设置：不在本轮
- 本机数据路由下的铃铛与在线成员：不出现；别的空间有没有待审核的事看空间切换器
- 跨空间合并的通知列表：不在本轮，铃铛只显示当前空间
- 「需要处理」条目及其与通知的互斥判定（[ADMIN-US-232](ADMIN-US-232-needs-attention-divergence-uncertain-session.md)、[ADMIN-US-233](ADMIN-US-233-permission-change-feedback.md)、[ADMIN-US-235](ADMIN-US-235-after-merge-local-landing.md)、[ADMIN-US-254](ADMIN-US-254-team-branches-transfer.md)）；铃铛读取扣除之后的列表
- 角色变更、主干保护变更、分支移交、成员离开后的遗留、邀请被拒绝这几类通知的产生（ADMIN-US-233、[ADMIN-US-243](ADMIN-US-243-space-settings-protection-stages.md)、ADMIN-US-254、[ADMIN-US-244](ADMIN-US-244-self-serve-team-space-lifecycle.md)、[ADMIN-US-245](ADMIN-US-245-role-based-invite-landing-card.md)）；自动合并已失效的通知（[ADMIN-US-263](ADMIN-US-263-single-screen-review-merge-checklist.md)）
- 「用量接近上限」通知：触发点在配额判定里，归 [ADMIN-US-248](ADMIN-US-248-space-scale-quota-retention.md)
- 在线位置里的所在分支字段（ADMIN-US-254）；本故事只换显示位置并扩大上报范围
- 变更请求详情页（ADMIN-US-263）；送审与请求合并的动作（[ADMIN-US-262](ADMIN-US-262-one-step-submit-request-merge.md)）
- 已凑够批准、等待合并的变更请求对有合并权成员的提醒：不在本轮

## 验收标准

| #   | 前置条件                                                                                                                                                                               | 操作                                                                                                                                                                                           | 预期结果                                                                                                                                                                                                                                                                                                                                          | 状态 |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| 1   | 我是审核者，在线，停在团队空间的实体页；有 3 条未读通知，其中 1 条是在某条讨论里被提及                                                                                                 | 查看顶栏铃铛并点开；点「未读」筛选；点那条被提及的通知；刷新页面                                                                                                                               | 铃铛显示未读数 3。面板里新的在上，每条写明谁、做了什么、在哪条变更请求上与时间，未读的有文字标记。「未读」筛选下恰好 3 行，与徽标数相等。点开后这条标为已读、徽标变为 2，页面到达那条变更请求并定位到那条讨论及它所指的记录与字段；刷新后仍定位在同一处。只用键盘可以展开面板、移动、打开与收起。侧栏不再有「通知」项，旧的通知地址转到变更请求页 | ⬜   |
| 2   | 需要审核的空间，我是审核者。空间里有：2 条等我批准；1 条我已批准、之后合并预览没有变化；1 条我退回修改后作者又推送了新版本；1 条我自己发起的；1 条已合并；另有若干条直接推送产生的记录 | 打开「变更请求」，依次查看三个分组；再点铃铛的「待我审核」筛选                                                                                                                                 | 「待我审核」恰好 3 条：等我批准的 2 条与退回后有新版本的那条，分组上的数字是 3；我已批准的那条不在其中。「我发起的」1 条。「全部」按时间倒序列出 6 条，可以继续加载更早的；直接推送产生的记录不在任何一组。铃铛「待我审核」列出的是同样 3 条，点任一条到达该变更请求                                                                              | ⬜   |
| 3   | 需要审核的空间：编辑者甲、审核者乙、合并者丙都在线，乙停在实体页。直接推送的空间：编辑者甲、合并者丙与另一名编辑者在线                                                                 | 需要审核的空间里依次：甲送审；乙在讨论里提及丙；乙退回修改；甲再推送一个新版本；乙批准，丙合并。直接推送的空间里：甲请求合并                                                                   | 每一步之后，对应的人不刷新即在铃铛看到一条新通知，未读数加一：送审后乙收到被请求审核；被提及后丙收到被提及；退回后甲收到被退回修改；新版本后乙再次收到被请求审核；合并后甲收到已合并，写明合并人。请求合并后丙收到被请求合并，另一名编辑者收不到。每一步的操作者自己不收到这一步的通知；通知里没有任何记录内容                                    | ⬜   |
| 4   | 我加入了三个空间：在空间甲有 2 条待我审核，空间乙 0 条，在空间丙是只读成员；当前在本机数据页面                                                                                         | 展开空间切换器；另一名成员此时在空间甲再送审一条；我收起后重新展开；进入空间甲；断网后再展开切换器                                                                                             | 空间甲旁显示待我审核 2，乙与丙不显示数字；切换器写明数字的更新时间与可能有延迟。重新展开后甲变为 3；进入空间甲，「待我审核」分组恰好 3 条。断网后显示上次的数字并标注时间                                                                                                                                                                         | ⬜   |
| 5   | 甲、乙、丙与我同时在同一个空间：甲停在实体页、在一条已推送的分支上；乙在看一条变更请求；丙刚进入、在主干位置。视口宽 1280 像素，之后缩到 900 像素                                      | 查看顶栏在线成员并展开；甲关闭页面；缩窄视口后打开同步中心                                                                                                                                     | 顶栏显示在线人数与头像。展开后每人一行：甲显示所在分支的名称，乙显示正在查看的变更请求的标题，丙显示在线，我自己有文字标记。甲关闭页面后从名单消失，人数减一。900 像素时顶栏不再显示在线成员，同一份名单出现在同步中心面板里，铃铛仍在顶栏。变更请求页页眉不再有在线成员下拉                                                                      | ⬜   |
| 6   | 一名非成员、一名只读成员、一名审核者各有一个有效会话；审核者有 1 条未读通知                                                                                                            | 非成员直接读取该空间的通知投影与待我审核读取函数，并尝试加入该空间的实时频道；只读成员调用待我审核读取函数，再用审核者那条通知的标识直接调用标为已读；审核者被移出空间后打开那条通知原来的地址 | 非成员读不到任何通知行，读取函数不返回该空间，频道加入被拒。只读成员的待我审核为空。标为已读被服务端拒绝，审核者的未读数不变。被移出后打开地址得到无权访问页，页面与标题不出现空间名、变更请求标题与讨论内容                                                                                                                                      | ⬜   |
| 7   | 我在线打开过铃铛。三种情形：断网；实时连接中断而页面仍在线，期间有 2 条给我的新通知；离线冷启动进入此设备进入过的空间                                                                  | 断网时查看铃铛与在线成员，并点一条未读通知；实时连接恢复或页面回到前台；冷启动后查看铃铛                                                                                                       | 断网：铃铛显示断网前读到的列表，写明离线与读取时间；点通知可以打开目标页，但不标为已读、不排队；在线成员写明离线时无法显示，不显示成 0 人在线。恢复后不需任何点击，未读数与列表补齐那 2 条，徽标数等于「未读」筛选的行数。冷启动：铃铛不显示数字，面板写明联网后显示通知                                                                          | ⬜   |
| 8   | 同一账号开着三个标签页：两个在空间甲，一个在空间乙；空间甲有 2 条未读通知。另一情形：我的变更请求被合并时，这台设备在该分支上还有未推送修改                                            | 在空间甲的一个标签页点开一条通知；把这个标签页切到空间乙。另一情形下点拉取，再查看铃铛与同步中心                                                                                               | 空间甲的另一个标签页不刷新，未读数同步减一；空间乙的标签页没有变化。切到空间乙后，铃铛、待我审核与在线成员都换成空间乙的，此后到达空间甲的通知不在当前页面出现。另一情形：这次合并只出现在「需要处理」里，铃铛的未读数与列表不含它；条目关闭后它也不再算作未读                                                                                    | ⬜   |
| 9   | 三端（Angular / React / Vue）；ADMIN-US-225 预置的角色账号                                                                                                                             | 运行同一份铃铛、列表分组、切换器计数与在线成员用例                                                                                                                                             | 结果、文案与 testid 一致，任一端缺入口即失败                                                                                                                                                                                                                                                                                                      | ⬜   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据：尚未实现。交付时按 AC 编号补测试文件与复验命令，三端各有同层证据。

## 交付阶段

1. 铃铛与在线成员进顶栏、旧入口下线：不含迁移与新命令。对应 AC#1、AC#5、AC#7、AC#8。
2. 四类新通知：引擎改动，不含迁移。对应 AC#3。
3. 待我审核读取函数、列表分组与切换器计数：一条迁移。对应 AC#2、AC#4、AC#6。

三步可以分开合入；全部 AC 通过后故事才标 Done。

## 技术笔记

未带前缀的路径相对协作包源码 `rxdb-admin-template/packages/collaboration/src/`；以 `apps/`、`supabase/`、`deploy/` 开头的相对产品根 `rxdb-admin-template/`。服务端代码里变更请求仍叫 pr，合并预览叫 candidate，分支叫 task。

**铃铛**

- 新增 `mountNotifications(host, options)`（`client/notification-bell.ts`），约定同 `client/account-menu.ts` 的 `mountAccount()`：`translate`、`subscribeLanguage`、`navigate`，返回卸载函数。三端各一个薄宿主，挂 `headerEnd`，排在 ADMIN-US-227 的同步组之后、账号菜单之前；只在团队空间路由下渲染。静态部分只有一个按钮，面板在展开时动态导入，首屏约束同 ADMIN-US-227。
- 数据取 ADMIN-US-227 内核持有的控制器：团队页里本人最近一窗通知（50 条）、未读总数（含窗口之外的）与 `loadEarlierNotices()`。「未读」筛选按未读条件单独读取，不在窗口里筛，否则行数会小于徽标数：`reader.ts` 的 `notices()` 增加按已读状态过滤的读取。
- 行的渲染从 `client/notifications-view.ts` 搬来，改成一张「类别 → 图标、一句话、去向」的登记表。ADMIN-US-233、243、244、245、254、263 已各自加过类别，新类别只加一行。
- 去向用地址表达：变更请求类的通知去该空间的变更请求地址，带讨论标识的查询参数，页面按它滚动并高亮。今天是 `client/mount.ts` 的 `openNotice()` 改内存里的 `prs.focusThread`，刷新即丢。ADMIN-US-263 交付前落在「讨论」页签，交付后落在同屏的讨论区，断言用同一个讨论锚点。通知针对的合并预览已不是当前那份时，沿用现有的「历史位置」标记。
- 已读仍是 `read_notice` 命令。它经广播的 `notices` 类别与收件人到达同一账号的其他标签页与设备（`server/signal.ts` 的 `broadcastOf()`），标签页之间不另行通信。离线时不发命令。
- 与「需要处理」互斥：铃铛的列表与未读数取内核扣除之后的结果（ADMIN-US-235 落下的扣除机制，233、254 各加了一类）。235 里按「合并之后的订阅通知」识别的那一条，改为按新类别「已合并」识别。

**通知类别（服务端）**

- 通知行的类别列、载荷列与可空的变更请求列由 ADMIN-US-233 的迁移交付。本故事新增四个类别，写入点都在引擎里；载荷只有标识与操作者，不含标题、记录值与评论正文，标题由浏览器用变更请求行拼出：
  - 被请求审核：变更请求进入待审核时写。有审批阶段的空间，收件人是当时的合格审核者（有效、持有 review、不在 ADMIN-US-254 的排除名单内、至少在一个阶段合格）；零个阶段的空间（请求合并），收件人是持有 merge 的有效成员。触发点今天是 `pr_state` 改为待审核，ADMIN-US-262 交付后是它的送审命令。审核中再次推送时（262 的上传事务里），给对旧来源版本给过结论的审核者再写一条。
  - 被提及：`thread`、`reply` 的被提及人。今天 `notify()` 把订阅者与被提及人并成一个集合、写同一种通知；拆开后被提及人写这一类，其余订阅者仍写「有新动态」。
  - 已合并、被退回修改：收件人是变更请求作者与来源分支的当前所有者（移交后两者可能不同）。`execute()` 今天对 `review`、`merge`、`pr_state` 一律调 `notify()`，改为按结果分类；其余订阅者仍收「有新动态」。ADMIN-US-263 的自动合并同样写「已合并」。
- 一律不通知操作者自己；收件人必须是有效且持有 read 的成员。成员全量随治理行加载（`server/store.ts` 的 `WorkspaceLoader.governance()`），算收件人不增加读取。
- 审核者给出结论时把他加进该变更请求的订阅者，此后的讨论与状态变化他收得到「有新动态」。

**待我审核：一个读取函数**

- 团队页只带最近一窗变更请求的行，不带各条的审核记录（打开详情才读）。在浏览器里判定「我是否已对当前内容给过结论」要逐条读详情，所以口径放在服务端的只读函数里：一条迁移，定义者函数，条件含成员关系，只授予登录用户，做法同 `admin_shared_records()`。
  - 按空间返回待我审核的变更请求标识（建议名 `admin_review_inbox`），供列表分组与铃铛筛选。
  - 不带空间参数、按我加入的全部空间返回各自的条数（建议名 `admin_review_inbox_counts`），供切换器。两者建在同一个内部查询上，数字与行数因此恒等。
- 口径：变更请求在待审核、不是隐式的（ADMIN-US-261 写下的标记），并且满足其一。其一，空间有审批阶段：我持有 review、不是作者、不在排除名单内、至少在一个阶段合格，且我最近一次结论不再针对当前内容，即没有结论，或批准针对的不是当前合并预览（ADMIN-US-264 交付后按批准基准比），或退回修改针对的不是当前来源版本。其二，空间是零个审批阶段：我持有 merge 且不是作者。
- 这是呈现用的读模型，不是授权：能不能批准仍由引擎裁决。两边用一份夹具矩阵对照（`server/read-projections.integration.spec.ts`）：函数返回的集合等于「引擎会接受我批准、且我没有计入当前预览的批准」的那些，加上其二。阶段是否已满不参与判定：已凑够批准、等待合并的变更请求仍会出现在其他合格审核者的待我审核里。
- 变更请求表加「空间 + 状态」的索引；隐式记录按标记排除，规模预算见 ADMIN-US-248。
- 「我发起的」「全部」直接读只读投影 `admin_prs`（按作者过滤、按写入顺序分页），不在团队页窗口的 50 条里做筛选。`client/pr-view.ts` 的 `list()` 改为三组；分组名用「我发起的」，不用「提交」一词（术语表里它已让位给「版本」）。

**切换器计数**

- 接入 ADMIN-US-237 的 `client/space-directory.ts`：与空间清单、角色一起读、一起按用户缓存并记时间；展开切换器、重连、回到前台时刷新，当前空间另在收到 `prs`、`details` 类通知后刷新。离线显示缓存并标时间（C08）。数字只在大于 0 时显示。
- 当前空间的待我审核数经内核状态快照交出，键名进 ADMIN-US-227 的键清单与对称性测试；ADMIN-US-247 的概览读同一个值。

**在线成员**

- 新增 `mountPresence(host, options)`（`client/presence-menu.ts`），由 `client/chrome.ts` 的 `presence()`、`onlineMembers()`、`location()` 搬来；挂 `headerEnd`，排在铃铛之后。沿用 testid `presence` 与每行的 `data-user-id`、`data-branch-id`（ADMIN-US-254）。
- 上报位置的时机从「变更请求页重绘时」改为内核按路由与当前分支上报：正在查看的变更请求取路由参数，所在分支取内核状态（254 的字段），其余页面只报在线。`client/workspace-feed.ts` 的 `view()` 已做到与上次相同不重发。
- 折叠接 ADMIN-US-227 的级别：级别 1（小于 1024 像素）起顶栏不渲染在线成员，同步中心面板（ADMIN-US-231 的 `client/sync-center.ts`）在「身份与位置」区块之后渲染同一个组件；铃铛在各级别都保留。
- 实时连接不在已订阅状态时名单不可信（控制器的 `onFeedStatus()` 已有这个状态）：写明离线时无法显示在线成员，不显示 0 人。

**旧入口下线**

- ADMIN-US-237 的路由清单（`client/space-directory.ts`）去掉通知一项，旧地址在三端路由里重定向到变更请求页；三端侧栏随清单少一项，对称性扫描覆盖。`client/notifications-view.ts` 的整页视图删除，只留行渲染。变更请求页页眉不再挂在线成员下拉。

**离线与漏收**

- 通知与在线成员是元数据，只在内存里，不落盘：离线冷启动没有可显示的列表（AC#7）。广播不保证送达，漏收靠修订号跳号与重连后的 `catchUp()` 整页重读，是现有机制；内核在页面回到前台时再重读一次（ADMIN-US-227）。

**三端对称与依赖**

- 铃铛、在线成员、列表分组都是协作包里的一份原生 DOM。三端只有两个薄宿主（`shell/` 下的通知铃铛与在线成员，与 `shell/account-menu.*` 同构）和一条路由重定向，由 ADMIN-US-227 的对称性扫描覆盖。
- testid（建议）：铃铛 `shell-notifications`（带 `data-unread`），面板 `notification-panel`，行 `notification-row`（带 `data-kind`、`data-unread`），筛选 `notification-filter`，列表分组 `change-request-group`（带 `data-group`），切换器行上的 `data-pending-review`；登记进 ADMIN-US-227 的契约文档。文案进 `messages.ts`，中文与英文各一份。
- 不依赖平台新能力，没有需要在 ADMIN-US-226 验证的假设。

**用例迁移**

- `client/notifications-view.spec.ts` 与 `client/chrome.spec.ts` 的在线成员用例随组件搬迁。`e2e/collaboration.spec.ts` 的「Broadcast 驱动刷新…」「Presence 显示在线成员与查看位置…」「双团队切换保留本机任务并隔离查询、通知与在线成员」三条，断言改到顶栏的铃铛与在线成员，登记进 ADMIN-US-228 的迁移清单。

## 实现文件

- `rxdb-admin-template/packages/collaboration/src/client/notification-bell.ts`（新增）—— `mountNotifications()`：铃铛、面板、三个筛选、去向与已读
- `rxdb-admin-template/packages/collaboration/src/client/presence-menu.ts`（新增）—— `mountPresence()`：顶栏在线成员，供同步中心面板复用
- `rxdb-admin-template/packages/collaboration/src/client/notifications-view.ts` —— 整页视图删除；保留并整理成按类别登记的行渲染，补四类新通知
- `rxdb-admin-template/packages/collaboration/src/client/chrome.ts` —— `presence()`、`onlineMembers()`、`location()` 移出
- `rxdb-admin-template/packages/collaboration/src/client/pr-view.ts` —— `list()` 分三组；按地址上的讨论标识定位
- `rxdb-admin-template/packages/collaboration/src/client/mount.ts` —— `openNotice()` 与页面内的位置上报移除
- `rxdb-admin-template/packages/collaboration/src/client/controller.ts` —— 未读筛选与待我审核的读取；位置上报交给内核
- `rxdb-admin-template/packages/collaboration/src/client/space-directory.ts`（由 ADMIN-US-237 新增）—— 各空间待我审核数的读取与缓存；路由清单去掉通知一项
- `rxdb-admin-template/packages/collaboration/src/client/space-switcher.ts`（由 ADMIN-US-237 新增）—— 每个空间旁的待我审核数、更新时间与延迟说明
- `rxdb-admin-template/packages/collaboration/src/client/sync-workbench.ts`（由 ADMIN-US-227 新增）—— 状态快照增加当前空间的待我审核数；按路由与分支上报位置
- `rxdb-admin-template/packages/collaboration/src/client/sync-center.ts`（由 ADMIN-US-231 新增）—— 折叠后渲染在线成员名单
- `rxdb-admin-template/packages/collaboration/src/reader.ts` —— 按已读状态读取通知；调用待我审核的两个读取函数；按作者分页读取变更请求
- `rxdb-admin-template/packages/collaboration/src/model.ts` —— 通知类别增加被请求审核、被提及、已合并、被退回修改
- `rxdb-admin-template/packages/collaboration/src/server/discussion.ts` —— `notify()` 拆分被提及与订阅两类
- `rxdb-admin-template/packages/collaboration/src/server/engine.ts` —— `execute()` 按结果写分类通知；审核者自动订阅
- `rxdb-admin-template/packages/collaboration/src/server/tasks.ts` —— 进入待审核与审核中再次推送时写被请求审核
- `rxdb-admin-template/packages/collaboration/src/messages.ts` —— 铃铛、分组、切换器计数、在线成员与四类通知的中英文词条
- `rxdb-admin-template/supabase/migrations/`（新增一条迁移）—— 待我审核的两个读取函数及其授权，变更请求表的状态索引
- `rxdb-admin-template/deploy/migrations.json` —— 登记新迁移的回滚说明
- `rxdb-admin-template/apps/react/src/app/shell/`、`rxdb-admin-template/apps/angular/src/app/shell/`、`rxdb-admin-template/apps/vue/src/app/shell/` —— 各新增通知铃铛与在线成员两个薄宿主及其单测（新增）
- `rxdb-admin-template/apps/react/src/app/app.tsx`、`rxdb-admin-template/apps/angular/src/app/app.ts`、`rxdb-admin-template/apps/vue/src/app/app-layout.vue` —— 两个宿主挂到 `headerEnd`
- `rxdb-admin-template/apps/react/src/app/router.tsx`、`rxdb-admin-template/apps/angular/src/app/app.routes.ts`、`rxdb-admin-template/apps/vue/src/app/router.ts` —— 旧通知地址重定向到变更请求页
- `rxdb-admin-template/packages/collaboration/src/server/engine.spec.ts` —— 先写红测试：四类通知的收件人、不通知操作者、载荷不含业务内容
- `rxdb-admin-template/packages/collaboration/src/server/read-projections.integration.spec.ts` —— 待我审核读取函数与引擎裁决的对照矩阵；非成员与只读成员的负例
- `rxdb-admin-template/packages/collaboration/src/client/notifications-view.spec.ts`、`rxdb-admin-template/packages/collaboration/src/client/chrome.spec.ts` —— 用例随组件搬迁
- `rxdb-admin-template/packages/collaboration/e2e/collaboration.spec.ts` —— 三条现有用例的断言改到顶栏
- `rxdb-admin-template/packages/collaboration/e2e/shell/`（由 ADMIN-US-225 新增）—— 三端同一份铃铛、分组、切换器计数与在线成员用例
- `rxdb-admin-template/packages/collaboration/README.md` —— 铃铛与在线成员的 testid 契约

## References

- [同步、空间与分支体验重做：方案与实施计划](../../plans/sync-workbench-redesign-tasks.md)：信息架构（顶栏、折叠优先级、待办入口分工）、阶段 6
- [协作共享契约](../../collaboration-contract.md)：C07「需要处理与通知」「显式边界」、C08「授权来源」、C09「可见性与保留」
- [Admin 产品决策](../../decisions.md)：D-15、D-17、D-18
- [ADMIN-EPIC-009](../../epics/ADMIN-EPIC-009.md)
- 前置：[ADMIN-US-237 空间切换器、空间路由与上下文恢复](ADMIN-US-237-space-switcher-routes-restore.md)
- 前置：[ADMIN-US-214 评论通知与增强讨论协作](ADMIN-US-214-comment-notifications.md)
- 前置：[ADMIN-US-215 在线成员与当前查看状态](ADMIN-US-215-presence.md)
- 前置：[ADMIN-US-254 团队分支：看见同事在改什么，并能移交](ADMIN-US-254-team-branches-transfer.md)
- 相关：[ADMIN-US-227 同步工作台内核、三端同名绑定与顶栏同步组](ADMIN-US-227-sync-workbench-kernel-bindings-header.md)（内核、`headerEnd`、折叠级别与 testid 契约）、[ADMIN-US-231 同步中心](ADMIN-US-231-sync-center.md)（折叠后的在线成员名单）
- 相关：[ADMIN-US-233 权限变化的即时反馈](ADMIN-US-233-permission-change-feedback.md)（通知行的类别列与角色变更通知）、[ADMIN-US-235 合并之后的本机落地](ADMIN-US-235-after-merge-local-landing.md)（通知扣除机制）
- 相关：[ADMIN-US-262 一步送审与请求合并](ADMIN-US-262-one-step-submit-request-merge.md)（送审与再次推送是被请求审核的触发点）、[ADMIN-US-263 审核一屏完成：合并条件清单、批准并合并与自动合并](ADMIN-US-263-single-screen-review-merge-checklist.md)（通知的落点）、[ADMIN-US-264 主干无冲突前进时保留已有批准（空间开关）](ADMIN-US-264-keep-approvals-on-clean-advance.md)（待我审核按批准基准判断）
- 相关：[ADMIN-US-261 直接推送到主干](ADMIN-US-261-direct-push-to-main.md)（隐式变更请求的标记）、[ADMIN-US-248 空间规模、配额与保留](ADMIN-US-248-space-scale-quota-retention.md)（列表读取的规模预算、用量通知）、[ADMIN-US-247 团队空间的搜索、概览与命令面板](ADMIN-US-247-team-space-search-dashboard.md)（概览读同一个待我审核数）
- 相关：[ADMIN-US-243 空间设置：主干保护与审批阶段配置](ADMIN-US-243-space-settings-protection-stages.md)、[ADMIN-US-244 自助创建团队空间与空间生命周期](ADMIN-US-244-self-serve-team-space-lifecycle.md)、[ADMIN-US-245 邀请：按角色、落地卡片一键加入](ADMIN-US-245-role-based-invite-landing-card.md)（各自的通知类别）
- 相关：[ADMIN-US-228 术语一次切换与协作用例迁移](ADMIN-US-228-terminology-switch-e2e-migration.md)、[ADMIN-US-225 三端全栈验收基座、角色预置账号与旧验收证据连续性](ADMIN-US-225-fullstack-acceptance-base-evidence-continuity.md)
- 旧故事：[ADMIN-US-219 协作读取、实时与身份校验改用 Supabase 原生能力](ADMIN-US-219-supabase-native-read-realtime.md)（广播、Presence 与补齐机制，不变）
