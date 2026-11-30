---
id: ADMIN-US-262
title: 一步送审与请求合并
status: Backlog
priority: High
epic: ADMIN-EPIC-009
created: 2026-11-29
updated: 2026-11-29
tags: [admin, review, change-request, merge-preview, collaboration]
dependsOn: [ADMIN-US-229, ADMIN-US-207, ADMIN-US-257, ADMIN-US-243]
capabilities: []
---

# 用户故事：一步送审与请求合并

## 作为/我想要/以便

**作为** 分支的所有者（编辑者、合并者或管理员）
**我想要** 点一次就把分支交给别人审核或合并；之后我再推送、或者主干往前走了，都不用回来重做任何一步
**以便** 不再反复创建、请求、生成、过期、重来，审核者打开时看到的总是能下结论的内容

## 背景

- 交付阶段：阶段 6，顺序与出口见[计划](../../plans/sync-workbench-redesign-tasks.md#分阶段交付)；归属 [ADMIN-EPIC-009](../../epics/ADMIN-EPIC-009.md)。[ADMIN-US-263](ADMIN-US-263-single-screen-review-merge-checklist.md)、[ADMIN-US-264](ADMIN-US-264-keep-approvals-on-clean-advance.md) 以本故事为前置。
- 承接的旧验收：ADMIN-US-207 AC#1、AC#2、AC#3；ADMIN-US-211 AC#5（手动请求生成合并预览）。旧故事保持 Done 留档，本故事交付时在对应旧 AC 旁注明接替关系。四条的承诺都保留，只是合成一步：记下已接收的分支版本与主干版本并提示未推送的修改（207 AC#1）；再次推送更新同一条变更请求，旧预览、检查与批准过期，讨论与退回修改保留（207 AC#2）；预览未就绪或未通过时照样能进入审核并讨论，但不能批准与合并（207 AC#3）；预览不可变，记下输入版本、规则与生成者，检查针对同一份预览（211 AC#5）。
- 现状（三步分离）：作者要点三处、发三条命令（协作包 `rxdb-admin-template/packages/collaboration/src/`，本节路径同此前缀）。`pr` 建出草稿（`server/tasks.ts`，界面是 `client/pr-view.ts` 的 `openCreate()`）；`pr_state` 改为待审核；`candidate` 生成合并预览（`server/governance.ts` 的 `makeCandidate()`，界面是「生成合并候选并检查」）。顺序还有讲究：`pr_state` 每次都把当前预览清空，先生成预览再请求审核等于白做。
- 现状（反复过期）：作者每次再同步，`upload()` 把名下变更请求的预览清空；主干每前进一次，预览因目标版本不符而失效（`server/governance.ts` 的 `currentCandidate()`）。两种情况都要有人回到页面手点一次生成，否则批准与合并不可用，页面只写「已过期，必须重新生成并审核」。
- 现状（入口与通知）：创建入口的显隐与服务端判定不一致。`client/mount.ts` 的 `taskPr()` 以「云端分支头不是主干的根」为准，服务端 `pr` 命令以「分支头不等于起点」为准；主干已有版本之后新建、还没同步过的分支，按钮可见而必然被拒。已合并的分支仍显示创建入口，服务端 `pr` 命令也只拦草稿与待审核的重复、不拦已合并的分支。请求审核不通知任何审核者：`server/discussion.ts` 的 `notify()` 只发给订阅者与被提及者，新建的变更请求只有作者一人订阅。
- 规则来源：[决策](../../decisions.md#d-14单一数据通道) D-19（创建、请求审核、生成预览合一；上传时同一事务内重算；主干前进后惰性重算并记为触发者）。细则见[共享契约的下一版规则](../../collaboration-contract.md#下一版规则)：C04 的修订（生成时机、谁能触发、重算产生的是新预览）、C02 保留的「送审时写明服务端已接收的来源版本，并提示本机尚未推送的修改」、C07 的词汇与「审核中」状态、C09（一条分支至多一条进行中的变更请求；送审与撤回的状态转换）、C10（直接推送空间里没有合并权的成员请求合并，不需要批准）。

## 范围边界

### In Scope

- 顶栏主动作：送审、推送并送审、请求合并、推送并请求合并、查看变更请求；显隐与停用原因和服务端用同一份判定
- 送审对话框：标题、说明、审核的是哪些已推送的版本、未推送修改的去向、谁能看到
- 一条服务端命令完成创建变更请求、进入审核中、生成合并预览与通知
- 分支与主干有冲突或检查不通过时照样能送审，批准与合并被拦下并写明原因
- 审核期间再次推送：同一事务里更新变更请求并重新生成合并预览
- 主干前进后的「预览待刷新」与惰性重算：谁能触发、记为触发者、并发只生成一份
- 撤回，以及已关闭的变更请求一步重新进入审核中
- 升级前未送审（草稿）变更请求的去向
- 被请求审核、被请求合并、有新版本三类通知的写入
- 分三步的旧入口下线

### Out of Scope

- 审核界面、合并条件清单、批准并合并、自动合并、批准自动归入阶段、没有人能批准时的出路（[ADMIN-US-263](ADMIN-US-263-single-screen-review-merge-checklist.md)）；本故事交付时审核与合并沿用现有界面
- 主干无冲突前进时保留已有批准（[ADMIN-US-264](ADMIN-US-264-keep-approvals-on-clean-advance.md)）；本故事里重算之后一律按新预览重新批准
- 顶栏铃铛、「待我审核」筛选与变更请求页的分组（[ADMIN-US-265](ADMIN-US-265-review-inbox-notifications-presence-in-shell.md)）；本故事写入的通知在现有通知入口里出现
- 直接推送空间里有合并权的成员推送即进入主干与「合并到主干」（[ADMIN-US-261](ADMIN-US-261-direct-push-to-main.md)）
- 更新分支与接替（[ADMIN-US-256](ADMIN-US-256-update-branch-local-or-unreviewed.md)、[ADMIN-US-257](ADMIN-US-257-succeed-reviewed-branch-with-trace.md)）、冲突的逐项选择界面（[ADMIN-US-255](ADMIN-US-255-readable-diff-conflict-resolution.md)）；本故事只把有冲突的变更请求引到这条出路
- 推送本身、确认条与超限分批（[ADMIN-US-229](ADMIN-US-229-explicit-push.md)）；审核资格的收紧（[ADMIN-US-254](ADMIN-US-254-team-branches-transfer.md)）
- 一条分支同时有多条进行中的变更请求：不提供（C09）
- 送审时指定审核人、指派与催办，邮件通知：不在本轮
- 重算时沿用上一份预览里的冲突选择：不做，重算后要重新选择或更新分支（C04）

## 验收标准

| #   | 前置条件                                                                                                                                               | 操作                                                                                                                                         | 预期结果                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | 状态 |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---- |
| 1   | 需要审核的空间；编辑者甲在自己的分支上，已推送 2 个版本，没有未推送修改，也没有进行中的变更请求；审核者乙在线；甲的同一账号另开着一个标签页            | 甲点顶栏主动作「送审」，查看对话框，填写说明后确认；随后在两个标签页各再点一次主动作                                                         | 对话框标题预填分支名，写明目标是主干、审核的是已推送的 2 个版本、本空间有查看权的成员都能看到。确认后一次完成：变更请求直接是审核中，已带合并预览与检查结果，页面写明预览对应的分支版本与主干版本、生成者是甲，不经过未送审的中间状态；主干与其他成员的 ↓N 不变。甲的芯片状态变为审核中，主动作变为「查看变更请求」，另一个标签页不刷新即同样变化；再点只打开已有的那条，云端只有 1 条变更请求。乙不刷新即收到 1 条被请求审核的通知，点开直达这条变更请求；甲自己没有通知                                                                                                | ⬜   |
| 2   | 同一空间；甲的分支上有 3 项未推送修改                                                                                                                  | 查看主动作并执行，确认。另做一次：在推送完成、送审发出之前断网，联网后再看主动作                                                             | 主动作为「推送并送审」；对话框先列出将推送的 3 条记录，再写明推送后本空间成员可见、审核的是推送之后的版本。一次确认后推送与送审依次完成，不需要第二次点击，结果同第 1 条，↑0。断网的那次：3 项已推送，分支状态为已推送，没有变更请求，提示写明送审没有完成；联网后主动作为「送审」，再点不重复推送                                                                                                                                                                                                                                                                       | ⬜   |
| 3   | 同一空间；一条分支与主干有 1 处同字段冲突；另一条分支并进主干后有 1 项数据检查不通过                                                                   | 两条分支各自送审；审核者乙尝试批准，合并者丙尝试合并；两人绕过界面针对这两份合并预览直接发送批准与合并                                       | 两条都送审成功、进入审核中，可以讨论。页面用记录显示名与字段标签写明哪 1 处冲突、哪 1 项检查不通过，并写明出路：更新分支，或修改后再推送。批准与合并的入口不可用并写明原因；直接发送的批准与合并被服务端拒绝；主干不变                                                                                                                                                                                                                                                                                                                                                   | ⬜   |
| 4   | 直接推送空间；编辑者甲（没有合并权）的分支已推送，没有未推送修改；合并者丙在线                                                                         | 甲查看主动作并执行；丙打开这条变更请求并合并                                                                                                 | 主动作为「请求合并」（分支上有未推送修改时为「推送并请求合并」）；对话框写明不需要批准、由有合并权的成员合并。确认后产生 1 条审核中的变更请求，已带合并预览；丙与其他有合并权的成员各收到 1 条被请求合并的通知，甲没有。丙不需要任何批准即可合并；合并后甲的分支状态为已合并，甲的 ↓N 加 1                                                                                                                                                                                                                                                                               | ⬜   |
| 5   | 需要审核的空间；甲的变更请求审核中：乙已批准，另一名审核者已退回修改，并有 1 条讨论                                                                    | 甲在该分支再保存 1 项并推送，然后打开变更请求                                                                                                | 推送确认条写明会更新审核中的变更请求。推送后仍是同一条变更请求：分支版本与版本列表是最新的，合并预览已随这次推送重新生成，不出现没有预览的中间状态，甲不需要重新送审。乙此前的批准不再计入，要重新批准；退回修改与讨论都保留。乙与那名退回修改的审核者各收到 1 条有新版本的通知                                                                                                                                                                                                                                                                                          | ⬜   |
| 6   | 变更请求审核中，合并预览是当前的，乙已批准；随后另一条变更请求先合并，主干前进。分两种：与本分支没有同字段冲突；有 1 处同字段冲突                      | 依次由只读成员、审核者乙、作者甲打开这条变更请求。另做一次：乙与合并者丙同时打开。乙再绕过界面带冲突选择发送重新生成合并预览的命令           | 主干前进后，列表与页面都显示「预览待刷新」，批准与合并的入口不可用并写明原因，针对旧预览直接发送的批准与合并被服务端拒绝。只读成员打开不触发重算，页面写明等待作者、审核者或有合并权的成员打开。没有冲突时乙打开即重算：新预览的生成者记为乙并留 1 条审计，变更请求仍是审核中；乙此前的批准不计入新预览，要重新批准（直接推送空间里的变更请求不需要批准，重算后即可合并）。有冲突时乙打开不产生新预览，页面写明有冲突、等待作者处理；甲打开后生成一份带冲突的预览，页面提示更新分支。同时打开只产生 1 份新预览，另一人不报错并看到同一份。乙带冲突选择的命令被服务端拒绝 | ⬜   |
| 7   | 分五种：我在自己的命名分支上，它没有已推送的版本，也没有修改；分支已有审核中的变更请求；分支已合并；设备离线；审核者与只读成员（没有编辑权）的有效会话 | 各自查看顶栏主动作；第二种里作者点「撤回」。审核者与只读成员绕过界面直接发送送审命令；编辑者对其他成员的分支、对已合并的分支直接发送送审命令 | 第一种：主动作保留、停用，读屏读出没有可送审的修改。第二种：主动作为「查看变更请求」；作者撤回后变更请求为已关闭，分支回到已推送，主动作恢复为「送审」，讨论与历史保留。第三种与第五种：没有主动作。第四种：主动作停用并写明离线，不排队，联网后不自动发送。直接发送的送审命令全部被服务端拒绝，云端没有新增的变更请求                                                                                                                                                                                                                                                   | ⬜   |
| 8   | 升级前创建、仍未送审的变更请求两条：一条生成过合并预览，一条没有                                                                                       | 升级后查看列表、分支芯片与页面；对一条点「送审」并确认，对另一条点「撤回」                                                                   | 两条都显示为「未送审」，所属分支的状态为已推送，主动作与页面上的入口都是「送审」；对话框预填原来的标题与说明。确认后还是同一条变更请求，进入审核中并带合并预览，讨论保留，不新建第二条；撤回的那条变为已关闭。界面不再有分三步的旧入口：单独的创建、单独的请求审核、重开为未送审、手动生成合并预览                                                                                                                                                                                                                                                                       | ⬜   |
| 9   | 三端（Angular / React / Vue）；ADMIN-US-225 预置的编辑者、审核者、合并者账号，需要审核与直接推送的空间各一个                                           | 以三个应用为目标运行同一份多账号用例（含第 3 条的真实冲突与第 6 条的主干前进）                                                               | 结果、文案与 testid 一致，任一端缺入口即失败；服务端命令与框架无关，注明只跑一份                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | ⬜   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据：尚未实现。交付时按 AC 编号补测试文件与复验命令，三端各有同层证据。

## 技术笔记

未带前缀的路径相对协作包源码 `rxdb-admin-template/packages/collaboration/src/`；以 `packages/`、`apps/` 开头的相对产品根 `rxdb-admin-template/`。

**主动作的判定：一份纯函数，前后端共用**

- 新增 `submission.ts`（服务端也要引用，不放 `client/`），做法同 `approval.ts`：引擎裁决与界面呈现用同一份规则。入参是主干保护档位（ADMIN-US-243 的 `protectionOf()`）、调用者的权限、分支（所有者、起点、云端头、状态）、该分支的变更请求、未推送条数与在线状态；返回动作与停用原因。按下表自上而下取第一条命中的：

| 条件                                     | 主动作                                   |
| ---------------------------------------- | ---------------------------------------- |
| 在主干位置、不是分支所有者，或没有编辑权 | 无                                       |
| 分支已合并、已归档或已被接替             | 无                                       |
| 有审核中的变更请求                       | 查看变更请求                             |
| 有未送审（升级前的草稿）的变更请求       | 送审，作用于原来那一条                   |
| 直接推送空间，且有合并权                 | 合并到主干（ADMIN-US-261）               |
| 没有已推送的版本，也没有未推送修改       | 送审或请求合并，停用：没有可送审的修改   |
| 有未推送修改                             | 推送并送审；直接推送空间为推送并请求合并 |
| 其余                                     | 送审；直接推送空间为请求合并             |

- 离线时除「查看变更请求」外一律停用，原因取 ADMIN-US-227 的 `offline`。
- `client/mount.ts` 的 `taskPr()` 与它的 `ready` 判断删除，改用这份判定。服务端送审命令的拒绝条件取同一张表里它能知道的部分（未推送条数只有本机知道）。
- ADMIN-US-249 的状态推导（`client/branch-state.ts`）随之收紧：只有状态为待审核的变更请求让分支显示「审核中」，升级前的草稿不再算进行中，分支显示「已推送」。

**服务端：送审命令（暂名 `submit`）**

- 字段：`id`（变更请求标识，本机生成）、`taskId`、`title`、`description`、`expectedSource`（对话框里写明的分支头）。放 `server/tasks.ts`，与 `pr` 并列。
- 裁决：分支所有者且有 `edit`（`server/access.ts` 的 `editTask()`）；分支头等于 `expectedSource`，否则 `stale`，对话框重读后再确认，保证审核的就是用户看到的那个版本；分支头不等于起点，否则 `empty`；分支没有已合并的变更请求，否则 `state`（今天的 `pr` 命令没有这条，同批补上）；没有草稿或待审核的变更请求，否则 `exists`。
- 通过后在同一次 `execute()` 里：建变更请求行，状态直接为待审核，作者自动订阅；生成合并预览；写通知。把 `server/governance.ts` 的 `makeCandidate()` 里「三方合并、检查、存预览、重新打开受影响的讨论」抽成可复用的函数，供 `candidate`、送审、上传、状态变更四处调用。
- 有冲突或检查不通过不算失败：预览照常存下并带着冲突与检查清单，批准与合并由现有的 `checkedCandidate()` 拦下（AC#3，承接 ADMIN-US-207 AC#3）。结果带上冲突数与检查数，供界面即时提示。
- 送审与请求合并是同一条命令。需不需要批准由合并时读到的策略决定（零个审批阶段即不需要），界面按主干保护档位取文案。
- 预加载用现有的 `inputs` 声明。加锁（`server/scope.ts`）照 `upload` 的写法：分支名下的变更请求行 → 主干引用共享锁（读主干内容期间不许合并推进）→ 分支引用排他锁，再确认期间没有新建变更请求。两个标签页同时送审因此只成一条，后到的得到 `exists`，界面直接打开已有的那条（AC#1）。

**服务端：再次推送时同一事务内重算**

- `server/tasks.ts` 的 `upload()` 今天把分支名下全部变更请求的修订号加一、预览置空。改为：状态为待审核的那一条在同一事务里生成新预览；草稿与已关闭的照旧置空。
- 这要求上传的预加载同时带上三方输入，而且来源侧要包含本次请求里还没入库的版本。`server/merge-inputs.ts` 的 `mergeInputs()` 今天从提交表读来源侧单元；「来源侧单元可由调用方传入」这一改动由 ADMIN-US-261 的复合命令引入，本故事复用。261 没有进入本轮时由本故事带上，做法相同。
- `upload` 的加锁顺序已经是变更请求行 → 主干引用共享锁 → 分支引用，不用改。
- 重新生成不带冲突选择：分支变了，上一份预览里的选择不沿用（C04「旧选择须重新核对」）。
- 通知：给该变更请求的订阅者，以及在这条变更请求上仍有有效结论（批准或退回修改）的审核者，各写一条「有新版本」。

**服务端：状态变更**

- `pr_state` 改为待审核时（升级前的草稿送审、已关闭的重新打开）在同一事务里生成预览，今天是无条件置空。`server/scope.ts` 的 `prState()` 为此在分支引用之前加主干引用共享锁；今天这条命令不声明任何预加载，要为它补上三方输入的声明。
- 改为已关闭不变（预览置空），即撤回；作者叫「撤回」，有合并权的其他成员叫「关闭」，是同一条命令。
- 改为草稿：新界面不再发送。服务端保留这个取值与 `pr`、`candidate` 两条旧命令，供发布窗口内的上一版前端使用（部署手册的向后兼容规则），不再有界面入口。
- 已关闭的变更请求重新打开与对同一分支另行送审并存：没有进行中的变更请求时，主动作总是新建一条；已关闭的那条页面上保留「重新打开」（ADMIN-US-207 AC#4 保留），分支已有进行中的变更请求时被 `exists` 拒绝（现有行为）。

**预览待刷新与惰性重算（D-19、C04）**

- 「预览待刷新」是推导出来的，不加列，不由主干前进主动写任何行：变更请求有当前预览，而预览记下的主干版本、策略修订或数据模式版本与现值不同（`client/pr-view.ts` 的 `isCurrent()`，服务端 `currentCandidate()` 同一口径）。列表上显示它需要各条审核中变更请求当前预览的摘要：在团队页一窗之内按标识补读 `admin_candidates` 的五列（标识、分支版本、主干版本、策略修订、数据模式版本），不读变更内容。
- 触发：打开变更请求页时，如果待刷新且调用者有权，自动发一次 `candidate`。同一页面对同一组「变更请求修订号 + 主干头」只自动发一次，失败后不循环重试，留一个「刷新合并预览」按钮。页面停留期间主干再次前进，只显示待刷新与按钮，不自动换掉正在看的内容。
- 权限（改 `candidateGuards()`）：作者（有 `edit`）与有 `merge` 的成员照旧，可以带冲突选择；持有 `review` 的成员也可以触发，但不能带冲突选择，且结果有冲突时命令以 `conflict` 拒绝、不存预览。界面在发命令之前先用本机的 `mergeRecords()` 预判（`previewControls()` 里已有这段计算，今天只对作者与有合并权的成员执行），有冲突就不发，直接显示等待作者处理。只读成员不能触发。
- 并发：两人同时打开，各带同一个预期修订号发 `candidate`，先到的成功，后到的得到 `stale`；界面把这个 `stale` 当作「别人已经刷新」，重读后显示同一份，不报错。
- 重算产生的是新预览：针对旧预览的批准与合并继续被 `currentCandidate()` 拒绝；批准只对它绑定的那份预览有效（`approval.ts` 的 `validApproval()`），所以默认要重新批准，例外只有 ADMIN-US-264 的开关。
- 生成者就是预览行上的 `actorId`，审计由 `execute()` 照常写一条，不需要新字段。

**通知**

- 今天的通知行没有类别（`model.ts` 的 `Notice`），界面只能写「你订阅的 PR 有新动态」。类别与载荷两列由 ADMIN-US-233 引入；本故事新增三个类别：被请求审核、被请求合并、有新版本。类别列有取值约束时，本故事带一个迁移放开它并登记进 `deploy/migrations.json`。
- 收件人。被请求审核：送审当下能批准的成员，即前置阶段已满足（送审时就是没有前置的阶段）的各阶段里的合格审核者，判定取 `approval.ts`（ADMIN-US-254 收紧后的资格同样适用），不含作者。被请求合并：有效且持有 `merge` 的成员，不含作者。后续阶段的审核者在前置阶段完成时才需要知道，由 ADMIN-US-263 处理。
- `server/discussion.ts` 的 `notify()` 今天只认订阅者与被提及者，增加按类别、按指定收件人写入的入口。广播不用改：`server/signal.ts` 的 `broadcastOf()` 已按通知行带出收件人。
- 呈现：本故事交付时出现在现有通知入口（`client/notifications-view.ts`），按类别给出文案；铃铛与「待我审核」筛选归 ADMIN-US-265。

**客户端**

- 对话框新增 `client/submit-dialog.ts`，取代 `PullRequestView.openCreate()`。内容：标题（预填分支名）、说明、目标（主干，只读）、已推送的版本数与截至的版本、本机未推送的项数。推送并送审时上半部分复用 ADMIN-US-229 确认条的记录清单（`client/push-confirm.ts`），并写明推送后本空间成员可见（C09）。
- 推送并送审是内核里的一个组合动作：先执行 229 的推送（可能分批），成功后紧接着发送审命令。两步之间失败时停在「已推送」，不回滚已推送的版本，主动作变为「送审」（AC#2）。推送部分计一轮同步轮次，送审不计。
- 单独推送之后的结果提示（229 写的是「下一步是创建变更请求」「合并预览需要重新生成」）同批改为：没有进行中的变更请求时指向送审或请求合并；已有时写明变更请求与合并预览已更新。
- `client/pr-view.ts`：`header()` 去掉「请求审核」「重开为草稿」，「关闭」按身份显示为「撤回」或「关闭」；`previewControls()` 的手动生成按钮改为自动触发加「刷新合并预览」；冲突选择的表单留给作者与有合并权的成员（C04 保留预览阶段的裁决），界面由 ADMIN-US-255 的部件呈现。`client/task-view.ts` 的 `TaskPrActions` 与「创建 PR…」入口删除。
- 主动作位由 ADMIN-US-261 在同步组里建立（testid `sync-main-action`，`data-action`）；它没有进入本轮时由本故事按同一 testid 建立。本故事新增的 `data-action`：`submit`、`push-and-submit`、`request-merge`、`push-and-request-merge`、`view-change-request`。折叠级别 1 时并入同步中心（ADMIN-US-227 的折叠规则）。
- 入口登记进 ADMIN-US-242 的功能权限表（`space-features.ts`）：送审与请求合并需要 `edit`；`server/space-features.contract.spec.ts` 的矩阵加上送审命令。

**Edge 预算**

- 送审命令的成本是一次生成预览：一万条记录的空间里改动一万条时 572 毫秒 CPU。带审核中变更请求的上传是「上传加生成预览」，按分开实测相加约 0.9 秒（318 加 572 毫秒，出处同 [ADMIN-US-220](ADMIN-US-220-supabase-only-deployment.md) AC#3 的交换格式复测），低于 2 秒硬限但没有合在一个请求里测过。`packages/collaboration/scripts/edge-resource-benchmark.mjs` 加两档实测：送审、带审核中变更请求的上传，门槛沿用 ADMIN-US-226 V6 的 1.5 秒与 128 MB。一万条一档超出门槛时不自行降级：把实测结论交产品负责人，在「下调这类上传的单批大小」与「上传后只标待刷新、由打开触发重算（同步改 D-19 与 AC#5）」之间确认后再做。
- 分批推送时每一批上传各重算一次，成本按批计，最后一批的预览留作当前。
- 惰性重算不引入后台任务：每次重算都是一条由人触发的命令，锁顺序与成本上限和今天的 `candidate` 相同（D-19 的理由）。

**三端对称**

- 判定函数、对话框、主动作按钮与变更请求页都是协作包的一份代码与一份原生 DOM；三端只经 ADMIN-US-227 的同名绑定读取 `mainAction`。新 testid（对话框、主动作的各个 `data-action`、预览待刷新标记、刷新按钮）登记进 ADMIN-US-227 的契约文档；文案进 `messages.ts`，中文与英文各一份。
- 不依赖平台新能力，没有需要在 ADMIN-US-226 验证的假设。

**用例**

- `packages/collaboration/e2e/collaboration.spec.ts` 里走「创建、请求审核、生成合并预览」三步的用例（主流程、两阶段审批、六项权限、恢复历史版本）与助手 `createPr()`、`preparePr()` 改走送审；断言不变。`server/engine.spec.ts` 里关闭重开不能沿用旧预览、再次同步后旧批准失效的用例保留，补上同事务重算之后的新断言。

## 实现文件

- `rxdb-admin-template/packages/collaboration/src/submission.ts`（新增）—— 主动作判定的纯函数，客户端与服务端共用
- `rxdb-admin-template/packages/collaboration/src/submission.spec.ts`（新增）—— 先写红测试：判定表逐行、离线、升级前的草稿
- `rxdb-admin-template/packages/collaboration/src/server/tasks.ts` —— 新增送审命令；`upload()` 对审核中的变更请求同事务重算；`pr_state` 进入待审核时生成预览；`pr` 与送审拒绝已合并的分支
- `rxdb-admin-template/packages/collaboration/src/server/governance.ts` —— 从 `makeCandidate()` 抽出生成预览的公共函数；`candidateGuards()` 放宽到审核者（不带冲突选择、无冲突）；预加载声明覆盖送审、上传与状态变更
- `rxdb-admin-template/packages/collaboration/src/server/scope.ts` —— 送审命令的加载与加锁；`prState()` 增加主干引用共享锁
- `rxdb-admin-template/packages/collaboration/src/server/plan.ts`、`rxdb-admin-template/packages/collaboration/src/server/content.ts`、`rxdb-admin-template/packages/collaboration/src/server/merge-inputs.ts` —— 上传的预加载带上三方输入；来源侧包含本次请求携带的版本
- `rxdb-admin-template/packages/collaboration/src/server/discussion.ts` —— `notify()` 增加按类别、按指定收件人写入
- `rxdb-admin-template/packages/collaboration/src/server/engine.ts` —— 计划与执行接入送审命令；送审与再次推送后的通知
- `rxdb-admin-template/packages/collaboration/src/server/input.ts`、`rxdb-admin-template/packages/collaboration/src/model.ts` —— 送审命令的字段；三个通知类别
- `rxdb-admin-template/packages/collaboration/src/approval.ts` —— 导出「当下能批准的成员」供通知收件人使用
- `rxdb-admin-template/packages/collaboration/src/reader.ts` —— 团队页补读审核中变更请求当前预览的五列摘要
- `rxdb-admin-template/packages/collaboration/src/client/submit-dialog.ts`（新增）—— 送审、推送并送审、请求合并的对话框
- `rxdb-admin-template/packages/collaboration/src/client/push-confirm.ts`（由 ADMIN-US-229 新增）—— 记录清单供对话框复用；推送结果提示的下一步改为送审或请求合并
- `rxdb-admin-template/packages/collaboration/src/client/pr-view.ts` —— 删除 `openCreate()` 与分步的状态按钮；撤回；预览待刷新、自动重算与刷新按钮
- `rxdb-admin-template/packages/collaboration/src/client/mount.ts`、`rxdb-admin-template/packages/collaboration/src/client/task-view.ts` —— 删除 `taskPr()`、`TaskPrActions` 与旧的创建入口
- `rxdb-admin-template/packages/collaboration/src/client/sync-workbench.ts`、`rxdb-admin-template/packages/collaboration/src/client/sync-group.ts`（由 ADMIN-US-227 新增）—— `mainAction` 的五种动作与组合动作「推送并送审」
- `rxdb-admin-template/packages/collaboration/src/client/branch-state.ts`（由 ADMIN-US-249 新增）—— 升级前的草稿不再算审核中
- `rxdb-admin-template/packages/collaboration/src/client/notifications-view.ts` —— 三类通知的文案
- `rxdb-admin-template/packages/collaboration/src/client/controller.ts` —— 送审与推送并送审的命令入口；`stale` 的静默重读
- `rxdb-admin-template/packages/collaboration/src/space-features.ts`（由 ADMIN-US-242 新增）—— 登记送审与请求合并
- `rxdb-admin-template/packages/collaboration/src/messages.ts` —— 主动作、对话框、预览待刷新、通知与各类拒绝原因的中英文词条
- `rxdb-admin-template/packages/collaboration/src/server/engine.spec.ts`、`rxdb-admin-template/packages/collaboration/src/server/repository.integration.spec.ts`、`rxdb-admin-template/packages/collaboration/src/server/contract.integration.spec.ts` —— 先写红测试：一步送审、带冲突送审、同事务重算、审核者触发的边界、并发送审只成一条
- `rxdb-admin-template/packages/collaboration/src/client/pr-view.spec.ts`、`rxdb-admin-template/packages/collaboration/src/client/controller.spec.ts` —— 待刷新的呈现、自动重算只发一次、推送并送审的中断
- `rxdb-admin-template/packages/collaboration/scripts/edge-resource-benchmark.mjs` —— 送审、带审核中变更请求的上传两档
- `rxdb-admin-template/packages/collaboration/e2e/collaboration.spec.ts` —— 三步的用例与助手改走送审
- `rxdb-admin-template/packages/collaboration/e2e/shell/`（由 ADMIN-US-225 新增的目录）—— 送审与请求合并的三端多账号用例（新增）
- `rxdb-admin-template/packages/collaboration/README.md` —— 命令清单与 testid 契约

## References

- [同步、空间与分支体验重做：方案与实施计划](../../plans/sync-workbench-redesign-tasks.md)（用户词汇「送审 / 请求合并 / 变更请求」、信息架构里的条件主动作）
- [协作共享契约](../../collaboration-contract.md)：C02、C04 的修订、C05、C07、C09、C10
- [决策 D-14～D-24](../../decisions.md#d-14单一数据通道)：D-19
- [ADMIN-EPIC-009](../../epics/ADMIN-EPIC-009.md)
- 前置：[ADMIN-US-229 顶栏显式推送](ADMIN-US-229-explicit-push.md)
- 前置：[ADMIN-US-207 数据变更 PR 创建与生命周期](ADMIN-US-207-data-pr-lifecycle.md)（AC#1～AC#3 由本故事接替，AC#4 保留）
- 前置：[ADMIN-US-257 接替已送审的分支并留痕](ADMIN-US-257-succeed-reviewed-branch-with-trace.md)
- 前置：[ADMIN-US-243 空间设置：主干保护与审批阶段配置](ADMIN-US-243-space-settings-protection-stages.md)
- 旧故事：[ADMIN-US-211 三方冲突检测与合并预览](ADMIN-US-211-three-way-conflict-preview.md)（AC#5 由本故事接替）、[ADMIN-US-209 数据 PR 审核、批准与要求修改](ADMIN-US-209-review-approval.md)、[ADMIN-US-212 有权限合并与原子提交](ADMIN-US-212-authorized-atomic-merge.md)、[ADMIN-US-214 评论通知与增强讨论协作](ADMIN-US-214-comment-notifications.md)
- 前序阶段：[ADMIN-US-227 同步工作台内核、三端同名绑定与顶栏同步组](ADMIN-US-227-sync-workbench-kernel-bindings-header.md)、[ADMIN-US-233 权限变化的即时反馈](ADMIN-US-233-permission-change-feedback.md)（通知的类别）、[ADMIN-US-242 按角色显隐](ADMIN-US-242-role-based-visibility.md)、[ADMIN-US-249 工作分支：保存即有分支与顶栏分支芯片](ADMIN-US-249-working-branch-and-branch-chip.md)、[ADMIN-US-254 团队分支：看见同事在改什么，并能移交](ADMIN-US-254-team-branches-transfer.md)、[ADMIN-US-255 看得懂的差异与冲突处理](ADMIN-US-255-readable-diff-conflict-resolution.md)、[ADMIN-US-256 更新分支](ADMIN-US-256-update-branch-local-or-unreviewed.md)、[ADMIN-US-261 直接推送到主干](ADMIN-US-261-direct-push-to-main.md)（主动作位、来源侧单元的传入）
- 后续：[ADMIN-US-263 审核一屏完成：合并条件清单、批准并合并与自动合并](ADMIN-US-263-single-screen-review-merge-checklist.md)、[ADMIN-US-264 主干无冲突前进时保留已有批准（空间开关）](ADMIN-US-264-keep-approvals-on-clean-advance.md)、[ADMIN-US-265 变更请求收件箱、通知与在线成员进入外壳](ADMIN-US-265-review-inbox-notifications-presence-in-shell.md)
- 既有测量：[ADMIN-US-220 协作服务只部署 Supabase 即可运行](ADMIN-US-220-supabase-only-deployment.md)（AC#3）
