---
id: ADMIN-US-265
title: 变更请求收件箱、通知与在线成员进入外壳
status: Backlog
priority: Medium
epic: ADMIN-EPIC-009
created: 2026-11-29
updated: 2026-12-01
tags: [admin, notification, presence, shell, collaboration]
dependsOn:
  [
    ADMIN-US-214,
    ADMIN-US-215,
    ADMIN-US-231,
    ADMIN-US-233,
    ADMIN-US-235,
    ADMIN-US-237,
    ADMIN-US-254,
    ADMIN-US-262,
    ADMIN-US-263,
    ADMIN-US-243,
    ADMIN-US-245,
    ADMIN-US-248
  ]
capabilities: []
---

# 用户故事：变更请求收件箱、通知与在线成员进入外壳

## 作为/我想要/以便

**作为** 团队空间的成员，尤其是审核者与有合并权的成员
**我想要** 在任何页面的顶栏就看到别人做了哪些与我有关的事、有几条变更请求在等我、谁在线
**以便** 不用专门进一个页面刷新，才知道有没有事要处理

## 背景

- 交付阶段：阶段 6，顺序与出口见[计划](../../plans/sync-workbench-redesign-tasks.md#分阶段交付)；归属 [ADMIN-EPIC-009](../../epics/ADMIN-EPIC-009.md)。阶段 6 的出口写明「通知与在线成员进顶栏」。阶段 6 内排在 [ADMIN-US-262](ADMIN-US-262-one-step-submit-request-merge.md)、[ADMIN-US-263](ADMIN-US-263-single-screen-review-merge-checklist.md) 之后：铃铛呈现的审核类通知由这两条故事写入，AC#1、AC#3 要断言它们写下的类别。AC#2 里由直接推送产生的 2 条隐式变更请求来自 [ADMIN-US-261](ADMIN-US-261-direct-push-to-main.md)（阶段 4）；261 因规模预算不进本轮时，AC#2 里这 2 条不适用，其余照常验收。
- 承接的旧验收：ADMIN-US-214 AC#1（入口位置与各类通知的呈现；新类别的写入由 ADMIN-US-262、ADMIN-US-263 交付）；ADMIN-US-215 AC#1（入口位置）。通知只在本空间内可见、能跳到正确的变更请求与字段，在线成员只对本空间成员可见，这两条保证保留；214 AC#2～AC#5 与 215 AC#2～AC#6 不变。旧故事保持 Done 留档，本故事交付时在对应旧 AC 旁注明接替关系。
- 现状（通知）：通知是协作页里的一个分区（协作包 `rxdb-admin-template/packages/collaboration/src/` 下的 `client/notifications-view.ts`，本节其余路径同此前缀；[ADMIN-US-237](ADMIN-US-237-space-switcher-routes-restore.md) 之后是空间侧栏的「通知」一项），离开这一页就看不到未读数。通知行没有类别（`model.ts` 的 `Notice` 只带变更请求、讨论与合并预览三个标识），界面只有两句话：「讨论里有新的意见或提及了你」与「你订阅的 PR 有新动态」。类别列由 [ADMIN-US-233](ADMIN-US-233-permission-change-feedback.md) 的迁移在阶段 3 加上，此后各故事在同一入口里各加自己的类别。
- 现状（变更请求列表与切换器）：`client/pr-view.ts` 的 `list()` 把最近 50 条（`client/controller.ts` 的 `teamWindowSize`）按时间倒序排成一列，没有分组与筛选；哪些在等我审核，要逐条点开看审核记录。空间切换器只列名称与角色（ADMIN-US-237），看不出别的空间有没有事。
- 现状（在线成员）：在线成员是协作页页头的一个下拉（`client/chrome.ts` 的 `presence()`；ADMIN-US-237 之后暂放在变更请求页页眉），数据来自私有频道的 Realtime Presence（`client/workspace-feed.ts`）。当前位置只在变更请求页重绘时上报（`client/mount.ts` 调 `trackPresence()`），在实体页上的成员只显示「在线」。
- 规则来源：待办入口分工、同一事件只进一个入口（按设备判定）、元数据自动刷新与「待我审核」的口径见[共享契约的下一版规则](../../collaboration-contract.md#下一版规则) C07「需要处理与通知」；切换器上待我审核数的读取与缓存见 C08「授权来源」；直接推送产生的隐式变更请求不进列表见 C09「可见性与保留」。通知类别谁产生谁登记，本故事只做入口、筛选与呈现，不新增类别。顶栏布局与折叠优先级见计划的「信息架构」。

## 范围边界

### In Scope

- 顶栏通知铃铛（团队空间路由下）：未读数、通知面板、「全部」「未读」「待我审核」三个筛选、点条目标为已读并直达目标
- 铃铛按「类别 → 图标、一句话、去向」的登记表呈现各故事写入的通知：ADMIN-US-262 的被请求审核、被请求合并、有新版本；ADMIN-US-263 的被提及、被退回修改、已合并、后续阶段可以审核了、自动合并已失效；ADMIN-US-233、243、244、245、248、254 各自的类别
- 去向只指向收件人点开当下有权打开的页面，没有这样的页面时在面板里展开详情、不跳转；成员离开后的遗留通知保留 ADMIN-US-254 加在行上的「移交」「关闭」动作
- 变更请求页的列表分三组：待我审核、我发起的、全部；直接推送产生的隐式变更请求不列出
- 「待我审核」的统一口径：一个服务端读取函数，同时供列表分组、铃铛筛选与切换器计数使用
- 空间切换器上各空间的待我审核数：展开与重连时刷新，缓存并标注时间
- 顶栏在线成员：人数、名单、每人正在查看的变更请求或记录、所在的分支；在任何空间页面都上报位置
- 旧入口下线：侧栏「通知」项与通知分区、变更请求页页眉的在线成员下拉
- 离线、漏收实时通知、多标签页与切换空间下的一致性

### Out of Scope

- 新的通知类别与它们的写入、收件人：谁产生谁登记。角色变更（ADMIN-US-233）；主干保护变更（[ADMIN-US-243](ADMIN-US-243-space-settings-protection-stages.md)）；成员退出与遗留数量（[ADMIN-US-272](ADMIN-US-272-leave-space-succession.md)）；邀请被拒绝（[ADMIN-US-245](ADMIN-US-245-role-based-invite-landing-card.md)）；用量接近上限（[ADMIN-US-248](ADMIN-US-248-space-scale-quota-retention.md)）；分支移交（[ADMIN-US-254](ADMIN-US-254-team-branches-transfer.md)）；被请求审核、被请求合并、有新版本（ADMIN-US-262）；被提及、被退回修改、已合并、后续阶段可以审核了、自动合并已失效（ADMIN-US-263）
- 「需要处理」条目及通知扣除（[ADMIN-US-232](ADMIN-US-232-needs-attention-divergence-uncertain-session.md)、ADMIN-US-233、[ADMIN-US-235](ADMIN-US-235-after-merge-local-landing.md)、ADMIN-US-254）；铃铛读取扣除之后的列表
- 邮件、短信与移动推送：不在本轮
- 给非成员（含已被移出的成员）的站内通知：不做，失去查看权后读不到该空间的任何通知
- 指派审核人、看板、到期提醒：不在本轮（Epic 的非目标）
- 「全部标为已读」与通知偏好设置：不在本轮
- 本机数据路由下的铃铛与在线成员：不出现；别的空间有没有待审核的事看空间切换器
- 个人空间（[ADMIN-US-266](ADMIN-US-266-personal-space.md)）：只有所有者一人，变更请求入口按功能权限表隐藏，铃铛与在线成员按空间类型不渲染（由 266 接入）；用量提示在设置页与侧栏（ADMIN-US-248）
- 跨空间合并的通知列表：不在本轮，铃铛只显示当前空间
- 在线位置里的所在分支字段（ADMIN-US-254）；本故事只换显示位置并扩大上报范围
- 变更请求详情页（ADMIN-US-263）；送审与请求合并的动作（ADMIN-US-262）
- 已凑够批准、等待合并的变更请求对有合并权成员的提醒：不在本轮

## 验收标准

| #   | 前置条件                                                                                                                                                                                                                                                                                                      | 操作                                                                                                                                                                                           | 预期结果                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | 状态 |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| 1   | 我是审核者，在线，停在团队空间的实体页；有 3 条未读通知：在某条讨论里被提及、被请求审核、角色变更（由只读成员改为审核者）各 1 条。同一空间的管理员丁有 1 条成员离开后的遗留通知：离开者名下 1 条已推送的分支与 1 条进行中的变更请求；空间里另有编辑者戊                                                       | 查看顶栏铃铛并点开；点「未读」筛选；点那条角色变更通知；再点那条被提及的通知；刷新页面。丁在铃铛里点开那条遗留通知，对那条分支点「移交」并选戊                                                 | 铃铛徽标显示未读 3 条。面板里新的在上，每条写明谁、做了什么与时间，变更请求类的写明是哪条变更请求，未读的有文字标记。「未读」筛选下恰好 3 行，与徽标数相等。点角色变更通知：在面板里展开调整人、原角色与新角色，地址不变，不出现无权访问页，这条标为已读、徽标变为 2。点被提及的通知：标为已读、徽标变为 1，页面到达那条变更请求并定位到那条讨论及它所指的记录与字段；刷新后仍定位在同一处。丁点开后在面板里展开离开者名下的 1 条分支与 1 条变更请求，各带「移交」「关闭」；移交完成后这条分支出现在戊的「我的分支」，详情里这一行标为已处理。只用键盘可以展开面板、移动、打开与收起。侧栏不再有「通知」项，旧的通知地址转到变更请求页 | ⬜   |
| 2   | 需要审核的空间，我是合并者。空间里有：2 条等我批准；1 条我已批准、之后合并预览没有变化；1 条我退回修改后作者又推送了新版本；2 条有冲突、当前合并预览由我处理冲突后生成，其中一条我手动填写了一处取值，另一条只选了「用分支的」；1 条我自己发起的；1 条已合并；另有 2 条是空间改为需要审核之前由直接推送产生的 | 打开「变更请求」，依次查看三个分组；再点铃铛的「待我审核」筛选                                                                                                                                 | 「待我审核」恰好 4 条：等我批准的 2 条、退回后有新版本的那条与只选了「用分支的」那条，分组上的数字是 4；我已批准的那条与我手动填写过取值的那条不在其中。「我发起的」1 条。「全部」按时间倒序恰好列出这 8 条；直接推送产生的 2 条不在任何一组。铃铛「待我审核」列出的是同样 4 条，点任一条到达该变更请求                                                                                                                                                                                                                                                                                                                                | ⬜   |
| 3   | 需要审核的空间：编辑者甲、审核者乙、合并者丙都在线，乙停在实体页，甲此设备在该分支上没有未推送修改。直接推送的空间：编辑者甲、合并者丙与另一名编辑者在线                                                                                                                                                      | 需要审核的空间里依次：甲送审；乙在讨论里提及丙；乙退回修改；甲再推送一个新版本；乙批准，丙合并。直接推送的空间里：甲请求合并                                                                   | 每一步之后，对应的人不刷新即在铃铛看到一条新通知，未读数加一，文案与去向按类别区分：送审后乙与丙各收到被请求审核；被提及后丙收到被提及；退回后甲收到被退回修改；新版本后乙收到有新版本，没有给过结论的丙收不到；合并后甲收到已合并，写明合并人。每条点开都到达这条变更请求。请求合并后丙收到被请求合并，另一名编辑者收不到。每一步的操作者自己不收到这一步的通知；通知里没有任何记录内容                                                                                                                                                                                                                                               | ⬜   |
| 4   | 我加入了三个空间：在空间甲有 2 条待我审核，空间乙 0 条，在空间丙是只读成员；当前在本机数据页面                                                                                                                                                                                                                | 展开空间切换器；另一名成员此时在空间甲再送审一条；我收起后重新展开；进入空间甲；断网后再展开切换器                                                                                             | 空间甲旁显示待我审核 2 条，乙与丙不显示数字；切换器写明数字的更新时间与可能有延迟。重新展开后甲变为 3 条；进入空间甲，「待我审核」分组恰好 3 条。断网后显示上次的数字并标注时间                                                                                                                                                                                                                                                                                                                                                                                                                                                        | ⬜   |
| 5   | 甲、乙、丙与我同时在同一个空间：甲停在实体页、在一条已推送的分支上；乙在看一条变更请求；丙刚进入、在主干位置。视口宽 1280 像素，之后缩到 900 像素                                                                                                                                                             | 查看顶栏在线成员并展开；甲关闭页面；缩窄视口后打开同步中心                                                                                                                                     | 顶栏显示在线人数与头像。展开后每人一行，位置按 ADMIN-US-254 的显示规则取一条，改由内核按路由上报后结果不变：乙是那条变更请求的标题，甲停在实体页也显示所在分支的名称，丙显示在线；我自己有文字标记。甲关闭页面后从名单消失，人数减一。900 像素时顶栏不再显示在线成员，同一份名单出现在同步中心面板里，铃铛仍在顶栏。变更请求页页眉不再有在线成员下拉                                                                                                                                                                                                                                                                                   | ⬜   |
| 6   | 一名非成员、一名只读成员、一名审核者各有一个有效会话；审核者有 1 条未读通知                                                                                                                                                                                                                                   | 非成员直接读取该空间的通知投影与待我审核读取函数，并尝试加入该空间的实时频道；只读成员调用待我审核读取函数，再用审核者那条通知的标识直接调用标为已读；审核者被移出空间后打开那条通知原来的地址 | 非成员读不到任何通知行，读取函数不返回该空间，频道加入被拒。只读成员的待我审核为空。标为已读被服务端拒绝，审核者的未读数不变。被移出后打开地址得到无权访问页，页面与标题不出现空间名、变更请求标题与讨论内容                                                                                                                                                                                                                                                                                                                                                                                                                           | ⬜   |
| 7   | 我在线打开过铃铛。三种情形：断网；实时连接中断而页面仍在线，期间有 2 条给我的新通知；离线冷启动进入此设备进入过的空间                                                                                                                                                                                         | 断网时查看铃铛与在线成员，并点一条未读通知；实时连接恢复或页面回到前台；冷启动后查看铃铛                                                                                                       | 断网：铃铛显示断网前读到的列表，写明离线与读取时间；点通知可以打开目标页，但不标为已读、不排队；在线成员写明离线时无法显示，不显示成 0 人在线。恢复后不需任何点击，未读数与列表补齐那 2 条，徽标数等于「未读」筛选的行数。冷启动：铃铛不显示数字，面板写明联网后显示通知                                                                                                                                                                                                                                                                                                                                                               | ⬜   |
| 8   | 同一账号开着三个标签页：两个在空间甲，一个在空间乙；空间甲有 2 条未读通知。另一情形：我的变更请求被合并时，这台设备在该分支上还有未推送修改                                                                                                                                                                   | 在空间甲的一个标签页点开一条通知；把这个标签页切到空间乙。另一情形下先不刷新查看铃铛与同步中心，再点拉取后查看一次                                                                             | 空间甲的另一个标签页不刷新，未读数同步减一；空间乙的标签页没有变化。切到空间乙后，铃铛、待我审核与在线成员都换成空间乙的，此后到达空间甲的通知不在当前页面出现。另一情形：拉取前后这次合并都只出现在「需要处理」里，铃铛的未读数与列表不含它；条目关闭后它也不再算作未读                                                                                                                                                                                                                                                                                                                                                               | ⬜   |
| 9   | 三端（Angular / React / Vue）；ADMIN-US-225 预置的角色账号                                                                                                                                                                                                                                                    | 运行同一份铃铛、列表分组、切换器计数与在线成员用例，界面语言中文与英文各一遍                                                                                                                   | 结果、文案与 testid 一致；新通知到达时读屏以不打断的方式读出未读数的变化；没有未翻译的文字；任一端缺入口即失败                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | ⬜   |
| 10  | 需要审核的空间：管理员丁与编辑者戊都在线；另一名管理员把主干保护由直接推送改为需要审核；丁发出的一份邀请被受邀人拒绝；空间用量越过配额的 80%                                                                                                                                                                  | 丁与戊各自打开铃铛，依次点开收到的每条通知                                                                                                                                                     | 丁收到主干保护变更、邀请被拒绝、用量接近上限各一条（ADMIN-US-243、245、248 写入），各按登记表显示图标与一句话；点开分别进入空间设置的主干保护分区、成员页的邀请记录与空间设置的用量与配额分区，各自标为已读。戊只收到主干保护变更一条（另两类只发给持有 manage 的成员）：点开在面板里展开调整人、原档与新档，地址不变，不出现无权访问页，这条标为已读                                                                                                                                                                                                                                                                                  | ⬜   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据：尚未实现。交付时按 AC 编号补测试文件与复验命令，三端各有同层证据。AC#6 的直接读取、标为已读与频道加入在真栈（Supabase 加命令入口）上断言；AC#2 的待我审核读取函数与 `approval.ts` 的对照在真实 PostgreSQL 的集成层断言。

## 交付阶段

1. 铃铛与在线成员进顶栏、类别登记表、旧入口下线：不含迁移与新命令。对应 AC#1、AC#3、AC#5、AC#7、AC#10，以及 AC#8 中待我审核以外的部分。
2. 待我审核读取函数、列表分组、铃铛筛选与切换器计数：一条迁移。对应 AC#2、AC#4、AC#6，以及 AC#8 中待我审核的部分。

两步可以分开合入；全部 AC 通过后故事才标 Done。

## 技术笔记

未带前缀的路径相对协作包源码 `rxdb-admin-template/packages/collaboration/src/`；以 `apps/`、`supabase/`、`deploy/` 开头的相对产品根 `rxdb-admin-template/`。服务端代码里变更请求仍叫 pr，合并预览叫 candidate，分支叫 task。

**铃铛**

- 新增 `mountNotifications(host, options)`（`client/notification-bell.ts`），约定同 `client/account-menu.ts` 的 `mountAccount()`：`translate`、`subscribeLanguage`、`navigate`，返回卸载函数。三端各一个薄宿主，挂 `headerEnd`，排在 ADMIN-US-227 的同步组之后、账号菜单之前；只在团队空间路由下渲染。静态部分只有一个按钮，面板在展开时动态导入，首屏约束同 ADMIN-US-227。
- 数据取 ADMIN-US-227 内核持有的控制器：团队页里本人最近一窗通知（50 条）、未读总数（含窗口之外的）与 `loadEarlierNotices()`。「未读」筛选按未读条件单独读取，不在窗口里筛，否则行数会小于徽标数：`reader.ts` 的 `notices()` 增加按已读状态过滤的读取。
- 行的渲染从 `client/notifications-view.ts` 搬来，改成一张「类别 → 图标、一句话、去向、行内动作」的登记表。ADMIN-US-233、243、244、245、248、254、262、263 在各自交付时已在现有通知入口里按类别给出文案、去向与动作，本故事把它们并入登记表，去向按下一条的规则复核；之后的新类别只加一行。登记表有完备性测试：`model.ts` 通知类别清单里的每一项都要有对应行。
- 去向的规则：每个类别的去向必须是收件人点开当下有权打开的页面，用 ADMIN-US-242 的功能权限表（`space-features.ts`）按该空间的授权快照判定（C08「授权来源」）；没有这样的页面时，点开只在面板里展开详情、不跳转，展开即标为已读。登记表的单测对每个类别、五个预设角色各断言一次：去向要么是判为可用的页面，要么是展开详情。三个类别按此改写：
  - 角色变更（ADMIN-US-233）：收件人是被调整的成员，通常没有 manage，打开成员与角色页只会得到无权访问页（ADMIN-US-242 AC#3）。一律展开详情：调整人、原角色、新角色，不跳转。
  - 主干保护变更（ADMIN-US-243）：收件人是全体有效成员。持有 manage 时去空间设置的主干保护分区；否则展开详情：调整人、原档、新档。
  - 成员离开后的遗留（ADMIN-US-272 的 `member-left`）：保留 ADMIN-US-254 加在行上的动作。点开在面板里展开离开者名下进行中的分支与变更请求，每行带「移交」（打开 254 的 `branch-transfer-dialog`）与「关闭」（`pr_state`，没有 merge 时停用并写明原因，同 254），另给一个到分支页「团队分支」分区的链接；处置过的行在详情里标为已处理。ADMIN-US-254 AC#16「在通知上移交并关闭」在铃铛里照常成立；254 的「有人要把分支移交给你」一行上的「接收」「拒绝」同样保留（254 AC#4）。
- 变更请求类的去向用地址表达：去该空间的变更请求地址，带讨论标识的查询参数，页面按它滚动并高亮 ADMIN-US-263 一屏布局里的讨论。今天是 `client/mount.ts` 的 `openNotice()` 改内存里的 `prs.focusThread`，刷新即丢。通知针对的合并预览已不是当前那份时，沿用现有的「历史位置」标记。其余类别（邀请被拒绝、用量接近上限、分支移交）沿用产生它的故事给出的去向，按上一条的规则判定，不满足时同样展开详情。
- 已读仍是 `read_notice` 命令。它经广播的 `notices` 类别与收件人到达同一账号的其他标签页与设备（`server/signal.ts` 的 `broadcastOf()`），标签页之间不另行通信。离线时不发命令。
- 与「需要处理」互斥：铃铛的列表与未读数取内核扣除之后的结果。扣除机制由 ADMIN-US-235 落进 ADMIN-US-227 的内核，按设备判定（通知是账号级事实，别的设备照常显示）；235 的已合并口径是「这条变更请求名下、不带讨论标识的未读通知」，ADMIN-US-233 的角色变更与 ADMIN-US-254 的分支移交各加一类。本故事不改扣除口径，只读结果（AC#8）。

**通知类别：本故事不新增**

- 类别列、载荷列与可空的变更请求列由 ADMIN-US-233 的迁移交付，库里不加枚举约束，类别谁产生谁登记（见范围边界的 Out of Scope 第一条）。写入规则由各产生者负责：载荷只有标识、原因码与操作者，不含标题、记录值与评论正文；一律不通知操作者自己（ADMIN-US-254 的成员离开遗留除外）；收件人必须是有效且持有 read 的成员。标题由浏览器用变更请求行拼出。
- AC#3 是铃铛的端到端验收：它依赖 ADMIN-US-262 与 ADMIN-US-263 写入的类别，断言的是这些通知不刷新到达铃铛、按类别区分文案与去向、徽标与「未读」筛选一致。

**待我审核：一个读取函数**

- 团队页只带最近一窗变更请求的行，不带各条的审核记录（打开详情才读）。在浏览器里判定「我是否已对当前内容给过结论」要逐条读详情，所以口径放在服务端的只读函数里：一条迁移，定义者函数，条件含成员关系，只授予登录用户，做法同 `admin_shared_records()`。
  - 按空间返回待我审核的变更请求标识（建议名 `admin_review_inbox`），供列表分组与铃铛筛选。
  - 不带空间参数、按我加入的全部空间返回各自的条数（建议名 `admin_review_inbox_counts`），供切换器。两者建在同一个内部查询上，数字与行数因此恒等。
- 口径（C07「需要处理与通知」）：变更请求在待审核、不是隐式的（ADMIN-US-261 写下的标记；261 不进本轮时没有隐式记录，AC#2 里直接推送产生的 2 条不适用），并且满足其一。其一，空间有审批阶段：我持有 review、不是作者、不在 C05 修订第 ① 项的排除名单内、至少在一个阶段合格，且我最近一次结论不再针对当前内容，即没有结论，或批准针对的不是当前合并预览（ADMIN-US-264 交付后按批准基准比），或退回修改针对的不是当前来源版本。其二，空间是零个审批阶段：我持有 merge 且不是作者。
- 排除名单与 ADMIN-US-254 写进 `approval.ts`、ADMIN-US-263 同样使用的判定是同一份口径，四类之并：变更请求作者；来源分支（含它接替的各条原分支）的当前与历任所有者；来源分支上任一版本的作者；在当前合并预览上提交过手动填写取值（`custom`）的成员，只对这份预览。前三类读分支状态行上的两份名单（254）；第四类读当前合并预览记下的提交人与冲突选择（`admin_candidates`），只选了「用主干的」或「用分支的」（`target`、`source`）的成员不在此列，预览一换就重新判定。读取函数是 SQL，不能直接调 `approval.ts`，按同样的四类条件写，靠下一条的矩阵保证两边一致。
- 这是呈现用的读模型，不是授权：能不能批准仍由引擎裁决。两边用一份夹具矩阵对照（`server/read-projections.integration.spec.ts`）：对每个夹具状态，函数返回的集合等于用 `approval.ts` 的审核资格与有效批准规则按上述口径算出的集合；夹具覆盖排除名单的四类，其中第四类分「当前预览上手动填写过取值」「只选了二选一」「手动填写的是已被替换的旧预览」三种。前置阶段尚未完成、合并预览有冲突或待刷新、阶段已满都不影响是否列出，能不能批准仍由引擎在批准时裁决；已凑够批准、等待合并的变更请求因此仍会出现在其他合格审核者的待我审核里。
- 变更请求表加「空间 + 状态」的索引；隐式记录按标记排除，规模预算见 ADMIN-US-248。
- 「我发起的」「全部」直接读只读投影 `admin_prs`（按作者过滤、按写入顺序分页），不在团队页窗口的 50 条里做筛选。`client/pr-view.ts` 的 `list()` 改为三组；分组名用「我发起的」，不用「提交」一词（术语表里它已让位给「版本」）。

**切换器计数**

- 接入 ADMIN-US-237 的 `client/space-directory.ts`：与空间清单、角色一起读、一起按用户缓存并记时间；展开切换器、重连、回到前台时刷新，当前空间另在收到 `prs`、`details`、`members`、`policy` 类的失效广播后刷新（成员与阶段配置的变化会改变审核资格）。离线显示缓存并标时间（C08）。数字只在大于 0 时显示。
- 当前空间的待我审核数经内核状态快照交出，键名进 ADMIN-US-227 的键清单与对称性测试；ADMIN-US-247 的概览读同一个值。

**在线成员**

- 在线载荷（`userId` 与查看位置、所在分支）由成员自己上报，`sessionsOf()`（`client/workspace-feed.ts`）不与频道会话的认证身份核对，显示出的成员身份可能被冒用（ADMIN-US-219 的已知局限）。顶栏在线成员（AC#5）只作协作提示，不据此做任何授权或审计判断；服务端校验 Presence 载荷不在本轮。
- 新增 `mountPresence(host, options)`（`client/presence-menu.ts`），由 `client/chrome.ts` 的 `presence()`、`onlineMembers()`、`location()` 搬来；挂 `headerEnd`，排在铃铛之后。沿用 testid `presence` 与每行的 `data-user-id`、`data-branch-id`（ADMIN-US-254）。
- 上报位置的时机从「变更请求页重绘时」改为内核按路由与当前分支上报：正在查看的变更请求取路由参数，正在查看的记录取变更请求页的选中记录，所在分支取内核状态（254 的字段）；显示沿用 ADMIN-US-254 的顺序「变更请求、记录、所在分支、在线」取一条，ADMIN-US-215 AC#1、AC#2 的记录上下文不削弱。`client/workspace-feed.ts` 的 `view()` 已做到与上次相同不重发。工作树标签页上报的所在分支是它所挂的分支。
- 折叠接 ADMIN-US-227 的级别：级别 1（小于 1024 像素）起顶栏不渲染在线成员，同步中心面板（ADMIN-US-231 的 `client/sync-center.ts`，放在空间布局的路由出口一层）在「身份与位置」区块之后渲染同一个组件；铃铛在各级别都保留。
- 实时连接不在已订阅状态时名单不可信（控制器的 `onFeedStatus()` 已有这个状态）：写明离线时无法显示在线成员，不显示 0 人。
- 人多时：顶栏至多显示 5 个头像，其余合成「+N」，人数照常写全数；展开的名单列出全部在线成员，我自己排第一，其余按名称排序，超过面板高度时在面板内滚动。按人数截断的规则在 `client/presence-menu.spec.ts` 里断言。

**旧入口下线**

- ADMIN-US-237 的路由清单（`client/space-directory.ts`）去掉阶段 1 的过渡段 `notifications`，旧地址在三端路由里重定向到变更请求页；三端侧栏随清单少一项，对称性扫描覆盖。`client/notifications-view.ts` 的整页视图删除，只留行渲染。变更请求页页眉不再挂在线成员下拉。ADMIN-US-237 AC#2 按路由清单比对侧栏，清单少了这一项，那条 AC 不用改写。

**离线与漏收**

- 通知与在线成员是元数据，只在内存里，不落盘：离线冷启动没有可显示的列表（AC#7）。广播不保证送达，漏收靠修订号跳号与重连后的 `catchUp()` 整页重读，是现有机制；内核在页面回到前台时再重读一次（ADMIN-US-227）。

**三端对称与依赖**

- 铃铛、在线成员、列表分组都是协作包里的一份原生 DOM。三端只有两个薄宿主（`shell/` 下的通知铃铛与在线成员，与 `shell/account-menu.*` 同构）和一条路由重定向，由 ADMIN-US-227 的对称性扫描覆盖。
- testid（建议）：铃铛 `shell-notifications`（带 `data-unread`），面板 `notification-panel`，行 `notification-row`（带 ADMIN-US-233 起的 `data-notice-kind` 与 `data-unread`），无权跳转时展开的详情 `notification-detail`，遗留通知详情里的动作 `notification-action`（带 `data-action`：`transfer`、`close`），筛选 `notification-filter`，列表分组 `change-request-group`（带 `data-group`），切换器行上的 `data-pending-review`；登记进 ADMIN-US-227 的契约文档。文案进 `messages.ts`，中文与英文各一份。
- 不依赖平台新能力，没有需要在 ADMIN-US-226 验证的假设。

**用例迁移**

- `client/notifications-view.spec.ts` 与 `client/chrome.spec.ts` 的在线成员用例随组件搬迁。`e2e/collaboration.spec.ts` 的「Broadcast 驱动刷新…」「Presence 显示在线成员与查看位置…」「两个空间之间切换保留本机分支并隔离查询、通知与在线成员」三条，断言改到顶栏的铃铛与在线成员，登记进 ADMIN-US-228 的迁移清单。

## 实现文件

- `rxdb-admin-template/packages/collaboration/src/client/notification-bell.ts`（新增）—— `mountNotifications()`：铃铛、面板、三个筛选、去向与已读；去向按功能权限表判定，无权时展开详情；遗留通知的行内移交与关闭
- `rxdb-admin-template/packages/collaboration/src/client/presence-menu.ts`（新增）—— `mountPresence()`：顶栏在线成员，供同步中心面板复用
- `rxdb-admin-template/packages/collaboration/src/client/presence-menu.spec.ts`（新增）—— 头像至多 5 个与「+N」、名单排序
- `rxdb-admin-template/packages/collaboration/src/client/notifications-view.ts` —— 整页视图删除；各故事的类别文案、去向与 ADMIN-US-254 的遗留通知行内动作并入按类别登记的行渲染
- `rxdb-admin-template/packages/collaboration/src/client/chrome.ts` —— `presence()`、`onlineMembers()`、`location()` 移出
- `rxdb-admin-template/packages/collaboration/src/client/pr-view.ts` —— `list()` 分三组；按地址上的讨论标识定位
- `rxdb-admin-template/packages/collaboration/src/client/mount.ts` —— `openNotice()` 与页面内的位置上报移除
- `rxdb-admin-template/packages/collaboration/src/client/controller.ts` —— 未读筛选与待我审核的读取；位置上报交给内核
- `rxdb-admin-template/packages/collaboration/src/client/space-directory.ts`（由 ADMIN-US-237 新增）—— 各空间待我审核数的读取与缓存；路由清单去掉通知一项
- `rxdb-admin-template/packages/collaboration/src/client/space-switcher.ts`（由 ADMIN-US-237 新增）—— 每个空间旁的待我审核数、更新时间与延迟说明
- `rxdb-admin-template/packages/collaboration/src/client/sync-workbench.ts`（由 ADMIN-US-227 新增）—— 状态快照增加当前空间的待我审核数；按路由与分支上报位置
- `rxdb-admin-template/packages/collaboration/src/client/sync-center.ts`（由 ADMIN-US-231 新增）—— 折叠后渲染在线成员名单
- `rxdb-admin-template/packages/collaboration/src/reader.ts` —— 按已读状态读取通知；调用待我审核的两个读取函数；按作者分页读取变更请求
- `rxdb-admin-template/packages/collaboration/src/messages.ts` —— 铃铛、筛选、分组、切换器计数与在线成员的中英文词条
- `rxdb-admin-template/supabase/migrations/`（新增一条迁移）—— 待我审核的两个读取函数及其授权，变更请求表的状态索引
- `rxdb-admin-template/deploy/migrations.json` —— 登记新迁移的回滚说明
- `rxdb-admin-template/apps/react/src/app/shell/`、`rxdb-admin-template/apps/angular/src/app/shell/`、`rxdb-admin-template/apps/vue/src/app/shell/` —— 各新增通知铃铛与在线成员两个薄宿主及其单测（新增）
- `rxdb-admin-template/apps/react/src/app/app.tsx`、`rxdb-admin-template/apps/angular/src/app/app.ts`、`rxdb-admin-template/apps/vue/src/app/app-layout.vue` —— 两个宿主挂到 `headerEnd`
- `rxdb-admin-template/apps/react/src/app/router.tsx`、`rxdb-admin-template/apps/angular/src/app/app.routes.ts`、`rxdb-admin-template/apps/vue/src/app/router.ts` —— 旧通知地址重定向到变更请求页
- `rxdb-admin-template/packages/collaboration/src/server/read-projections.integration.spec.ts` —— 先写红测试：待我审核读取函数与引擎裁决的对照矩阵；非成员与只读成员的负例
- `rxdb-admin-template/packages/collaboration/src/client/notifications-view.spec.ts`、`rxdb-admin-template/packages/collaboration/src/client/chrome.spec.ts` —— 用例随组件搬迁；类别登记表的完备性测试；每个类别的去向对五个预设角色的判定
- `rxdb-admin-template/packages/collaboration/e2e/collaboration.spec.ts` —— 三条现有用例的断言改到顶栏
- `rxdb-admin-template/packages/collaboration/e2e/shell/`（由 ADMIN-US-225 新增）—— 三端同一份铃铛、分组、切换器计数与在线成员用例
- `rxdb-admin-template/packages/collaboration/README.md` —— 铃铛与在线成员的 testid 契约

## References

- [同步、空间与分支体验重做：方案与实施计划](../../plans/sync-workbench-redesign-tasks.md)：信息架构（顶栏、折叠优先级、待办入口分工、路由的过渡段）、阶段 6
- [协作共享契约](../../collaboration-contract.md)：C05 修订第 ① 项（排除名单）、C07「需要处理与通知」「显式边界」、C08「授权来源」、C09「可见性与保留」
- [Admin 产品决策](../../decisions.md)：D-15、D-17、D-18
- [ADMIN-EPIC-009](../../epics/ADMIN-EPIC-009.md)
- 前置：[ADMIN-US-237 空间切换器、空间路由与上下文恢复](ADMIN-US-237-space-switcher-routes-restore.md)
- 前置：[ADMIN-US-214 评论通知与增强讨论协作](ADMIN-US-214-comment-notifications.md)
- 前置：[ADMIN-US-215 在线成员与当前查看状态](ADMIN-US-215-presence.md)
- 前置：[ADMIN-US-254 团队分支：看见同事在改什么，并能移交](ADMIN-US-254-team-branches-transfer.md)（在线位置的所在分支、排除名单、分支移交通知与遗留通知的行内移交、关闭动作）
- 前置：[ADMIN-US-231 同步中心](ADMIN-US-231-sync-center.md)（折叠后的在线成员名单）
- 前置：[ADMIN-US-233 权限变化的即时反馈](ADMIN-US-233-permission-change-feedback.md)（通知行的类别列与角色变更通知）
- 前置：[ADMIN-US-235 合并之后的本机落地](ADMIN-US-235-after-merge-local-landing.md)（通知扣除机制）
- 前置：[ADMIN-US-262 一步送审与请求合并](ADMIN-US-262-one-step-submit-request-merge.md)（被请求审核、被请求合并与有新版本的写入）
- 前置（阶段 6 内的顺序）：[ADMIN-US-263 审核一屏完成：合并条件清单、批准并合并与自动合并](ADMIN-US-263-single-screen-review-merge-checklist.md)（被提及、被退回修改、已合并、后续阶段可以审核了与自动合并已失效的写入；通知的落点）
- 相关：[ADMIN-US-264 主干无冲突前进时保留已有批准（空间开关）](ADMIN-US-264-keep-approvals-on-clean-advance.md)（待我审核按批准基准判断）
- 相关：[ADMIN-US-227 同步工作台内核、三端同名绑定与顶栏同步组](ADMIN-US-227-sync-workbench-kernel-bindings-header.md)（内核、`headerEnd`、折叠级别与 testid 契约）
- 前置（阶段 3、4）：[ADMIN-US-243 空间设置：主干保护与审批阶段配置](ADMIN-US-243-space-settings-protection-stages.md)、[ADMIN-US-245 邀请：按角色、落地卡片一键加入](ADMIN-US-245-role-based-invite-landing-card.md)（主干保护变更、邀请被拒绝的通知类别）、[ADMIN-US-248 空间规模、配额与保留](ADMIN-US-248-space-scale-quota-retention.md)（列表读取的规模预算、用量接近上限通知）
- 前置（阶段 4）：[ADMIN-US-261 直接推送到主干](ADMIN-US-261-direct-push-to-main.md)（隐式变更请求的标记；不进本轮时 AC#2 的隐式部分不适用）
- 相关：[ADMIN-US-242 按角色显隐：菜单、路由、顶栏与页面入口同一口径](ADMIN-US-242-role-based-visibility.md)（通知去向按功能权限表判定）、[ADMIN-US-247 团队空间的搜索、概览与命令面板](ADMIN-US-247-team-space-search-dashboard.md)（概览读同一个待我审核数）
- 相关：[ADMIN-US-244 自助创建团队空间与空间生命周期](ADMIN-US-244-self-serve-team-space-lifecycle.md)（通知类别）、[ADMIN-US-266 个人空间：每个账号自带、推送即上云](ADMIN-US-266-personal-space.md)（个人空间不出现铃铛）
- 相关：[ADMIN-US-228 术语一次切换与协作用例迁移](ADMIN-US-228-terminology-switch-e2e-migration.md)、[ADMIN-US-225 三端全栈验收基座、角色预置账号与旧验收证据连续性](ADMIN-US-225-fullstack-acceptance-base-evidence-continuity.md)、[ADMIN-US-232 需要处理：分叉、结果不确定与会话过期](ADMIN-US-232-needs-attention-divergence-uncertain-session.md)
- 旧故事：[ADMIN-US-219 协作读取、实时与身份校验改用 Supabase 原生能力](ADMIN-US-219-supabase-native-read-realtime.md)（广播、Presence 与补齐机制，不变）
