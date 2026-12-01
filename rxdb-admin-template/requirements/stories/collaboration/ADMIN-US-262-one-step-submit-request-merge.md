---
id: ADMIN-US-262
title: 一步送审与请求合并
status: Backlog
priority: High
epic: ADMIN-EPIC-009
created: 2026-11-29
updated: 2026-12-01
tags: [admin, review, change-request, merge-preview, collaboration]
dependsOn: [ADMIN-US-207, ADMIN-US-229, ADMIN-US-233, ADMIN-US-242, ADMIN-US-243, ADMIN-US-257, ADMIN-US-259]
capabilities: []
---

# 用户故事：一步送审与请求合并

## 作为/我想要/以便

**作为** 分支的所有者（编辑者、合并者或管理员）
**我想要** 点一次就把分支交给别人审核或合并；之后我再推送、或者主干往前走了，都不用回来重做任何一步
**以便** 不再反复创建、请求、生成、过期、重来，审核者打开时看到的总是能下结论的内容

## 背景

- 交付阶段：阶段 6，顺序与出口见[计划](../../plans/sync-workbench-redesign-tasks.md#分阶段交付)；归属 [ADMIN-EPIC-009](../../epics/ADMIN-EPIC-009.md)。[ADMIN-US-263](ADMIN-US-263-single-screen-review-merge-checklist.md)、[ADMIN-US-264](ADMIN-US-264-keep-approvals-on-clean-advance.md)、[ADMIN-US-265](ADMIN-US-265-review-inbox-notifications-presence-in-shell.md) 以本故事为前置。它晚于阶段 5 的移交（[ADMIN-US-254](ADMIN-US-254-team-branches-transfer.md)）、接替（[ADMIN-US-257](ADMIN-US-257-succeed-reviewed-branch-with-trace.md)）、审计登记表（[ADMIN-US-259](ADMIN-US-259-space-audit-log.md)）与工作树（[ADMIN-US-260](ADMIN-US-260-worktree-parallel-editing-management.md)）：本故事里的「分支所有者」按当前所有者计，接替登记与再次推送同样在事务内重算预览，新命令登记进审计文案表，工作树内同样可用。
- 承接的旧验收：ADMIN-US-207 AC#1、AC#2、AC#3；ADMIN-US-211 AC#5（手动请求生成合并预览）。旧故事保持 Done 留档，本故事交付时在对应旧 AC 旁注明接替关系。四条的承诺都保留，只是合成一步：记下已接收的分支版本与主干版本并提示未推送的修改（207 AC#1）；再次推送更新同一条变更请求，旧预览、检查与批准过期，讨论与退回修改保留（207 AC#2）；预览未就绪或未通过时照样能进入审核并讨论，但不能批准与合并（207 AC#3）；预览不可变，记下输入版本、规则与生成者，检查针对同一份预览（211 AC#5）。
- 现状（三步分离）：作者要点三处、发三条命令（协作包 `rxdb-admin-template/packages/collaboration/src/`，本节路径同此前缀）。`pr` 建出草稿（`server/tasks.ts`，界面是 `client/pr-view.ts` 的 `openCreate()`）；`pr_state` 改为待审核；`candidate` 生成合并预览（`server/governance.ts` 的 `makeCandidate()`，界面是「生成合并候选并检查」）。顺序还有讲究：`pr_state` 每次都把当前预览清空，先生成预览再请求审核等于白做。
- 现状（反复过期）：作者每次再同步，`upload()` 把名下变更请求的预览清空；主干每前进一次，预览因目标版本不符而失效（`server/governance.ts` 的 `currentCandidate()`）。两种情况都要有人回到页面手点一次生成，否则批准与合并不可用，页面只写「已过期，必须重新生成并审核」。
- 现状（入口与通知）：创建入口的显隐与服务端判定不一致。`client/mount.ts` 的 `taskPr()` 以「云端分支头不是主干的根」为准，服务端 `pr` 命令以「分支头不等于起点」为准；主干已有版本之后新建、还没同步过的分支，按钮可见而必然被拒。已合并的分支仍显示创建入口，服务端 `pr` 命令也只拦草稿与待审核的重复、不拦已合并的分支。请求审核不通知任何审核者：`server/discussion.ts` 的 `notify()` 只发给订阅者与被提及者，新建的变更请求只有作者一人订阅。
- 规则来源：[决策](../../decisions.md#d-14单一数据通道) D-19（创建、请求审核、生成预览合一；上传时同一事务内重算；主干前进后惰性重算并记为触发者）。细则见[共享契约的下一版规则](../../collaboration-contract.md#下一版规则)：C04 的修订（生成时机、谁能触发、重算产生的是新预览）、C02 保留的「送审时写明服务端已接收的来源版本，并提示本机尚未推送的修改」、C07 的词汇、「审核中」状态与通知分工（被请求审核、被请求合并、我批准或退回过的变更请求有了新版本）、C08 的功能权限表（送审与请求合并只在团队空间）、C09（一条分支至多一条进行中的变更请求；送审与撤回的状态转换）、C10（直接推送空间里没有合并权的成员请求合并，不需要批准）、C11（工作树内可以送审与请求合并）。

## 范围边界

### In Scope

- 顶栏主动作：送审、推送并送审、请求合并、推送并请求合并、查看变更请求；显隐与停用原因和服务端用同一份判定
- 送审对话框：标题、说明、审核的是哪些已推送的版本、未推送修改的去向、谁能看到
- 一条服务端命令完成创建变更请求、进入审核中、生成合并预览与通知
- 分支与主干有冲突或检查不通过时照样能送审，批准与合并被拦下并写明原因
- 审核期间再次推送，以及 ADMIN-US-257 的接替登记：同一事务里更新变更请求并重新生成合并预览
- 主干前进后的「预览待刷新」与惰性重算：谁能触发、记为触发者、并发只生成一份
- 撤回，以及已关闭的变更请求一步重新进入审核中
- 升级前遗留的未送审变更请求的去向
- 被请求审核、被请求合并、有新版本三个通知类别的建立与写入
- 分三步的旧入口下线
- 额外工作树里同样可以送审、推送并送审与请求合并（C11）

### Out of Scope

- 审核界面、合并条件清单、批准并合并、自动合并、批准自动归入阶段、没有人能批准时的出路（[ADMIN-US-263](ADMIN-US-263-single-screen-review-merge-checklist.md)）；本故事交付时审核与合并沿用现有界面
- 主干无冲突前进时保留已有批准（[ADMIN-US-264](ADMIN-US-264-keep-approvals-on-clean-advance.md)）；本故事里重算之后一律按新预览重新批准
- 前置阶段完成后给后续阶段审核者的「后续阶段可以审核了」、自动合并失效等通知（[ADMIN-US-263](ADMIN-US-263-single-screen-review-merge-checklist.md) 登记的类别）；本故事在送审时只通知当下能批准的人
- 顶栏铃铛、「待我审核」筛选与变更请求页的分组（[ADMIN-US-265](ADMIN-US-265-review-inbox-notifications-presence-in-shell.md)，只负责呈现，不新增类别）；本故事写入的通知在现有通知入口里出现
- 个人空间：没有送审与请求合并（[ADMIN-US-266](ADMIN-US-266-personal-space.md)）
- 直接推送空间里有合并权的成员推送即进入主干与「合并到主干」（[ADMIN-US-261](ADMIN-US-261-direct-push-to-main.md)）
- 更新分支与接替（[ADMIN-US-256](ADMIN-US-256-update-branch-local-or-unreviewed.md)、[ADMIN-US-257](ADMIN-US-257-succeed-reviewed-branch-with-trace.md)）、冲突的逐项选择界面（[ADMIN-US-255](ADMIN-US-255-readable-diff-conflict-resolution.md)）；本故事只把有冲突的变更请求引到这条出路
- 推送本身、确认条与超限分批（[ADMIN-US-229](ADMIN-US-229-explicit-push.md)）；审核资格的收紧（[ADMIN-US-254](ADMIN-US-254-team-branches-transfer.md)）
- 一条分支同时有多条进行中的变更请求：不提供（C09）
- 送审时指定审核人、指派与催办，邮件通知：不在本轮
- 重算时沿用上一份预览里的冲突选择：不做，重算后要重新选择或更新分支（C04）

## 验收标准

| #   | 前置条件                                                                                                                                               | 操作                                                                                                                                                                                    | 预期结果                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | 状态 |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| 1   | 需要审核的空间；编辑者甲在自己的分支上，已推送 2 个版本，没有未推送修改，也没有进行中的变更请求；审核者乙在线；甲的同一账号另开着一个标签页            | 甲在两个标签页都点顶栏主动作「送审」打开对话框；在第一个标签页查看对话框、填写说明后确认，随后在第二个标签页点确认                                                                      | 对话框的标题一栏预填分支名，写明目标是主干、审核的是已推送的 2 个版本、本空间有查看权的成员都能看到。确认后一次完成：变更请求直接是审核中，已带合并预览与检查结果，页面写明预览对应的分支版本、主干版本与生成者甲，检查针对这份预览，不经过未送审的中间状态；主干与其他成员的 ↓N 不变。甲的芯片状态变为审核中，主动作变为「查看变更请求」，第二个标签页不刷新即同样变化；第二个标签页的确认不新建，直接打开已有的那条，云端只有 1 条变更请求。乙不刷新即收到 1 条被请求审核的通知，点开直达这条变更请求；甲自己没有通知                            | ⬜   |
| 2   | 同一空间；甲的分支上有 3 项未推送修改                                                                                                                  | 查看主动作并执行，确认。另做两次：在推送完成、送审发出之前断网，联网后再看主动作；推送完成、送审请求已发出但响应丢失，随后再保存 1 项，查看主动作与顶栏推送，再到「需要处理」里确认结果 | 主动作为「推送并送审」；对话框先列出将推送的 3 条记录，再写明推送后本空间成员可见、审核的是推送之后的版本。一次确认后推送与送审依次完成，不需要第二次点击，结果同第 1 条，↑0。断网的那次：3 项已推送，分支状态为已推送，没有变更请求，提示写明送审没有完成；联网后主动作为「送审」，再点不重复推送。响应丢失的那次：页面不显示已送审，「需要处理」出现一条结果待确认；确认之前主动作与顶栏推送都停用、可聚焦并写明先确认送审结果，新保存的 1 项留在本机、↑1；确认后云端只有 1 条变更请求，推送恢复可用                                             | ⬜   |
| 3   | 同一空间；一条分支与主干有 1 处同字段冲突；另一条分支并进主干后有 1 项数据检查不通过                                                                   | 两条分支各自送审；审核者乙尝试批准，合并者丙尝试合并；两人绕过界面针对这两份合并预览直接发送批准与合并                                                                                  | 两条都送审成功、进入审核中，可以讨论。页面用记录显示名与字段标签写明哪 1 处冲突、哪 1 项检查不通过，并写明各自的出路：冲突由分支所有者更新分支，或由分支所有者、有合并权的成员在合并预览里逐项选择；检查不通过由分支所有者修改后再推送。批准与合并的入口不可用并写明原因；直接发送的批准与合并被服务端拒绝；主干不变                                                                                                                                                                                                                               | ⬜   |
| 4   | 直接推送空间；编辑者甲（没有合并权）的分支已推送，另有 1 项未推送修改；合并者丙在线                                                                    | 甲查看主动作；用顶栏的推送推完这 1 项后再查看主动作，执行并确认；丙打开这条变更请求并合并                                                                                               | 推送前主动作为「推送并请求合并」，推送后为「请求合并」；对话框写明不需要批准、由有合并权的成员合并。确认后产生 1 条审核中的变更请求，已带合并预览；丙与其他有合并权的成员各收到 1 条被请求合并的通知，甲没有。丙不需要任何批准即可合并；合并后甲的分支状态为已合并，甲的 ↓N 加 1                                                                                                                                                                                                                                                                   | ⬜   |
| 5   | 需要审核的空间；甲的变更请求审核中：乙已批准，另一名审核者已退回修改，并有 1 条讨论                                                                    | 甲在该分支再保存 1 项，先打开变更请求查看；再推送，然后打开变更请求                                                                                                                     | 推送前页面写明本机还有 1 项未推送、审核的仍是已推送的版本。推送确认条写明会更新审核中的变更请求。推送后仍是同一条变更请求：分支版本与版本列表是最新的，合并预览已随这次推送重新生成，不出现没有预览的中间状态，甲不需要重新送审。乙此前的批准不再计入，要重新批准；退回修改与讨论都保留。乙与那名退回修改的审核者各收到 1 条「有新版本」通知，不再收到「被请求审核」；甲自己没有通知                                                                                                                                                               | ⬜   |
| 6   | 变更请求审核中，合并预览是当前的，乙已批准；随后另一条变更请求先合并，主干前进。分两种：与本分支没有同字段冲突；有 1 处同字段冲突                      | 依次由只读成员、审核者乙、分支所有者甲打开这条变更请求。另做一次：乙与合并者丙同时打开。乙再绕过界面发送两条重新生成合并预览的命令：一条带冲突选择；一条在预览仍是当前时发出            | 主干前进后，列表与页面都显示「预览待刷新」，批准与合并的入口不可用并写明原因，针对旧预览直接发送的批准与合并被服务端拒绝。只读成员打开不触发重算，页面写明等待分支所有者、审核者或有合并权的成员打开。没有冲突时乙打开即重算：新预览的生成者记为乙并留 1 条审计，变更请求仍是审核中；乙此前的批准不计入新预览，要重新批准。有冲突时乙打开不产生新预览，页面写明有冲突、等待分支所有者处理；甲打开后生成一份带冲突的预览，页面提示更新分支。同时打开只产生 1 份新预览，另一人不报错并看到同一份。乙的两条命令都被服务端拒绝，变更请求的当前预览不变 | ⬜   |
| 7   | 分五种：我在自己的命名分支上，它没有已推送的版本，也没有修改；分支已有审核中的变更请求；分支已合并；设备离线；审核者与只读成员（没有编辑权）的有效会话 | 各自查看顶栏主动作；第二种里我点「撤回」，再在已关闭的那条上点「重新打开」。审核者与只读成员绕过界面直接发送送审命令；编辑者对其他成员的分支、对已合并的分支直接发送送审命令            | 第一种：主动作保留、停用，读屏读出没有可送审的修改。第二种：主动作为「查看变更请求」；撤回后变更请求为已关闭，分支回到已推送，主动作恢复为「送审」，讨论与历史保留；重新打开后仍是同一条，回到审核中并带新生成的合并预览，审核历史保留，撤回前的批准不计入。第三种与第五种：没有主动作。第四种：主动作停用并写明离线，不排队，联网后不自动发送。直接发送的送审命令全部被服务端拒绝，云端没有新增的变更请求                                                                                                                                         | ⬜   |
| 8   | 升级前创建、仍未送审的变更请求两条：一条生成过合并预览，一条没有                                                                                       | 升级后查看列表、分支芯片与页面；对一条点「送审」并确认，对另一条点「撤回」                                                                                                              | 两条都显示为「未送审」，所属分支的状态为已推送，主动作与页面上的入口都是「送审」；对话框预填原来的标题与说明。确认后还是同一条变更请求，进入审核中并带合并预览，讨论保留，不新建第二条；撤回的那条变为已关闭。界面不再有分三步的旧入口：单独的创建、单独的请求审核、重开为未送审；合并预览不再需要手动生成，只在自动重算失败时出现「刷新合并预览」                                                                                                                                                                                                 | ⬜   |
| 9   | 三端（Angular / React / Vue）；ADMIN-US-225 预置的编辑者、审核者、合并者账号，需要审核与直接推送的空间各一个                                           | 以三个应用为目标运行同一份多账号用例（含第 3 条的真实冲突与第 6 条的主干前进），界面语言中文与英文各一遍                                                                                | 结果、文案与 testid 一致，只用键盘可以打开送审对话框并确认，停用的主动作读屏读出原因，没有未翻译的文字，任一端缺入口即失败；服务端命令与框架无关，注明只跑一份                                                                                                                                                                                                                                                                                                                                                                                     | ⬜   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据：尚未实现。交付时按 AC 编号补测试文件与复验命令，三端各有同层证据。AC#3、AC#6、AC#7 的绕过界面调用与 AC#1、AC#2 的「云端只有 1 条变更请求」在真栈（Supabase 加命令入口）上断言；送审与再次推送、并发重算的裁决在真实 PostgreSQL 的集成层断言。

## 交付阶段

1. 步骤一，服务端合一：送审命令、生成预览的公共函数、上传与状态变更同事务重算、`pr` 与送审拒绝已合并的分支、审核者触发重算的放宽与限制，以及 Edge 两档实测。对应 AC#3、AC#5、AC#6 的服务端断言与 AC#7 的绕过界面负例。这一步合入后旧界面照常可用：请求审核与再次推送之后预览已经生成好，手动生成仍可点。
2. 步骤二，主动作与对话框：判定纯函数、主动作位的五种动作、送审对话框、推送并送审与推送并请求合并、撤回与重新打开、升级前草稿的送审、分三步的旧入口下线。对应 AC#1、AC#2、AC#4、AC#7、AC#8。
3. 步骤三，预览待刷新与通知：列表与页面的待刷新、打开即重算、并发静默重读、三类通知的写入与文案。对应 AC#6 的界面部分，以及 AC#1、AC#4、AC#5 的通知部分。

三步可以分开合入，AC#9 的三端用例随每一步补齐；全部 AC 通过后故事才标 Done。

## 技术笔记

未带前缀的路径相对协作包源码 `rxdb-admin-template/packages/collaboration/src/`；以 `packages/`、`apps/` 开头的相对产品根 `rxdb-admin-template/`。

**主动作的判定：一份纯函数，前后端共用**

- 新增 `submission.ts`（服务端也要引用，不放 `client/`），做法同 `approval.ts`：引擎裁决与界面呈现用同一份规则。入参是主干保护档位（ADMIN-US-243 的 `protectionOf()`）、调用者的权限、分支（所有者、起点、云端头、状态）、该分支的变更请求、未推送条数与在线状态；返回动作与停用原因。按下表自上而下取第一条命中的：

| 条件                                     | 主动作                                                                                           |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------ |
| 在主干位置、不是分支所有者，或没有编辑权 | 无                                                                                               |
| 分支已合并、已归档、已删除或已被接替     | 无                                                                                               |
| 有审核中的变更请求                       | 查看变更请求                                                                                     |
| 有未送审（升级前的草稿）的变更请求       | 送审（直接推送空间为请求合并），作用于原来那一条                                                 |
| 直接推送空间，且有合并权                 | 合并到主干（ADMIN-US-261）；有未推送修改时停用：先推送；没有已推送的版本时停用：没有可合并的修改 |
| 没有已推送的版本，也没有未推送修改       | 送审或请求合并，停用：没有可送审的修改                                                           |
| 有未推送修改                             | 推送并送审；直接推送空间为推送并请求合并                                                         |
| 其余                                     | 送审；直接推送空间为请求合并                                                                     |

- 离线时除「查看变更请求」外一律停用，原因取 ADMIN-US-227 的 `offline`。推送本身被停用时（分叉、结果不确定等），「推送并送审」「推送并请求合并」随之停用并沿用推送的原因码；超过配额不停用推送（ADMIN-US-248：由服务端拒绝后进「需要处理」），组合动作在推送那一步被拒时停在原地，不发送审命令。
- 停用原因登记进 ADMIN-US-227 的停用原因表（`client/sync-reasons.ts`）。本故事新增一个原因码 `nothing-to-submit`（没有已推送的版本也没有未推送修改，文案写明保存修改后可送审），适用于送审与请求合并，排在表末、ADMIN-US-261 的 `nothing-to-merge` 之后（261 不进入本轮时排在 `nothing-to-push` 之后）。表中已有的 `session-expired`、`offline`、`grants-unknown`、`restore-unreconciled`（ADMIN-US-268 已登记）、`running`、`pending-request` 同样适用于送审与请求合并，登记时在这几行的适用命令里加上它们。`space-archived` 不适用：送审与请求合并需要 `edit`，空间归档期间授权快照不含 `edit`（ADMIN-US-271），按 C08 功能权限表里这一行「无权时入口不出现」处理，判定表第一行命中，送审、推送并送审、请求合并、推送并请求合并与「合并到主干」都不出现，由空间布局顶部的归档说明解释（ADMIN-US-242、ADMIN-US-271 的归档判定）；变更请求仍从侧栏「变更请求」进入。
- `client/mount.ts` 的 `taskPr()` 与它的 `ready` 判断删除，改用这份判定；它渲染的「创建或查看变更请求」入口在阶段 1 由 ADMIN-US-238 挂进实体页上方的上下文区，本故事交付时从那里撤下，由顶栏主动作接替，并在 ADMIN-US-238 AC#7 旁写明这个入口由本故事接替。任务状态条的版本信息行与「本机提交历史」已由 ADMIN-US-229 下线，版本标识、父链与作者的锚点由 229 的 `sync-result`（`data-branch-head`）与 [ADMIN-US-230](ADMIN-US-230-explicit-pull-visible.md) 的 `pull-version` 接替；ADMIN-US-228 保留的 `data-commit-id`（历史分区与变更请求版本页签）与 `data-author-id`（讨论评论）不受本故事影响。服务端送审命令的拒绝条件取同一张表里它能知道的部分（未推送条数只有本机知道）。
- ADMIN-US-249 的状态推导（`client/branch-state.ts`）已把升级前的草稿归为「已推送」，只有待审核的变更请求让分支显示「审核中」，与本表一致，不用改。

**服务端：送审命令（暂名 `submit`）**

- 字段：`id`（变更请求标识：新建时本机生成；分支有升级前的草稿时必须是那条草稿的标识）、`taskId`、`title`、`description`、`expectedSource`（对话框里写明的分支头）。放 `server/tasks.ts`，与 `pr` 并列。标题与说明的校验沿用 `pr` 命令（`server/input.ts` 的 `label` 与 `text`）：标题去掉首尾空白后不能为空，两者都不超过 10000 字；对话框在确认之前同样校验，标题被清空时确认停用并写明原因。
- 裁决（个人空间里对本命令的拒绝由 ADMIN-US-266 加上）：分支的当前所有者且有 `edit`（`server/access.ts` 的 `editTask()`，ADMIN-US-254 交付后读当前所有者）；分支头等于 `expectedSource`，否则 `stale`，对话框重读后再确认，保证审核的就是用户看到的那个版本；分支头不等于起点，否则 `empty`；分支没有已合并的变更请求，也未归档、未删除（ADMIN-US-253 的状态行）、未被接替（ADMIN-US-256），否则 `state`（今天的 `pr` 命令不拦已合并的分支，同批补上）；没有待审核的变更请求，有草稿时 `id` 就是它，否则 `exists`。
- 通过后在同一次 `execute()` 里：新建时建变更请求行，状态直接为待审核，作者自动订阅；送审升级前的草稿时原地改为待审核，标题与说明按对话框更新，修订号加一（`pr_state` 不带标题与说明，所以草稿也走本命令）；两种都生成合并预览并写通知。`server/engine.ts` 的 `auditPr()` 把本命令的 `id` 认作变更请求，与 `pr` 命令同样处理。把 `server/governance.ts` 的 `makeCandidate()` 里「三方合并、检查、存预览、重新打开受影响的讨论」抽成可复用的函数，供 `candidate`、送审、上传、状态变更四处调用。
- 有冲突或检查不通过不算失败：预览照常存下并带着冲突与检查清单，批准与合并由现有的 `checkedCandidate()` 拦下（AC#3，承接 ADMIN-US-207 AC#3）。结果带上冲突数与检查数，供界面即时提示。
- 送审与请求合并是同一条命令。需不需要批准由合并时读到的策略决定（零个审批阶段即不需要），界面按主干保护档位取文案。
- 预加载用现有的 `inputs` 声明。加锁（`server/scope.ts`）照 `upload` 的写法：分支名下的变更请求行 → 主干引用共享锁（读主干内容期间不许合并推进）→ 分支引用排他锁，再确认期间没有新建变更请求，然后读 `id` 对应的行判重；送审草稿时另读它的讨论线程与重新打开要比较的历史预览（同今天 `candidate` 的加载）。两个标签页同时送审因此只成一条，后到的得到 `exists`，界面直接打开已有的那条（AC#1）。
- 结果不确定：送审带分支，回执丢失时按 ADMIN-US-232 的待确认记录记为该分支的一条「需要处理」（类型 `uncertain`），出路是按原幂等键确认结果或重试。送审与请求合并在 232 的类型表里声明为会拦同分支命令的类型：确认之前主动作与这条分支的推送一起按 `pending-request` 停用，保存不受限，避免在结果未知时再推送而让重试因分支头变化被 `stale` 拒绝（AC#2 的响应丢失一次）。离线时不发出、不排队，联网后只自动查询回执，不自动重发（C07）。

**服务端：再次推送时同一事务内重算**

- `server/tasks.ts` 的 `upload()` 今天把分支名下全部变更请求的修订号加一、预览置空。改为：状态为待审核的那一条在同一事务里生成新预览；草稿与已关闭的照旧置空。
- 这要求上传的预加载同时带上三方输入，而且来源侧要包含本次请求里还没入库的版本。`server/merge-inputs.ts` 的 `mergeInputs()` 今天从提交表读来源侧单元；「来源侧单元可由调用方传入」这一改动由 ADMIN-US-261 的复合命令引入，本故事复用。261 没有进入本轮时由本故事带上，做法相同。
- `upload` 的加锁顺序已经是变更请求行 → 主干引用共享锁 → 分支引用，顺序不变；`server/scope.ts` 的 `upload()` 在分支引用之后补读审核中那一条的讨论线程与重新打开要比较的历史预览（同今天 `candidate` 的加载）。
- 重新生成不带冲突选择：分支变了，上一份预览里的选择不沿用（C04 的修订）。
- ADMIN-US-257 的接替登记同样改为在同一事务里生成新预览（257 交付时是清空预览、手动生成）：它改指变更请求的位置与 `upload()` 让预览过期的位置相同，换成同一个生成预览的公共函数；接替之后已有批准一律不再计入，「保留已有批准」开关不适用（C09）。
- 通知：在这条变更请求上最近一次结论为批准或退回修改的审核者，各写一条「有新版本」，推送者本人除外；不再给他们发「被请求审核」。ADMIN-US-257 的接替同样是新版本：`server/engine.ts` 里接替之后的那次通知写入改为给同一批审核者写「有新版本」，其余订阅者仍收缺省的变更请求类通知，同一人只收一条。

**服务端：状态变更**

- `pr_state` 改为待审核时（已关闭的重新打开，以及发布窗口内上一版前端的请求审核）在同一事务里生成预览并写「被请求审核」或「被请求合并」，今天是无条件置空。`engine.ts` 今天在 `pr_state` 之后给订阅者写一条不带类别的通知，同一事件对同一人只写一条，写了具体类别的人不再收那一条（与 ADMIN-US-263「同一事件对同一人只写一条」同一口径）。`server/scope.ts` 的 `prState()` 为此在分支引用之前加主干引用共享锁，之后读讨论线程与历史预览；今天这条命令不声明任何预加载，要为它补上三方输入的声明。
- 改为已关闭不变（预览置空），即撤回；分支的当前所有者叫「撤回」，有合并权的其他成员叫「关闭」，是同一条命令。
- 主干保护改变之后：进行中的变更请求不改状态。预览记下的策略修订与现值不同，按下文成为「预览待刷新」；改为需要审核或多级审批后，此前请求合并产生的变更请求按新的阶段取得批准才能合并（C10）。
- 改为草稿：新界面不再发送。服务端保留这个取值与 `pr` 命令，供发布窗口内的上一版前端使用（部署手册的向后兼容规则），不再有界面入口。`candidate` 命令照旧，新界面用它做惰性重算与提交冲突选择。
- 已关闭的变更请求重新打开与对同一分支另行送审并存：没有进行中的变更请求时，主动作总是新建一条；已关闭的那条页面上保留「重新打开」（ADMIN-US-207 AC#4 保留），分支已有进行中的变更请求时被 `exists` 拒绝（现有行为）。

**预览待刷新与惰性重算（D-19、C04）**

- 「预览待刷新」是推导出来的，不加列，不由主干前进主动写任何行：变更请求有当前预览，而预览记下的主干版本、策略修订或数据模式版本与现值不同（`client/pr-view.ts` 的 `isCurrent()`，服务端 `currentCandidate()` 同一口径）。列表上显示它需要各条审核中变更请求当前预览的摘要：在团队页一窗之内按标识补读 `admin_candidates` 的五列（标识、分支版本、主干版本、策略修订、数据模式版本），不读变更内容。
- 触发：打开变更请求页时，如果待刷新且调用者有权，自动发一次 `candidate`。同一页面对同一组「变更请求修订号 + 主干头」只自动发一次，失败后不循环重试，留一个「刷新合并预览」按钮。页面停留期间主干再次前进，只显示待刷新与按钮，不自动换掉正在看的内容。
- 权限（改 `candidateGuards()`）：来源分支的当前所有者（有 `edit`；ADMIN-US-254 已把 `managePr()` 从变更请求作者改认当前所有者）与有 `merge` 的成员照旧，可以带冲突选择；持有 `review` 的成员也可以触发，但只在当前预览已不是当前的（预览待刷新）时才接受，否则 `state`，以免审核者随手重算让别人的批准失效；不能带冲突选择，结果有冲突时命令以 `conflict` 拒绝、不存预览。界面在发命令之前先用本机的 `mergeRecords()` 预判（`previewControls()` 里已有这段计算，今天只对作者与有合并权的成员执行），有冲突就不发，直接显示等待分支所有者处理。只读成员不能触发。
- 并发：两人同时打开，各带同一个预期修订号发 `candidate`，先到的成功，后到的得到 `stale`；界面把这个 `stale` 当作「别人已经刷新」，重读后显示同一份，不报错。
- 重算产生的是新预览：针对旧预览的批准与合并继续被 `currentCandidate()` 拒绝；批准只对它绑定的那份预览有效（`approval.ts` 的 `validApproval()`），所以默认要重新批准，例外只有 ADMIN-US-264 的开关。
- 生成者就是预览行上的 `actorId`，审计由 `execute()` 照常写一条，不需要新字段。

**通知**

- 今天的通知行没有类别（`model.ts` 的 `Notice`），界面只能写「你订阅的 PR 有新动态」。通知表的 `kind`、`details` 两列与可空的变更请求列由 ADMIN-US-233 的迁移引入，库里不加枚举约束，类别登记在 `model.ts` 的通知类别清单里；本故事新增三个类别：被请求审核、被请求合并、有新版本（`kind` 建议取 `review-requested`、`merge-requested`、`new-version`，也是行上 `data-notice-kind` 的取值），不改表、不带迁移。
- 三个类别由本故事建立并写入，写入点是送审命令、上传事务（含 ADMIN-US-257 的接替登记）与 `pr_state`。ADMIN-US-265 排在本故事之后，只负责铃铛、筛选与呈现，不新增类别；前置阶段完成时通知后续阶段的合格审核者，是 ADMIN-US-263 登记的另一个类别「后续阶段可以审核了」，不复用被请求审核。
- 收件人。被请求审核（有审批阶段的空间）：送审当下能批准的成员，即有效、持有 `review`、不在 C05 的排除名单内（变更请求作者、分支当前与历任所有者、来源分支上任一版本的作者，名单由 ADMIN-US-254 引入）、并在某个前置已完成的阶段合格（送审时就是没有前置的阶段），判定取 `approval.ts`；只在后续阶段合格的审核者送审时不收到，前置阶段完成时收到 ADMIN-US-263 的「后续阶段可以审核了」。被请求合并（直接推送空间）：有效且持有 `merge` 的成员，不含送审人。有新版本：见上文「再次推送时同一事务内重算」。同一事件对同一人只写一条，具体类别优先于订阅者的通用通知。
- `server/discussion.ts` 的 `notify()` 今天只认订阅者与被提及者，增加按类别、按指定收件人写入的入口。广播不用改：`server/signal.ts` 的 `broadcastOf()` 已按通知行带出收件人。
- 呈现：本故事交付时出现在现有通知入口（`client/notifications-view.ts`），按类别给出文案；铃铛与「待我审核」筛选归 ADMIN-US-265。

**客户端**

- 对话框新增 `client/submit-dialog.ts`，取代 `PullRequestView.openCreate()`。内容：标题（预填分支名）、说明、目标（主干，只读）、已推送的版本数与截至的版本、本机未推送的项数。推送并送审时上半部分复用 ADMIN-US-229 确认条的记录清单（`client/push-confirm.ts`），并写明推送后本空间成员可见（C09）。
- 推送并送审是内核里的一个组合动作：先执行 229 的推送（可能分批），成功后紧接着发送审命令。两步之间失败时停在「已推送」，不回滚已推送的版本，主动作变为「送审」（AC#2）。推送部分计一轮同步轮次，送审不计。
- 单独推送之后的结果提示（229 写的是「下一步是创建变更请求」「合并预览需要重新生成」）同批改为：没有进行中的变更请求时按判定表的主动作指向送审或请求合并；已有时写明变更请求与合并预览已更新。直接推送空间里持有 `merge` 的分支所有者在命名分支上推送后，下一步仍是 ADMIN-US-261 已改写的「合并到主干」，本故事不动这一种（261 没有进入本轮时没有这一种）。
- ADMIN-US-243 设置页「直接推送」一档的说明同批改后半句：ADMIN-US-261 已交付时为「有合并权的成员推送即进入主干；其他成员推送到自己的分支后请求合并，由有合并权的成员合并」；261 没有进入本轮时为「不需要审核。修改推送到分支并请求合并后，由有合并权的成员直接合并到主干」。
- `client/pr-view.ts`：`header()` 去掉「请求审核」「重开为草稿」，「关闭」按身份显示为「撤回」或「关闭」；`previewControls()` 的手动生成按钮改为自动触发加「刷新合并预览」；冲突选择的表单留给分支的当前所有者与有合并权的成员（C04 保留预览阶段的裁决；`canManage` 已随 ADMIN-US-254 改认当前所有者），界面由 ADMIN-US-255 的部件呈现。有合并权的成员在某份预览上提交了手动填写的取值，就不能批准、也不能「批准并合并」这份预览（C05 修订第 ① 项第四类，ADMIN-US-254 与 ADMIN-US-263）；只选「用主干的」「用分支的」不受限。送审、再次推送与 `pr_state` 重新打开生成的预览都不带冲突选择，第四类在这些预览上为空。`client/task-view.ts` 的 `TaskPrActions` 与「创建 PR…」入口删除。
- 主动作位由 ADMIN-US-261 在同步组里建立（testid `sync-main-action`，`data-action`）；它没有进入本轮时由本故事按同一 testid 建立。ADMIN-US-261 AC#6 里没有合并权的编辑者「沿用现有入口创建变更请求」是阶段 4～6 之间的过渡写法，本故事交付后改为顶栏主动作「请求合并」，交付时重跑那一条。本故事新增的 `data-action`：`submit`、`push-and-submit`、`request-merge`、`push-and-request-merge`、`view-change-request`。折叠级别 1 时并入同步中心（ADMIN-US-227 的折叠规则），落在 ADMIN-US-231 在「身份与位置」之下留的主动作挂载点上。
- 入口登记进 ADMIN-US-242 的功能权限表（`space-features.ts`），与 C08 的行相同：送审与请求合并需要 `edit` 且是该分支的所有者，适用空间为团队空间，无权时入口不出现；「生成合并预览与提交冲突选择；撤回或关闭变更请求」一行补上「只有 `review` 时只能在预览待刷新时触发无冲突的重算」。`server/space-features.contract.spec.ts` 的矩阵加上送审命令与审核者触发重算的组合；`server/contract.integration.spec.ts` 的命令清单与「专用角色能执行全部命令」的计数加上送审命令。
- 审计文案：送审命令进入 ADMIN-US-259 完备性测试的全集，交付时在 259 的事件文案登记表（`client/audit-text.ts`）里登记，类别为「变更请求与审核」，否则那条测试失败。审核者触发的重算沿用 `candidate` 的登记项，句式写明是谁刷新了合并预览。

**工作树内的行为（C11）**

- ADMIN-US-260 已交付时，主动作在额外工作树的标签页里按同一张判定表给出，送审、推送并送审、请求合并、推送并请求合并都可用：它们是服务端命令，不读写主工作树；推送部分走 ADMIN-US-229 的工作树路径（只到所挂的分支，不进推送段、不拿空间锁）。本故事不产生合并，主干不快进。
- 页面上指向更新分支的出路（AC#3、AC#6 的冲突）在工作树标签页里停用，写明先移除此工作树、在主工作树切到这条分支后再更新（C11 的动作表）。
- 交付时重跑 ADMIN-US-260 的 AC#5，送审改走本故事的主动作；260 本轮不交付时跳过。

**Edge 预算**

- 送审命令的成本是一次生成预览：一万条记录的空间里改动一万条时 572 毫秒 CPU。带审核中变更请求的上传是「上传加生成预览」，按分开实测相加约 0.9 秒（318 加 572 毫秒，出处同 [ADMIN-US-220](ADMIN-US-220-supabase-only-deployment.md) AC#3 的交换格式复测），低于 2 秒硬限但没有合在一个请求里测过。`packages/collaboration/scripts/edge-resource-benchmark.mjs` 加两档实测：送审、带审核中变更请求的上传，门槛沿用 ADMIN-US-226 V6 的 1.5 秒与 128 MB。一万条一档超出门槛时按计划「实施口径 · 技术验证不通过时的出路」的推荐，下调这类上传的单批大小，D-19 与 AC#5 不变；另一种做法（上传后只标待刷新、由打开触发重算）要同步改 D-19 与 AC#5，只在产品负责人改判后才做。
- 分批推送时每一批上传各重算一次，成本按批计，最后一批的预览留作当前。
- 惰性重算不引入后台任务：每次重算都是一条由人触发的命令，锁顺序与成本上限和今天的 `candidate` 相同（D-19 的理由）。

**三端对称**

- `submission.ts` 要进 `tsconfig.server.json` 的 `include` 显式清单（同 `approval.ts`）。
- 判定函数、对话框、主动作按钮与变更请求页都是协作包的一份代码与一份原生 DOM；三端只经 ADMIN-US-227 的同名绑定读取 `mainAction`。新 testid（建议）登记进 ADMIN-US-227 的契约文档：主动作的五个 `data-action`（见「客户端」）；对话框 `submit-dialog`，内含 `submit-dialog-title`、`submit-dialog-description`、`submit-dialog-confirm`、`submit-dialog-cancel`；列表与页面上的「预览待刷新」标记 `preview-stale`，刷新按钮 `preview-refresh`；变更请求页的撤回或关闭 `change-request-withdraw`（`data-role` 取 `withdraw` 或 `close`）、重新打开 `change-request-reopen`；通知行的 `data-notice-kind` 取上文三个值。文案进 `messages.ts`，中文与英文各一份。
- 不依赖平台新能力，没有需要在 ADMIN-US-226 验证的假设；送审与带审核中变更请求的上传两档在 V6 的同一基准脚本里由本故事自带（见「Edge 预算」）。

**用例**

- `packages/collaboration/e2e/collaboration.spec.ts` 里走「创建、请求审核、生成合并预览」三步的用例（主流程、两阶段审批、六项权限、恢复历史版本）与助手 `createPr()`、`preparePr()` 改走送审；断言不变。`server/engine.spec.ts` 里关闭重开不能沿用旧预览、再次同步后旧批准失效的用例保留，补上同事务重算之后的新断言。

## 实现文件

- `rxdb-admin-template/packages/collaboration/src/submission.ts`（新增）—— 主动作判定的纯函数，客户端与服务端共用
- `rxdb-admin-template/packages/collaboration/src/submission.spec.ts`（新增）—— 先写红测试：判定表逐行、离线、升级前的草稿
- `rxdb-admin-template/packages/collaboration/tsconfig.server.json` —— `include` 加上 `src/submission.ts`
- `rxdb-admin-template/packages/collaboration/src/server/tasks.ts` —— 新增送审命令（含升级前草稿的原地送审）；`upload()` 与 ADMIN-US-257 的接替登记对审核中的变更请求同事务重算；`pr_state` 进入待审核时生成预览；`pr` 与送审拒绝已合并的分支
- `rxdb-admin-template/packages/collaboration/src/server/governance.ts` —— 从 `makeCandidate()` 抽出生成预览的公共函数；`candidateGuards()` 放宽到审核者（只在预览待刷新时、不带冲突选择、无冲突）；预加载声明覆盖送审、上传与状态变更
- `rxdb-admin-template/packages/collaboration/src/server/scope.ts` —— 送审命令的加载与加锁；`prState()` 增加主干引用共享锁；`upload()` 与 `prState()` 补读讨论线程与历史预览
- `rxdb-admin-template/packages/collaboration/src/server/plan.ts`、`rxdb-admin-template/packages/collaboration/src/server/content.ts`、`rxdb-admin-template/packages/collaboration/src/server/merge-inputs.ts` —— 上传的预加载带上三方输入；来源侧包含本次请求携带的版本
- `rxdb-admin-template/packages/collaboration/src/server/discussion.ts` —— `notify()` 增加按类别、按指定收件人写入
- `rxdb-admin-template/packages/collaboration/src/server/engine.ts` —— 计划与执行接入送审命令；送审、再次推送与接替之后的通知，同一事件对同一人只写一条；`auditPr()` 认出送审命令的变更请求
- `rxdb-admin-template/packages/collaboration/src/server/input.ts`、`rxdb-admin-template/packages/collaboration/src/model.ts` —— 送审命令的字段；三个通知类别登记进通知类别清单（ADMIN-US-233 建立）
- `rxdb-admin-template/packages/collaboration/src/approval.ts` —— 导出「当下能批准的成员」供通知收件人使用
- `rxdb-admin-template/packages/collaboration/src/reader.ts` —— 团队页补读审核中变更请求当前预览的五列摘要
- `rxdb-admin-template/packages/collaboration/src/client/submit-dialog.ts`（新增）—— 送审、推送并送审、请求合并的对话框
- `rxdb-admin-template/packages/collaboration/src/client/push-confirm.ts`（由 ADMIN-US-229 新增）—— 记录清单供对话框复用；推送结果提示的下一步改为送审或请求合并
- `rxdb-admin-template/packages/collaboration/src/client/pr-view.ts` —— 删除 `openCreate()` 与分步的状态按钮；撤回；预览待刷新、自动重算与刷新按钮
- `rxdb-admin-template/packages/collaboration/src/client/mount.ts`、`rxdb-admin-template/packages/collaboration/src/client/task-view.ts` —— 删除 `taskPr()`、`TaskPrActions` 与旧的创建入口
- `rxdb-admin-template/packages/collaboration/src/client/sync-workbench.ts`、`rxdb-admin-template/packages/collaboration/src/client/sync-group.ts`（由 ADMIN-US-227 新增）—— `mainAction` 的五种动作与组合动作「推送并送审」
- `rxdb-admin-template/packages/collaboration/src/client/sync-reasons.ts`（由 ADMIN-US-227 新增）—— 主动作的停用原因
- `rxdb-admin-template/packages/collaboration/src/client/notifications-view.ts` —— 三类通知的文案
- `rxdb-admin-template/packages/collaboration/src/client/controller.ts` —— 送审与推送并送审的命令入口；`stale` 的静默重读
- `rxdb-admin-template/packages/collaboration/src/space-features.ts`（由 ADMIN-US-242 新增）—— 登记送审与请求合并（团队空间）；生成合并预览一行补上审核者的待刷新重算
- `rxdb-admin-template/packages/collaboration/src/server/space-features.contract.spec.ts`（由 ADMIN-US-242 新增）—— 权限组合矩阵加上送审命令与审核者触发重算
- `rxdb-admin-template/packages/collaboration/src/client/audit-text.ts`（由 ADMIN-US-259 新增）—— 登记送审命令的事件文案，类别为变更请求与审核
- `rxdb-admin-template/packages/collaboration/src/messages.ts` —— 主动作、对话框、预览待刷新、通知、各类拒绝原因与设置页「直接推送」一档说明的中英文词条
- `rxdb-admin-template/packages/collaboration/src/server/engine.spec.ts`、`rxdb-admin-template/packages/collaboration/src/server/repository.integration.spec.ts`、`rxdb-admin-template/packages/collaboration/src/server/contract.integration.spec.ts` —— 先写红测试：一步送审、带冲突送审、同事务重算（含接替）、审核者触发的边界、并发送审只成一条、三类通知的收件人；专用角色可执行的命令清单加上送审
- `rxdb-admin-template/packages/collaboration/src/client/pr-view.spec.ts`、`rxdb-admin-template/packages/collaboration/src/client/controller.spec.ts` —— 待刷新的呈现、自动重算只发一次、推送并送审的中断
- `rxdb-admin-template/packages/collaboration/scripts/edge-resource-benchmark.mjs` —— 送审、带审核中变更请求的上传两档
- `rxdb-admin-template/packages/collaboration/e2e/collaboration.spec.ts` —— 三步的用例与助手改走送审
- `rxdb-admin-template/packages/collaboration/e2e/shell/`（由 ADMIN-US-225 新增的目录）—— 送审与请求合并的三端多账号用例（新增）
- `rxdb-admin-template/packages/collaboration/README.md` —— 命令清单与 testid 契约

## References

- [同步、空间与分支体验重做：方案与实施计划](../../plans/sync-workbench-redesign-tasks.md)（用户词汇「送审 / 请求合并 / 变更请求」、信息架构里的条件主动作；待产品负责人确认的决策：「先定的方向」第 2 项，「实施口径」的「审核与合并」「直接推送与配额」两组）
- [协作共享契约](../../collaboration-contract.md)：C02、C04 的修订、C05、C07、C09、C10
- [决策 D-14～D-24](../../decisions.md#d-14单一数据通道)：D-19
- [ADMIN-EPIC-009](../../epics/ADMIN-EPIC-009.md)
- 前置：[ADMIN-US-229 顶栏显式推送](ADMIN-US-229-explicit-push.md)
- 前置：[ADMIN-US-207 数据变更 PR 创建与生命周期](ADMIN-US-207-data-pr-lifecycle.md)（AC#1～AC#3 由本故事接替，AC#4 保留）
- 前置：[ADMIN-US-257 接替已送审的分支并留痕](ADMIN-US-257-succeed-reviewed-branch-with-trace.md)
- 前置：[ADMIN-US-243 空间设置：主干保护与审批阶段配置](ADMIN-US-243-space-settings-protection-stages.md)（`protectionOf()` 与「直接推送」一档的说明）
- 前置：[ADMIN-US-233 权限变化的即时反馈](ADMIN-US-233-permission-change-feedback.md)（通知表的类别、载荷与可空的变更请求列）
- 前置：[ADMIN-US-242 按角色显隐](ADMIN-US-242-role-based-visibility.md)（功能权限表与契约矩阵）
- 旧故事：[ADMIN-US-211 三方冲突检测与合并预览](ADMIN-US-211-three-way-conflict-preview.md)（AC#5 由本故事接替）、[ADMIN-US-209 数据 PR 审核、批准与要求修改](ADMIN-US-209-review-approval.md)、[ADMIN-US-212 有权限合并与原子提交](ADMIN-US-212-authorized-atomic-merge.md)、[ADMIN-US-214 评论通知与增强讨论协作](ADMIN-US-214-comment-notifications.md)
- 前序阶段：[ADMIN-US-227 同步工作台内核、三端同名绑定与顶栏同步组](ADMIN-US-227-sync-workbench-kernel-bindings-header.md)（停用原因表、主动作的折叠规则）、[ADMIN-US-232 需要处理](ADMIN-US-232-needs-attention-divergence-uncertain-session.md)（结果不确定的待确认记录）、[ADMIN-US-238 团队空间的实体页](ADMIN-US-238-team-space-entity-pages.md)（上下文区里的旧入口）、[ADMIN-US-249 工作分支：保存即有分支与顶栏分支芯片](ADMIN-US-249-working-branch-and-branch-chip.md)、[ADMIN-US-254 团队分支：看见同事在改什么，并能移交](ADMIN-US-254-team-branches-transfer.md)（当前所有者与审核资格排除名单）、[ADMIN-US-259 空间审计日志](ADMIN-US-259-space-audit-log.md)（事件文案登记表）、[ADMIN-US-260 工作树](ADMIN-US-260-worktree-parallel-editing-management.md)（工作树内同样可用）、[ADMIN-US-255 看得懂的差异与冲突处理](ADMIN-US-255-readable-diff-conflict-resolution.md)、[ADMIN-US-256 更新分支](ADMIN-US-256-update-branch-local-or-unreviewed.md)、[ADMIN-US-261 直接推送到主干](ADMIN-US-261-direct-push-to-main.md)（主动作位、来源侧单元的传入）
- 后续：[ADMIN-US-263 审核一屏完成：合并条件清单、批准并合并与自动合并](ADMIN-US-263-single-screen-review-merge-checklist.md)（「后续阶段可以审核了」通知）、[ADMIN-US-264 主干无冲突前进时保留已有批准（空间开关）](ADMIN-US-264-keep-approvals-on-clean-advance.md)、[ADMIN-US-265 变更请求收件箱、通知与在线成员进入外壳](ADMIN-US-265-review-inbox-notifications-presence-in-shell.md)（三类通知的呈现）、[ADMIN-US-266 个人空间：每个账号自带、推送即上云](ADMIN-US-266-personal-space.md)（个人空间里没有送审与请求合并）
- 既有测量：[ADMIN-US-220 协作服务只部署 Supabase 即可运行](ADMIN-US-220-supabase-only-deployment.md)（AC#3）
