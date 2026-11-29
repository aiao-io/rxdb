---
id: ADMIN-US-232
title: 需要处理：分叉、结果不确定与会话过期
status: Backlog
priority: High
epic: ADMIN-EPIC-006
created: 2026-11-29
updated: 2026-11-29
tags: [admin, sync, recovery, offline, session, collaboration]
dependsOn: [ADMIN-US-229, ADMIN-US-230]
capabilities: [rxdb:US-306]
---

# 用户故事：需要处理：分叉、结果不确定与会话过期

## 作为/我想要/以便

**作为** 空间成员
**我想要** 推送失败或结果不明时知道原因并有明确的下一步
**以便** 不丢修改，也不被一次失败卡住其他操作

## 背景

- 交付阶段：阶段 2，顺序与出口见[计划](../../plans/sync-workbench-redesign-tasks.md#分阶段交付)；归属 [ADMIN-EPIC-006](../../epics/ADMIN-EPIC-006.md)。
- 承接的旧验收：[ADMIN-US-206](ADMIN-US-206-draft-sync-offline-recovery.md) AC#5、AC#8、AC#9。旧故事保持 Done 留档，本故事交付时在对应旧 AC 旁注明接替关系。
- 分叉的现状：服务端对预期头不符的上传返回 `diverged`（`server/tasks.ts` 的 `upload()`），云端与本机内容都保留；客户端只显示一条可关闭的提示（`controller.ts` 的 `failure()`），状态不落盘。出路只有「另存为新任务…」（`fork()`）；想放弃本机版本跟上云端，要先另存一次再点「拉取远端版本」（`team-tasks.ts` 的 `fastForward()` 只在已另存或本机干净时放行）。
- 结果不确定的现状：除上传外的云端命令共用一个待确认槽，存在 `sessionStorage` 的 `admin-collaboration-pending:<用户>`（`controller.ts` 的 `pending()`、`executeCommand()`）。槽里有记录时，任何新的云端变更都以 `pending` 被拒，包括与它无关的评论、审核与新建；记录随标签页关闭而消失。上传的待确认记录另存在本机任务记录里（`task-ledger.ts` 的 `PendingUpload`，localStorage），本来就按分支保存、不占这个槽。
- 离线与文案的现状：离线时只有「另存为新任务…」按在线状态停用（`task-view.ts`），其余云端入口照常可点。`fetch` 抛出的网络异常不是 `CollaborationError`，`executeCommand()` 不会清掉它留下的待确认记录，于是离线误点一次就落进上一条的阻塞，界面显示的是浏览器的英文原文（`failure()` 直接取 `error.message`）。
- 规则来源：契约「下一版规则」里 C03 的修订（两条出路）、C02 的修订（重试复用版本标识与幂等键）、C07（待确认请求只阻塞同一分支、待办入口分工）；D-15（联网恢复不自动推送）。会话矩阵沿用契约 C01 与 D-10，[ADMIN-US-201](ADMIN-US-201-supabase-email-otp-session.md) 不变，本故事只补同步组在会话过期时的呈现。
- 条目显示在 [ADMIN-US-231](ADMIN-US-231-sync-center.md) 的「需要处理」区块，两条故事同批交付。权限变化（[ADMIN-US-233](ADMIN-US-233-permission-change-feedback.md)）、合并后的搬迁（[ADMIN-US-235](ADMIN-US-235-after-merge-local-landing.md)）、本机副本异常（[ADMIN-US-236](ADMIN-US-236-local-copy-self-check-repair.md)）沿用本故事的条目结构登记各自的条目。

## 范围边界

### In Scope

- 需要处理条目的结构、存储与条目卡片的呈现：原因、所在分支、动作、可折叠的技术详情；按 用户 × 空间 落盘，跨标签页可见；条目数由内核给出，顶栏状态标识与同步中心开关读同一个数
- 分叉条目的两条出路：「另存为新分支」「放弃本机修改并跟上」；推送被拒与拉取发现的分叉（ADMIN-US-230 在阶段 1 已登记条目并计数）用同一种条目
- 结果不确定：待确认记录按命令与分支保存，只拦同一条分支的推送与合并；「确认结果」与「重试」；超过回执保留期后的「重新发送」与「放弃」
- 会话过期时同步组的呈现，以及重新登录后未完成推送的续传
- 离线时全部云端入口停用并写明原因，不产生待确认记录
- 错误文案：分支名、记录显示名、可读原因、下一步；技术详情折叠；中英文词条

### Out of Scope

- 权限变化产生的条目：归 [ADMIN-US-233](ADMIN-US-233-permission-change-feedback.md)
- 合并之后未推送修改的搬迁归 [ADMIN-US-235](ADMIN-US-235-after-merge-local-landing.md)；本机副本异常归 [ADMIN-US-236](ADMIN-US-236-local-copy-self-check-repair.md)；超限分批归 [ADMIN-US-229](ADMIN-US-229-explicit-push.md)
- 把主干新版本并进分支时的冲突选择：归 [ADMIN-US-255](ADMIN-US-255-readable-diff-conflict-resolution.md)、[ADMIN-US-256](ADMIN-US-256-update-branch-local-or-unreviewed.md)
- 同一条分支上两台设备各自版本的自动合并：不在本轮，出路只有另存与放弃
- 强制覆盖云端：不提供，服务端继续按预期头拒绝
- 升级前留下的全局待确认请求的迁移：归 [ADMIN-US-251](ADMIN-US-251-upgrade-existing-tasks-ledger-pending.md)
- 顶栏「拉取」「推送」的停用原因表本身：归 [ADMIN-US-227](ADMIN-US-227-sync-workbench-kernel-bindings-header.md)；本故事把其中的 `pending-request` 收窄为按分支判定，给 `session-expired` 接上恢复入口，并新增原因码 `diverged`（此分支已分叉，适用于推送）
- 会话矩阵本身（登录、退出、换号、撤权锁定）：[ADMIN-US-201](ADMIN-US-201-supabase-email-otp-session.md) 不变

## 验收标准

| #   | 前置条件                                                                   | 操作                                                                                             | 预期结果                                                                                                                                                                                                                                     | 状态 |
| --- | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| 1   | 同一条分支在我的另一台设备已推送新版本，本机在它之前的版本上有未推送的修改 | 本机点推送；再绕过界面，以本机已知的旧分支头直接调用上传命令                                     | 两次都被服务端拒绝，云端分支头不变；本机的修改原样保留；需要处理新增一条分叉条目，写明分支名与云端新版本的作者和时间，动作为「另存为新分支」与「放弃本机修改并跟上」；该分支的推送停用并读出原因，保存与其他分支的推送不受影响               | ⬜   |
| 2   | 存在分叉条目，原分支有进行中的变更请求，我有编辑权                         | 选「另存为新分支」并确认名称；回执丢失后再点一次                                                 | 本机的修改进入新分支，已存下的版本标识与作者不变；云端只多出一条新分支；原分支跟上云端版本，它的变更请求仍指向原分支；当前位置切到新分支，条目消失                                                                                           | ⬜   |
| 3   | 存在分叉条目                                                               | 选「放弃本机修改并跟上」，先取消一次，再确认                                                     | 确认框逐条列出将丢失的记录与字段的改前→改后；取消后零变化；确认后该分支的数据等于云端版本，该分支不再有未推送内容，条目消失；云端没有任何变化                                                                                                | ⬜   |
| 4   | 对分支甲的一次推送没有收到明确结果                                         | 继续发表评论、批准另一条变更请求、切换空间、在分支乙上推送；再对分支甲推送、对甲的变更请求点合并 | 评论、批准、切换空间与分支乙的推送照常成功；只有分支甲的推送与合并被拦下，并指向需要处理里的条目；条目提供「确认结果」与「重试」                                                                                                             | ⬜   |
| 5   | 存在一条结果不确定的条目，服务端其实已接受那次推送                         | 关闭标签页后重新打开；在另一个标签页查看；点「确认结果」                                         | 重开后条目仍在，另一个标签页同样显示；确认后按已成功处理，云端同一版本只有一份，条目消失。服务端没有接受时点「重试」沿用原幂等键；超过回执保留期的条目改为「重新发送」与「放弃」，不自动重发                                                 | ⬜   |
| 6   | 推送途中服务端判定会话失效；另一次是离线期间会话自然过期                   | 观察；重新登录同一账号后查看并重试                                                               | 前者：推送停止，修改与已存下的版本保留，回到登录页，登录后回到原空间与分支，未完成的推送出现在同步中心，重试后云端每个版本只有一份。后者：留在当前页面，保存照常，顶栏状态标识显示「会话已过期」并给出重新登录入口，拉取与推送停用并读出原因 | ⬜   |
| 7   | 设备离线                                                                   | 逐一聚焦并点击评论、审核、合并、另存为新分支、放弃本机修改并跟上、确认结果、重试；随后恢复联网   | 入口保留、可聚焦，读屏读出离线原因；点击不发请求，不产生待确认记录，需要处理的数量不变；恢复联网后入口可用，不自动推送                                                                                                                       | ⬜   |
| 8   | 界面语言分别为中文与英文；各制造一次分叉、一次网络中断、一次服务暂不可用   | 阅读提示与需要处理条目                                                                           | 用分支名、记录显示名与可读原因描述并给出下一步；技术详情（错误码、版本标识）默认折叠；任何位置都不出现浏览器的英文原文或未翻译的文字                                                                                                         | ⬜   |
| 9   | 三端                                                                       | 运行同一份分叉、结果不确定与离线用例                                                             | 结果一致                                                                                                                                                                                                                                     | ⬜   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据：尚未实现。交付时按 AC 编号补测试文件与复验命令，三端各有同层证据。

## 技术笔记

- 下文的函数是今天承载这些行为的位置；ADMIN-US-227 把它们收进内核后，改动落在内核里的对应函数。全部逻辑在内核与协作包的原生 DOM 里，三端只经 `useSyncWorkbench` 读条目数与停用原因，用例同一份。
- **条目的来源与存储。** 内核快照的 `attention`（ADMIN-US-227 给出字段与空值，本故事定下它的形状）是各来源当前条目的合集，数量即列表长度；本故事交付来源接口、合集与条目卡片的渲染。来源分两种：落盘的——事实只有本机知道、不能从别处重新推出，如分叉与结果不确定，按 用户 × 空间 存在本机记录里（`task-ledger.ts`，localStorage），经 `storage` 事件同步到其他标签页；派生的——由现有状态现算，如 ADMIN-US-233 的权限变化（授权快照加本机记录），各标签页各自算出。条目是数据：`{ id, kind, branchId?, createdAt, 原因词条与占位值, 动作列表, 技术详情 }`；需要专门内容的条目（将丢失的清单、修复引导）由动作打开各自的对话框。首批 `kind`：`diverged`、`uncertain`；ADMIN-US-233、235、236、256 追加各自的类型。ADMIN-US-230 在阶段 1 已把分叉条目记进本机记录，本故事沿用那份记录并补上动作。
- **分叉的判定与登记。** 两处登记同一种条目：推送收到服务端 `diverged`（`details.remoteHead` 带云端分支头）；拉取发现当前分支本机与云端各有对方没有的版本（ADMIN-US-230 的拉取第 5 步）。推送前先比对内核已知的云端分支头，已不同就不再存成新版本、直接登记，免得多造一个注定被拒的版本。按错误码判断，不按消息文本（服务端消息「任务已分叉，请另存为新任务」随 ADMIN-US-228 的术语切换改写）。阶段 1 挂在推送结果提示上的「另存为新分支」动作（ADMIN-US-229）移到条目上。条目上的作者与时间取云端分支头那个版本的元数据（现有的 `reader.history()`）。
- **另存为新分支。** 沿用现有 `fork` 命令：`controller.fork()` → `TeamTasks.forkPlan()` / `adoptFork()`，云端已确认头之后的本机版本原样带到新分支；服务端 `fork()` 校验分叉起点落在原分支头到起点之间、记下来源分支，不动原分支与它的变更请求（承接 ADMIN-US-206 AC#9）。要改三点：命令走下面的待确认记录而不是全局槽；另存成功后原分支自动跟上云端（今天要用户再点一次「拉取远端版本」）；`fork` 一次最多带 100 个版本、4 MiB（`uploadChunk()`），超出时首批走 `fork`、其余按普通推送续传。
- **放弃本机修改并跟上。** 纯本机动作，不新增服务端命令：在云端已确认的头处另起一条本机分支（`createBranchFromCommit()`）、切过去、导入云端新版本（`importCommits()`，平台 US-319），本机分支记录改指新分支并清掉待确认上传。这就是 `fastForward()` 里「已另存之后从云端头另起分支」那段逻辑（ADMIN-US-230 删除 `fetchRemote()` 时为本故事保留），去掉「必须先另存」的前提。平台不改写历史，原本机分支留在库里不再引用。确认框的内容取 ADMIN-US-231 的待推送清单（同一份按记录合并的结果）。要下载云端版本，离线不可用。
- **待确认记录取代全局槽。** `controller.ts` 的 `pending()`、`executeCommand()`、`replayPending()`、`discardPending()` 与 `mount.ts` 的 `pendingView()` 改成按 `operationId` 多条保存：幂等键、空间、命令类型、`branchId`（有的话）、首次发出时间、请求体。带版本的命令（推送、另存）不存版本内容，只存幂等键与版本范围（与 `PendingUpload` 相同），重试时从本机库重新导出，避免 4 MiB 的请求体写进 localStorage。拦截规则：新命令只有在「同一空间、同一 `branchId`，且类型是推送、另存、放弃并跟上或合并该分支的变更请求」时才被拦。不带 `branchId` 的记录（评论、审核结论、成员与设置）不拦任何命令，先后由服务端已有的预期修订号裁决（契约 C05 的结论修订号、成员代次）。
- **何时留下记录。** `api.ts` 的 `uncertain`（响应不是 JSON）、`unavailable`（503、504、546 共发送 4 次仍失败）、`internal`，以及 `fetch` 抛出的网络异常——后者今天不是 `CollaborationError`，要在 `CollaborationApi` 的 `send()` 里归一成一个稳定错误码。明确的业务拒绝不留记录。推送的结果不确定时，同步中心「上次未完成上传的版本」里的对应行只显示状态并指向本条目，处置动作只在条目上（同一件事只有一个处置入口）。
- **确认与重试。** 「确认结果」只调 `reader.receipt()` 查 `admin_receipts`（只读得到本人、保留期 30 天内的回执），不重发；「重试」按原 `operationId` 重发。超过 `autoRetryWindowMs`（保留期减 1 天，`task-ledger.ts`）沿用现有的「重新发送 / 放弃」分支。
- **离线。** 内核在发出任何云端命令之前先判在线（`navigator.onLine` 与会话层的 `online`），离线直接给出停用原因，不写待确认记录。视图层统一经 `elements.ts` 的 `button()` 新增的停用原因渲染 `aria-disabled`（今天用原生 `disabled`，不可聚焦）。阶段 2 的审核与合并仍是旧界面，`pr-view.ts`、`admin-view.ts`、`workspace-view.ts` 里的云端按钮一并接入。
- **会话。** 不改会话矩阵。会话失效（命令入口返回 `unauthenticated`，或 Auth 明确拒绝）沿用 `failure()` → `session.signOut()` → 三端根组件带着当前地址跳登录页（D-10）；未完成的上传记在本机分支记录里，重新登录并联网验证后按原幂等键续传（ADMIN-US-201 AC#8）。「会话已过期」状态由会话层快照推出：`AuthSession.online` 为 false 且 `expiresAt` 已过，对应契约 C01「热续作中自然过期」那一格，本机保存继续。
- **文案。** `failure()` 不再直接显示 `error.message`：非 `CollaborationError` 一律映射到词条（网络中断、服务暂不可用、未知错误），原文进折叠的技术详情。记录显示名用 `titleOf()` 与宿主的 `labels`。新词条登记到 `src/messages.ts`。
- 不新增服务端命令与迁移，不依赖平台新能力。

## 实现文件

- `rxdb-admin-template/packages/collaboration/src/client/controller.ts` —— `pending()` / `executeCommand()` / `replayPending()` 改为按分支的多条待确认记录；`failure()` 的文案映射；`fork()` 成功后原分支跟上云端；新增「放弃本机修改并跟上」
- `rxdb-admin-template/packages/collaboration/src/client/api.ts` —— `send()` 把网络异常归一成稳定错误码
- `rxdb-admin-template/packages/collaboration/src/client/team-tasks.ts` —— `fastForward()` 保留下来的另起分支逻辑去掉必须先另存的前提；推送前的分叉预检
- `rxdb-admin-template/packages/collaboration/src/client/task-ledger.ts` —— 待确认记录与落盘条目的存取
- `rxdb-admin-template/packages/collaboration/src/client/attention.ts`（新增）—— 需要处理条目的类型、来源接口、合集与条目卡片的原生 DOM
- `rxdb-admin-template/packages/collaboration/src/client/task-view.ts` —— 「另存为新任务…」按钮下线，入口迁到分叉条目
- `rxdb-admin-template/packages/collaboration/src/client/mount.ts` —— 全局 `pendingView()` 下线，改由同步中心的条目呈现
- `rxdb-admin-template/packages/collaboration/src/client/elements.ts` —— `button()` 的停用原因（`aria-disabled`）
- `rxdb-admin-template/packages/collaboration/src/client/pr-view.ts` —— 云端入口按在线状态停用并写原因
- `rxdb-admin-template/packages/collaboration/src/client/admin-view.ts` —— 同上
- `rxdb-admin-template/packages/collaboration/src/client/workspace-view.ts` —— 同上
- `rxdb-admin-template/packages/collaboration/src/messages.ts` —— 新词条
- `rxdb-admin-template/packages/collaboration/src/client/controller.spec.ts` —— 待确认记录的隔离、保留与过期
- `rxdb-admin-template/packages/collaboration/src/client/team-tasks.spec.ts` —— 另存与放弃并跟上
- `rxdb-admin-template/packages/collaboration/e2e/collaboration.spec.ts` —— 现有「跨设备分叉另存」用例迁到新入口，补放弃并跟上、结果不确定与离线

## References

- [同步、空间与分支体验重做：方案与实施计划](../../plans/sync-workbench-redesign-tasks.md)
- [协作共享契约](../../collaboration-contract.md#下一版规则)（C01、C02 与 C03 的修订、C07）
- [决策 D-14～D-24](../../decisions.md#d-14单一数据通道)（D-15）；[决策](../../decisions.md)（D-10）
- [ADMIN-EPIC-006](../../epics/ADMIN-EPIC-006.md)
- 前置：[ADMIN-US-229 顶栏显式推送](ADMIN-US-229-explicit-push.md)
- 前置：[ADMIN-US-230 顶栏显式拉取：主干落地并立即可见](ADMIN-US-230-explicit-pull-visible.md)
- 同批：[ADMIN-US-231 同步中心](ADMIN-US-231-sync-center.md)
- 相关：[ADMIN-US-227 同步工作台内核、三端同名绑定与顶栏同步组](ADMIN-US-227-sync-workbench-kernel-bindings-header.md)
- 相关：[ADMIN-US-251 升级不丢工作：存量任务、本机记录与待确认请求](ADMIN-US-251-upgrade-existing-tasks-ledger-pending.md)
- 承接的旧故事：[ADMIN-US-206 草稿云同步、跨设备续作与离线恢复](ADMIN-US-206-draft-sync-offline-recovery.md)
- 相关旧故事：[ADMIN-US-201 Supabase 邮箱验证码登录与会话恢复](ADMIN-US-201-supabase-email-otp-session.md)
- 平台能力：[US-306 工作树与提交操作](../../../../requirements/stories/collaboration/US-306-working-tree-commits.md)
- 平台能力：[US-319 导入远端提交：保留提交身份并快进分支头](../../../../requirements/stories/collaboration/US-319-remote-commit-import.md)
