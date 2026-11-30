---
id: ADMIN-US-263
title: 审核一屏完成：合并条件清单、批准并合并与自动合并
status: Backlog
priority: High
epic: ADMIN-EPIC-009
created: 2026-11-29
updated: 2026-11-29
tags: [admin, review, approval, merge, collaboration]
dependsOn: [ADMIN-US-262, ADMIN-US-209, ADMIN-US-212, ADMIN-US-216, ADMIN-US-241, ADMIN-US-255, ADMIN-US-235]
capabilities: []
---

# 用户故事：审核一屏完成：合并条件清单、批准并合并与自动合并

## 作为/我想要/以便

**作为** 审核者，或有合并权的成员
**我想要** 打开一条变更请求就在一屏里看到改了什么、离合并还差哪一项，并用一个按钮给出结论
**以便** 不用切页签、选阶段，也不用靠点一下「合并」看报什么错来判断能不能合并

## 背景

- 交付阶段：阶段 6，顺序与出口见[计划](../../plans/sync-workbench-redesign-tasks.md#分阶段交付)；归属 [ADMIN-EPIC-009](../../epics/ADMIN-EPIC-009.md)。阶段 6 的出口里，「受邀者批准并合并」与「无人可批准时清单给出出路」由本故事交付。该 Epic 改动服务端的审核与合并语义，本故事的三处服务端改动（批准归入阶段、批准并合并、自动合并）纳入它的安全评审。
- 承接的旧验收：ADMIN-US-216 AC#5（审核者手选阶段）；ADMIN-US-208 AC#1（四页签布局）。「只在部分阶段合格的人不能伪造其他阶段的完成」这条保证保留，由本故事 AC#4 重新验收；讨论、版本、改动、检查四类内容都保留，只是不再分页签。旧故事保持 Done 留档，本故事交付时在对应旧 AC 旁注明接替关系。
- 现状（布局与清单）：变更请求详情在协作包 `rxdb-admin-template/packages/collaboration/src/` 下的 `client/pr-view.ts`（本节其余路径同此前缀）。`detail()` 把讨论、提交、数据变更、检查做成四个页签，页签下面常驻一块「审核与合并」（`reviewControls()`）。这块清单只有三类行：合并预览是否当前、未解决冲突与检查错误的个数、各阶段的批准人数；未解除的退回修改另起一块，必须处理的讨论只在「讨论」页签里看得到。合并按钮只在预览过期时停用，其余条件不满足时照样可点，点了才由服务端报原因；现有浏览器用例「两阶段审批、在线成员和越权合并拒绝」就是点合并、再断言报错文字。
- 现状（阶段与结论）：审核者在「审批阶段」下拉里自己选阶段（`reviewActions()`），`review` 命令带阶段标识，服务端只核对他在不在该阶段的名单里、前置阶段是否完成（`server/governance.ts` 的 `review()` 与 `assertStage()`）。进度按「阶段 × 审核者」各取最新一条（`approval.ts` 的 `stageProgress()`），同一个人先后选两个阶段各批准一次，两个阶段都算他：`server/engine.spec.ts` 的两条多阶段用例与浏览器用例「两阶段审批…」「六项权限独立生效…」都靠这一点通过。批准与合并是两条命令（`review`、`merge`），各自加锁（`server/scope.ts`）、各留一条审计（`server/engine.ts` 的 `execute()`）；没有自动合并。
- 现状（评论）：发表评论要手填「记录标识」与「字段名」，提及成员是单选下拉，回复不能提及（`discussions()`、`thread()`）；服务端的 `thread`、`reply` 命令早已接受多名被提及人（`server/input.ts`，至多 100 人）。讨论上的定位显示的是记录标识与字段名原文。
- 规则来源：批准归入阶段、批准并合并与自动合并见[共享契约的下一版规则](../../collaboration-contract.md#下一版规则) C05 修订第 ②、④ 项与 C06 补充第 ② 项；没有合格审核者时的两条出路见 C10；各入口所需权限见 C08 的功能权限表；自己合并之后的本机落地见 C07 的例外。方向见[决策](../../decisions.md#d-14单一数据通道) D-19：合并权不被便捷入口放宽。

## 范围边界

### In Scope

- 变更请求详情改为一屏：标题与状态、合并条件清单与结论动作、改动（每条就地带检查结果）、讨论；版本列表与历史合并预览收进可展开区。四个页签下线
- 合并条件清单：逐项写明是否满足与原因；条件不全时合并按钮停用并指向第一项未满足的条件；清单与服务端拒绝合并的原因出自同一份规则
- 某个审批阶段没有任何还能批准的合格成员时，清单写明这一点并给出「邀请审核者」「修改主干保护」两条出路
- 批准由服务端归入阶段：审核者不再选择阶段；每名审核者的批准只计入一个阶段
- 「批准并合并」：审核者同时有合并权、且只差自己这一个批准时，一次请求完成批准与合并，要么都生效、要么都不生效
- 「通过后自动合并」：有合并权的成员按变更请求开启与关闭；最后一个批准到位时由服务端合并，合并人记为开启者；开启者失去合并权或来源有新版本时失效并通知
- 在改动上直接评论：从记录或字段发起，定位自动带上；评论与回复可以提及多名成员；定位用记录显示名与字段标签显示
- 离线时新增的结论入口停用并写明原因；结果不确定时不显示成功
- 空间设置页的「合格审核者不足」提示改按一人只计一个阶段判断

### Out of Scope

- 送审、请求合并、撤回，以及「预览待刷新」与合并预览的惰性重算（[ADMIN-US-262](ADMIN-US-262-one-step-submit-request-merge.md)）；本故事的清单只显示这一状态
- 差异的业务语言呈现与冲突的逐项选择（[ADMIN-US-255](ADMIN-US-255-readable-diff-conflict-resolution.md)）；本故事在它的改动表上加评论入口
- 审核资格的排除名单：变更请求作者、分支当前与历任所有者、来源版本的作者（[ADMIN-US-254](ADMIN-US-254-team-branches-transfer.md)）；本故事直接使用
- 主干无冲突前进后保留已有批准（[ADMIN-US-264](ADMIN-US-264-keep-approvals-on-clean-advance.md)）
- 合并成功之后的本机落地（[ADMIN-US-235](ADMIN-US-235-after-merge-local-landing.md)）；结果不确定的确认与重试（[ADMIN-US-232](ADMIN-US-232-needs-attention-divergence-uncertain-session.md)）
- 变更请求列表的分组与「待我审核」、通知进铃铛与其余通知类型（[ADMIN-US-265](ADMIN-US-265-review-inbox-notifications-presence-in-shell.md)）；本故事只新增「自动合并已失效」一类通知，进现有通知列表
- 主干保护三档与阶段配置（[ADMIN-US-243](ADMIN-US-243-space-settings-protection-stages.md)）；直接推送（[ADMIN-US-261](ADMIN-US-261-direct-push-to-main.md)）
- 退回修改、撤销阻塞意见、必须处理的讨论的聚合规则：不变（[ADMIN-US-209](ADMIN-US-209-review-approval.md)、[ADMIN-US-208](ADMIN-US-208-data-pr-discussion-comments.md)，契约 C05）
- 作者批准自己的变更请求：不提供
- 自动合并在批准以外的时机触发（必须处理的讨论被解决、阻塞意见被撤销、合并预览被刷新之后条件才凑齐）：不在本轮，这些情形由有合并权的成员手动合并
- 批量审核、一次合并多条变更请求、定时合并：不在本轮

### 前置的平台能力

- 不依赖平台新能力。「批准并合并」与自动合并在一个请求里依次做批准与合并，Edge 资源以 [ADMIN-US-226](ADMIN-US-226-tech-validation-platform-gap-stories.md) 的 V6（上传、生成合并预览、合并的复合请求）为上界；V6 不通过时这两项按它的处置改期，其余 AC 不受影响。

## 验收标准

| #   | 前置条件                                                                                                                                                                                    | 操作                                                                                                                                                                                       | 预期结果                                                                                                                                                                                                                                                                                                                                                                                                          | 状态 |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| 1   | 需要审核的空间；一条待审核的变更请求，改了 3 条记录，其中 1 条有检查未通过，另有 2 条讨论；审核者在线，视口宽 1280 像素与 375 像素各一次                                                    | 打开这条变更请求；随后断网                                                                                                                                                                 | 不切换任何页签即可看到标题与状态、合并条件清单、改动与讨论；改动按记录与字段列出，检查未通过的那条就地标出原因；版本列表与历史合并预览在可展开区里，默认收起。页面上没有页签，也没有阶段选择。375 像素下各区块纵向排列，清单排在改动之前，页面没有横向滚动条。断网后已读到的内容仍可阅读并写明离线；批准、退回修改、合并与评论入口保留但停用，读屏读出离线原因；不排队任何结论，恢复联网后不自动发出              | ⬜   |
| 2   | 同一条变更请求先后处于四种状态：有 1 处未解决的冲突；冲突已解决但有 1 项检查未通过；检查通过但有 1 条未解除的退回修改与 1 条未解决的必须处理的讨论；以上都已处理、只差 1 人批准。合并者在线 | 每种状态下查看合并条件清单与「合并到主干」按钮，并用键盘聚焦按钮；再绕过界面直接调用合并命令；最后补上那 1 人的批准                                                                        | 清单逐项列出合并预览是否最新、冲突、检查、退回修改、必须处理的讨论与各审批阶段，每项用文字加图标标明已满足、未满足或等待中；退回修改写明是谁，讨论写明条数并可跳到那条讨论，阶段写明已有几人、还差几人。按钮保留、可聚焦但停用，原因文字写明第一项未满足的条件，点它跳到清单上的那一项。直接调用每次都被服务端拒绝，拒绝原因与清单上第一项未满足的条件是同一项，主干与变更请求不变。批准补上后按钮可用            | ⬜   |
| 3   | 两个空间：需要审核的空间里，除作者外没有任何持有审核权的成员；多级审批的空间里，两个阶段各需 1 人，合格的审核者只有 1 人，他已经批准                                                        | 管理员与编辑者各自查看两条变更请求的合并条件清单；之后管理员邀请进一名审核者                                                                                                               | 缺人的阶段写明「当前没有可以批准此变更的成员」。管理员看到两条出路：「邀请审核者」打开成员与角色页的邀请，「修改主干保护」打开空间设置。编辑者看到同样的说明与管理员名单，没有这两个入口。新审核者加入后各端不刷新，清单改为列出可以批准的成员；空间设置页对第二个空间的配置显示合格审核者不足的警告                                                                                                              | ⬜   |
| 4   | 多级审批的空间：两个阶段有先后，都不指定审核人，各需 1 人；另一个空间的第二阶段只指定了审核者丙。审核者甲、乙、丙都不是作者                                                                 | 第一个空间：甲批准；甲再批准一次；乙批准。第二个空间：丙在第一阶段完成之前批准，第一阶段完成后丙再批准。甲再绕过界面发一条带阶段标识的批准                                                 | 甲的批准计入第一阶段，清单写明他计入了哪个阶段；甲再次批准后仍只有第一阶段计他一人，第二阶段仍差 1 人，合并的直接调用被拒。乙的批准计入第二阶段，两个阶段都满足。丙的第一次批准被拒并写明在等哪个阶段，第二次计入第二阶段。带阶段标识的请求被服务端拒绝，审核记录不变                                                                                                                                             | ⬜   |
| 5   | 需要审核的空间；我是合并者，不是作者，打开一条只差我批准、其余条件都满足的变更请求；主干上另有 1 个他人的版本本机还没拉取；同一账号另开着一个标签页停在同一条变更请求                       | 点「批准并合并」，紧接着在另一个标签页也点一次。场景二：点击之前，另一名审核者刚发表了一条必须处理的讨论。场景三：请求已发出，响应丢失                                                     | 一次请求完成：变更请求变为已合并，审核记录里有我的批准，合并人是我；审计新增批准与合并两条；本机主干按 ADMIN-US-235 落到这次合并，结果提示逐条列出一并落地的那 1 个版本。另一个标签页的请求不产生第二个主干版本，页面显示已合并。场景二：整笔被拒，批准也没有记下，清单刷新并指向那条讨论；我仍可单独点「批准」。场景三：页面不显示已合并，本机主干不前进，「需要处理」出现一条；确认结果后批准与合并都只生效一次 | ⬜   |
| 6   | 需要审核的空间，需 1 人批准；合并者丁不是作者。分三个场景，各从一条待审核、尚无批准的变更请求开始                                                                                           | 场景一：丁开启「通过后自动合并」，随后审核者批准。场景二：丁开启后被管理员改为编辑者，随后审核者批准；之后管理员把丁改回合并者。场景三：丁开启后作者又推送了一个新版本                     | 场景一：批准到位后同一请求内由服务端合并；变更请求显示已合并，合并人是丁；审计同时写明批准人与开启者；丁与审核者的本机主干都不自动前进，各自的 ↓N 加一。场景二：批准照常记下，变更请求没有被合并；清单写明自动合并已失效与原因，丁与作者各收到一条通知；丁恢复合并权后自动合并不恢复，须重新开启，此时可由有合并权的成员手动合并。场景三：自动合并自动关闭，丁收到一条通知；仅主干前进、来源没有新版本时不关闭    | ⬜   |
| 7   | 只有编辑权的作者、没有合并权的审核者、只读成员各有一个有效会话，面对同一条待审核的变更请求                                                                                                  | 各自查找批准、退回修改、批准并合并、合并到主干、自动合并开关与评论入口；再绕过界面直接调用：作者批准自己的变更请求并开启自动合并，审核者合并、批准并合并与开启自动合并，只读成员批准与评论 | 作者：没有批准与退回修改，并写明作者不能审核自己的变更请求；没有合并入口与自动合并开关，只看得到自动合并是否已开启。审核者：有批准与退回修改，没有批准并合并、合并到主干与自动合并开关。只读成员：以上入口都没有。每一次直接调用都被服务端以无权限拒绝，审核记录、自动合并状态、变更请求与主干都没有变化                                                                                                          | ⬜   |
| 8   | 有评论权的成员打开一条待审核的变更请求，改动里有一条被修改了两个字段的记录                                                                                                                  | 在其中一个字段上点「评论」，写下意见并提及两名成员后发表；再对整条记录、对整条变更请求各发表一条；其中一名被提及的成员回复并提及第三名成员                                                 | 发表时不需要填写任何标识。三条讨论的定位分别显示为记录显示名加字段标签、记录显示名、整条变更请求；点定位回到改动里对应的那一行。被提及的成员各收到一条通知，打开后落在这条讨论上；回复里被提及的第三名成员同样收到。没有评论权的成员看不到评论入口                                                                                                                                                                | ⬜   |
| 9   | 三端（Angular / React / Vue）；ADMIN-US-225 预置的角色账号，另加一个两阶段的空间                                                                                                            | 运行同一份多角色审核用例                                                                                                                                                                   | 结果、文案与 testid 一致，任一端缺入口即失败                                                                                                                                                                                                                                                                                                                                                                      | ⬜   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据：尚未实现。交付时按 AC 编号补测试文件与复验命令，三端各有同层证据。

## 交付阶段

1. 一屏布局、合并条件清单、无人可批准时的出路、改动上评论：不含迁移与新命令，清单规则抽成前后端共用的函数。对应 AC#1～AC#3、AC#8。
2. 批准归入阶段：`review` 命令与阶段进度的推导，设置页的提示同步改口径。对应 AC#4。
3. 批准并合并与自动合并：两条新命令、一条迁移、一类新通知。对应 AC#5～AC#7。

三步可以分开合入；全部 AC 通过后故事才标 Done。

## 技术笔记

未带前缀的路径相对协作包源码 `rxdb-admin-template/packages/collaboration/src/`；以 `supabase/`、`deploy/`、`e2e/` 开头的分别相对产品根 `rxdb-admin-template/` 与协作包根。服务端代码里变更请求仍叫 pr，合并预览叫 candidate，分支叫 task。

**合并条件：一份规则，两处使用**

- 新增 `merge-conditions.ts`（与 `approval.ts` 同级，服务端与浏览器都引用）。一个纯函数，入参是变更请求、当前合并预览、来源头与主干头、策略、成员、审核记录、讨论与审核资格名单，返回有序的条件列表：每项有条件键、状态（已满足、未满足、等待中）与原因的参数。顺序沿用今天 `server/governance.ts` 的 `mergeGuards()`：变更请求在待审核 → 合并预览是最新的（`currentCandidate()` 的四项比对）→ 没有未解决的冲突 → 检查通过 → 没有未解除的退回修改 → 必须处理的讨论都已解决 → 各审批阶段满足。
- `mergeGuards()` 改为取这份列表里第一项未满足的条件，按现有错误码拒绝（`state`、`stale`、`conflict`、`checks`、`review`、`thread`、`approval`）；`client/pr-view.ts` 用同一份列表画清单与按钮的停用原因。先写一份矩阵用例：对每种状态，界面上第一项未满足的条件与服务端的拒绝码一一对应（AC#2）。
- 数据都已在手：变更请求详情（`model.ts` 的 `PullRequestDetail`：合并预览摘要、审核记录、讨论）与团队页（策略、成员、主干头、来源分支）。`reader.ts` 的 `prDetail()` 今天推导的 `governance`（阻塞意见与阶段进度）改为输出这份条件列表。ADMIN-US-262 的「预览待刷新」是「合并预览是最新的」这一项的未满足状态，文案与刷新动作由 262 提供。
- 停用的按钮用 ADMIN-US-227 起的写法：`aria-disabled` 加 `aria-describedby` 指向原因，不用原生 `disabled`（停用后不可聚焦）。

**批准归入阶段（C05 修订第 ② 项）**

- `review` 命令去掉阶段标识（`model.ts`、`server/input.ts`）。`parseCommand()` 对多余字段一律拒绝，带阶段标识的请求因此得到 `invalid`（AC#4 的负例）。
- 归入是推导，不写在审核行上。`approval.ts` 的 `stageProgress()` 从「阶段 × 审核者各取最新」改为「每名审核者只取最新一条有效批准」，再按服务端接受顺序逐条归入：前置阶段已完成、本人在该阶段合格（阶段不指定审核人，或名单里有他）、尚未满员的最靠前阶段。一轮归入使某个阶段完成后，再给还没归入的批准找位置，直到没有变化。有人的批准失效（撤权、资格变化）后，后面的批准自动补位，不需要任何人重新操作。审核行只追加的约定不变；`stage_id` 列保留但不再参与计数，新行写空串（撤销阻塞意见今天就是这样写）。
- 批准时的门取代 `assertStage()`：本人至少在一个前置已完成的阶段合格，否则拒绝并写明在等哪个阶段（保留 ADMIN-US-216 AC#1 的先后语义）；不在任何阶段名单内的照旧以无权限拒绝。阶段已满时批准照常接受、暂不计入。退回修改不绑定阶段，资格是持有 review、不在排除名单内、至少在一个阶段合格，与今天相同。零个阶段（直接推送）时批准照常接受，只用于解除自己的退回修改，清单写「不需要批准」。
- 这是一次收紧。存量策略里同一个人被两个阶段同时依赖的配置（例如现有用例里「两人会签」含甲乙、「指定复核」只指定乙），升级后永远差一人；升级时进行中的变更请求按新规则重算，只会变严。AC#3 的清单与设置页的提示负责把它说出来。
- 已知限制：按接受顺序就近归入不是最优匹配。阶段一不指定审核人、阶段二只指定甲、两者并行时，甲先批准会被归入阶段一，阶段二从此没有人可批；清单会如实显示并给出出路。是否把规则改为「本人被指定的阶段优先」需产品负责人确认；调整时只改 `stageProgress()` 一处，AC#4 的断言不变。

**没有可以批准的成员**

- 每个未完成的阶段另算「还能批准的成员」：有效成员、持有 review、不在 ADMIN-US-254 的排除名单内、在该阶段合格、且他最新的有效批准还没有计入别的阶段。为空即显示 AC#3 的说明。数据来自在线读到的成员列表与分支行上的名单；离线时不显示这一项的推断。
- 两条出路的链接指向 ADMIN-US-245 的邀请与 ADMIN-US-243 的设置页，只对持有 manage 的成员渲染（C08：纯管理入口对无权者隐藏）；其他人看到管理员名单。
- 设置页的「合格审核者不足」提示（ADMIN-US-243 AC#5 的第三种情形）同步改口径：把全部阶段放在一起，按一人只计一个阶段判断凑不凑得齐，复用同一个归入函数。

**批准并合并（C05 修订第 ④ 项、C06 补充第 ② 项）**

- 新增命令（建议名 `approve_merge`），字段是 `review` 批准与 `merge` 的并集。引擎在同一份状态副本上先执行批准、再执行合并，任一步拒绝则整条命令拒绝、什么都不写。`server/engine.ts` 的 `execute()` 今天每条命令只追加一条审计：为它追加两条（动作仍是 `review` 与 `merge`，带同一个操作标识），回执一条。它不是新的写入入口，合并一步走的就是 `merge()` 与 `mergeGuards()`。
- 加锁取 `merge` 的集合与顺序（`server/scope.ts`）：变更请求行 → 主干引用排他锁 → 来源分支引用共享锁 → 合并预览、审核记录、讨论。预读同 `merge`（`governancePlan()` 声明的三方输入）。
- 按钮是否出现由条件列表给出：我持有 review 与 merge、是合格审核者、把我的批准算进去之后全部条件满足；否则只有「批准」。成功后的本机落地、结果提示与跨标签页只落一次用 ADMIN-US-235 的那一套；结果不确定走 ADMIN-US-232，确认成功之前不显示已合并。

**通过后自动合并**

- 状态记在变更请求行上：开启者、开启时他的授权代次、开启时的来源头。新增命令（建议名 `auto_merge`）开启与关闭：开启须持有 merge、变更请求在待审核、空间至少有一个审批阶段；关闭可以是开启者本人或任一持有 merge 的成员。两者都留审计。
- 触发只在批准命令里。`review` 的加锁改为先锁变更请求行，读到自动合并标记后再决定：带标记时按 `merge` 的集合与顺序加锁（主干引用排他锁先于来源分支引用），不带标记时与今天相同。批准写入后条件全部满足，就在同一事务里以开启者的身份执行 `merge()`：先复核开启者仍是有效成员、持有 merge、授权代次与开启时相同，来源头与开启时相同；合并版本的作者与回执里的合并人是开启者，合并审计同时带批准人。
- 复核不过则只记批准、不合并：清掉标记并记下原因，给开启者与作者各写一条通知，类别为「自动合并已失效」，载荷只有变更请求标识与原因码。通知行的类别列与载荷列由 ADMIN-US-233 的迁移交付，本故事只加一个类别与它在 `client/notifications-view.ts` 里的渲染。
- 来源有新版本时关闭：ADMIN-US-262 的上传事务已经锁着该分支名下的变更请求行，在那里清掉标记并通知开启者。成员命令不碰变更请求行（有界成本），所以开启者被降权不会立即清标记，而是在下一次触发时复核；清单渲染时用同一条件提前显示「已失效」。
- 批准以外的命令使条件凑齐时不触发。清单此时显示全部满足，由有合并权的成员手动合并。
- 自动合并不属于 C07 的例外：开启者与批准人的本机都不快进，↓N 照常加一。

**一屏布局**

- `client/pr-view.ts`：`detail()` 去掉 `tabList()` / `tabPanel()` 与 `tab` 状态，改为纵向区块；`reviewControls()` 改成清单加结论动作，宽屏下在右侧一栏并随滚动停留，窄屏排在改动之前；`reviewActions()` 的阶段下拉删除。`commits()` 与 `candidateHistory()` 收进一个可展开区，沿用 `lazyDetails()` 只在展开时读取，首屏请求数不因合并页签而增加。`checks()` 的结果并到改动表对应的行上，清单里的检查一项链接到这些行。
- 改动表是 ADMIN-US-255 交付的那一份（`client/diff-table.ts`）。本故事给它加两样东西：行上的评论入口（记录级与字段级），以及供讨论回跳的定位锚点。
- 评论：发起时带上当前合并预览、记录与字段，`thread` 命令不变；`discussions()` 里手填的「记录标识」「字段名」两个输入框删除。提及改为多选，候选是有效成员；`thread()` 的回复今天固定发空的提及列表，改用同一个多选。定位的显示用 `client/records-view.ts` 的 `titleOf()` 与 `client/labels.ts` 的 `fieldText()`。
- 权限判定读 ADMIN-US-242 的功能权限表（`space-features.ts`），登记「批准并合并」（review 与 merge）与「开启自动合并」（merge）两行，各带负例标题（AC#7）。

**迁移与读面**

- 一条迁移：`admin_private.prs` 增加自动合并的三列，只读投影 `public.admin_prs` 带出开启者；幂等，并登记到 `deploy/migrations.json`。专用角色对 `prs` 已有表级读写权限（`supabase/migrations/202611180001_service_role.sql`），不用补授权；ADMIN-US-220 AC#4 的权限清单复验。

**三端对称**

- 页面是协作包里的一份原生 DOM，三端沿用 ADMIN-US-237 的变更请求页宿主，不各写一份。testid（建议）：清单 `merge-checklist`，每项 `merge-condition`（带 `data-condition` 与 `data-state`），动作 `review-approve`、`review-return`、`review-approve-merge`、`merge-to-main`、`auto-merge-toggle`，改动行上的 `change-comment`；登记进 ADMIN-US-227 的契约文档。文案进 `messages.ts`，中文与英文各一份。

**用例迁移**

- 改写：`server/engine.spec.ts` 的两条多阶段用例与 `e2e/collaboration.spec.ts` 的「两阶段审批、在线成员和越权合并拒绝」「六项权限独立生效，指定审核人与并行人数门槛不能绕过」。它们靠同一名审核者先后满足两个阶段，改为多名审核者；前者「点合并看报错」的一步改为断言清单与停用原因。`client/pr-view.spec.ts` 的页签与审核区用例按新布局重写。ADMIN-US-216 AC#1、AC#2 的证据入口随之更新。
- 新增的并发用例放 `server/repository.integration.spec.ts`：批准并合并、自动合并分别与撤权、新的退回修改、必须处理的讨论重开、来源新版本、主干前进交错，与 ADMIN-US-212 AC#9 是同一组。

## 实现文件

- `rxdb-admin-template/packages/collaboration/src/merge-conditions.ts`（新增）—— 合并条件的有序列表，服务端的合并校验与浏览器的清单共用
- `rxdb-admin-template/packages/collaboration/src/merge-conditions.spec.ts`（新增）—— 先写红测试：各状态下的条件顺序、第一项未满足的条件与拒绝码的对应
- `rxdb-admin-template/packages/collaboration/src/approval.ts` —— `stageProgress()` 改为一人只计一个阶段的归入推导；新增各阶段「还能批准的成员」
- `rxdb-admin-template/packages/collaboration/src/approval.spec.ts`（新增）—— 归入的顺序、补位、前置阶段、指定审核人与已知限制的用例
- `rxdb-admin-template/packages/collaboration/src/model.ts` —— `review` 命令去掉阶段标识；新增批准并合并、自动合并开关两条命令；`PullRequest` 增加自动合并状态；通知类别增加「自动合并已失效」
- `rxdb-admin-template/packages/collaboration/src/server/input.ts` —— 三条命令的字段校验
- `rxdb-admin-template/packages/collaboration/src/server/governance.ts` —— `review()` 的批准门取代 `assertStage()`；`mergeGuards()` 改用条件列表；批准并合并与自动合并的执行与复核
- `rxdb-admin-template/packages/collaboration/src/server/scope.ts` —— `review` 在带自动合并标记时按 `merge` 的顺序加锁；两条新命令的加锁
- `rxdb-admin-template/packages/collaboration/src/server/engine.ts` —— 一条命令写两条审计；自动合并失效通知
- `rxdb-admin-template/packages/collaboration/src/server/pg-workspace.ts` —— 变更请求行读写自动合并的三列
- `rxdb-admin-template/packages/collaboration/src/rows.ts` —— `prColumns` 与 `prOf()` 带上自动合并的开启者
- `rxdb-admin-template/packages/collaboration/src/reader.ts` —— `prDetail()` 输出合并条件列表
- `rxdb-admin-template/packages/collaboration/src/client/pr-view.ts` —— 四页签改为一屏；清单与结论动作；阶段下拉与手填定位删除；提及多选
- `rxdb-admin-template/packages/collaboration/src/client/diff-table.ts` —— 改动行上的评论入口与定位锚点
- `rxdb-admin-template/packages/collaboration/src/client/notifications-view.ts` —— 「自动合并已失效」通知的渲染
- `rxdb-admin-template/packages/collaboration/src/client/settings-view.ts`（由 ADMIN-US-243 新增）—— 「合格审核者不足」提示改按一人只计一个阶段
- `rxdb-admin-template/packages/collaboration/src/space-features.ts`（由 ADMIN-US-242 新增）—— 登记批准并合并与开启自动合并两行
- `rxdb-admin-template/packages/collaboration/src/messages.ts` —— 清单各项、停用原因、两个新动作与通知的中英文词条
- `rxdb-admin-template/supabase/migrations/`（新增一条迁移）—— 变更请求行的自动合并三列，`admin_prs` 投影带出开启者
- `rxdb-admin-template/deploy/migrations.json` —— 登记新迁移的回滚说明
- `rxdb-admin-template/packages/collaboration/src/server/engine.spec.ts` —— 多阶段用例改为多名审核者；批准并合并整笔成功或整笔拒绝；自动合并的复核与失效
- `rxdb-admin-template/packages/collaboration/src/server/repository.integration.spec.ts` —— 两条新命令与撤权、退回修改、讨论重开、来源新版本、主干前进的并发交错
- `rxdb-admin-template/packages/collaboration/src/client/pr-view.spec.ts` —— 页签与审核区用例按新布局重写
- `rxdb-admin-template/packages/collaboration/e2e/collaboration.spec.ts` —— 两条多阶段用例改写
- `rxdb-admin-template/packages/collaboration/e2e/shell/`（由 ADMIN-US-225 新增）—— 三端同一份多角色审核用例
- `rxdb-admin-template/packages/collaboration/README.md` —— 清单与结论动作的 testid 契约

## References

- [同步、空间与分支体验重做：方案与实施计划](../../plans/sync-workbench-redesign-tasks.md)：角色与显隐、阶段 6
- [协作共享契约](../../collaboration-contract.md)：C05 修订第 ②、④ 项，C06 补充第 ② 项，C07 的例外，C08 功能权限表，C10
- [Admin 产品决策](../../decisions.md)：D-19
- [ADMIN-EPIC-009](../../epics/ADMIN-EPIC-009.md)
- 前置：[ADMIN-US-262 一步送审与请求合并](ADMIN-US-262-one-step-submit-request-merge.md)
- 前置：[ADMIN-US-209 数据 PR 审核、批准与要求修改](ADMIN-US-209-review-approval.md)
- 前置：[ADMIN-US-212 有权限合并与原子提交](ADMIN-US-212-authorized-atomic-merge.md)
- 前置：[ADMIN-US-216 多级审批与可配置合并规则](ADMIN-US-216-multi-level-approval.md)
- 前置：[ADMIN-US-241 角色预设与成员管理](ADMIN-US-241-role-presets-member-management.md)
- 前置：[ADMIN-US-255 看得懂的差异与冲突处理](ADMIN-US-255-readable-diff-conflict-resolution.md)
- 前置：[ADMIN-US-235 合并之后的本机落地](ADMIN-US-235-after-merge-local-landing.md)
- 相关：[ADMIN-US-254 团队分支：看见同事在改什么，并能移交](ADMIN-US-254-team-branches-transfer.md)（审核资格的排除名单）
- 相关：[ADMIN-US-243 空间设置：主干保护与审批阶段配置](ADMIN-US-243-space-settings-protection-stages.md)（设置页、阶段配置与合格审核者提示）
- 相关：[ADMIN-US-242 按角色显隐：菜单、路由、顶栏与页面入口同一口径](ADMIN-US-242-role-based-visibility.md)（功能权限表）、[ADMIN-US-245 邀请：按角色、落地卡片一键加入](ADMIN-US-245-role-based-invite-landing-card.md)（邀请审核者的去处）
- 相关：[ADMIN-US-232 需要处理：分叉、结果不确定与会话过期](ADMIN-US-232-needs-attention-divergence-uncertain-session.md)、[ADMIN-US-233 权限变化的即时反馈](ADMIN-US-233-permission-change-feedback.md)（通知行的类别列）、[ADMIN-US-227 同步工作台内核、三端同名绑定与顶栏同步组](ADMIN-US-227-sync-workbench-kernel-bindings-header.md)（停用按钮的写法与 testid 契约）
- 相关：[ADMIN-US-226 阶段 0 技术验证与平台缺口立项](ADMIN-US-226-tech-validation-platform-gap-stories.md)（V6）、[ADMIN-US-225 三端全栈验收基座、角色预置账号与旧验收证据连续性](ADMIN-US-225-fullstack-acceptance-base-evidence-continuity.md)
- 后续：[ADMIN-US-264 主干无冲突前进时保留已有批准（空间开关）](ADMIN-US-264-keep-approvals-on-clean-advance.md)、[ADMIN-US-265 变更请求收件箱、通知与在线成员进入外壳](ADMIN-US-265-review-inbox-notifications-presence-in-shell.md)、[ADMIN-US-259 空间审计日志](ADMIN-US-259-space-audit-log.md)（批准并合并与自动合并的审计文案）
- 旧故事：[ADMIN-US-208 数据 PR 讨论、评论与变更定位](ADMIN-US-208-data-pr-discussion-comments.md)（AC#1 由本故事接替）、[ADMIN-US-214 评论通知与增强讨论协作](ADMIN-US-214-comment-notifications.md)（提及）
