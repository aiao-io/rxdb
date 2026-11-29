---
id: ADMIN-US-228
title: 术语一次切换与协作用例迁移
status: Backlog
priority: High
epic: ADMIN-EPIC-006
created: 2026-11-29
updated: 2026-11-29
tags: [admin, collaboration, terminology, i18n, e2e]
dependsOn: [ADMIN-US-225, ADMIN-US-227]
capabilities: []
---

# 用户故事：术语一次切换与协作用例迁移

## 作为/我想要/以便

**作为** 空间成员
**我想要** 团队空间的界面、提示、报错与文档从头到尾只用一套词：空间、主干、分支、修改、版本、推送、拉取、变更请求、合并预览、退回修改、主干保护和五个角色名
**以便** 不必同时记「任务」与「分支」、「PR」与「变更请求」两套说法，照着文档操作时能在界面上找到同一个词

## 背景

- 交付阶段：阶段 1，顺序与出口见[计划](../../plans/sync-workbench-redesign-tasks.md#分阶段交付)；归属 [ADMIN-EPIC-006](../../epics/ADMIN-EPIC-006.md)。不承接旧验收：只换文案与用例定位，不改变任何旧 AC 的语义。
- 现状（词条）：协作界面的文案集中在 [messages.ts](../../../packages/collaboration/src/messages.ts) 的 `collaborationEnglish`，键是源码里的中文原文，值是英文，共 563 条；[messages.spec.ts](../../../packages/collaboration/src/messages.spec.ts) 扫描协作包源码，含汉字的字面量不在目录里即失败，服务端经 HTTP 返回的报错文本也在其内。键里含「任务」的 50 条、「PR」37 条、「候选」19 条、「同步」26 条、「提交」45 条、「共享数据」与「共享分支」15 条。三端应用自己的词条另有「团队协作」（`nav.collaboration`）与「任务数据」（`teamEditor.entities`）。
- 现状（用例）：[collaboration.spec.ts](../../../packages/collaboration/e2e/collaboration.spec.ts) 19 条、[date-import.spec.ts](../../../packages/collaboration/e2e/date-import.spec.ts) 1 条，本机拓扑下以 react、angular、vue 三个项目各跑一遍；已部署目标另有 [deployed-smoke.spec.ts](../../../packages/collaboration/e2e/deployed-smoke.spec.ts) 按「共享数据 · 团队名」标题定位。用例靠按钮名与少量标识定位：「同步」「新建任务」「创建 PR…」「批准当前候选」「生成合并候选并检查」「合并到共享数据」「刷新团队状态」，以及 `team-switcher`、`data-task-state`、`data-local-head`。
- 为什么一次切：新模型把「任务」升格为「分支」，把「同步」拆成「推送」与「拉取」（D-15、D-16，见[决策](../../decisions.md)）；阶段 1 的审核与合并沿用现有四页签界面，但要已换新词。只改新界面，成员会在同一屏看到两套说法；分两次改，用例要迁两遍。术语表见计划「用户词汇」与契约 C07（[下一版规则](../../collaboration-contract.md#下一版规则)）。
- 分工：任务状态条、团队切换、协作页内嵌编辑区这些被替换的界面，由 ADMIN-US-229、ADMIN-US-230、ADMIN-US-237、ADMIN-US-238、ADMIN-US-249 按术语表重写。本故事交付术语表常量与停用词门禁，改写留存的界面（变更请求四页签、历史与审计、通知、成员、邀请）与服务端报错文本，并迁移全部现有用例。旧 AC 的去向由 ADMIN-US-225 的逐行对照表决定，本故事不重新判定。
- 角色名：开发种子 [accounts.mjs](../../../scripts/dev/accounts.mjs) 已有管理员、编辑者、审核者、只读成员四个账号，职责说明仍写「建任务、编辑并同步草稿、发起 PR」；合并者账号由 ADMIN-US-225 补。界面今天没有角色名：成员表是六项权限成列（[admin-view.ts](../../../packages/collaboration/src/client/admin-view.ts) 的 `permissionLabels`：查看、编辑与提交、评论、审核、合并、成员管理），合并按钮写「合并到共享数据」。计划术语表右列的「发布权」在现有界面与词条里不存在，只作为停用说法登记。

## 范围边界

### In Scope

- 术语表常量：每个概念一个中文词、一个英文词、若干停用的旧说法与允许的固定搭配；分支状态固定六个词
- 停用词门禁：覆盖协作词条目录（中文键与英文值）、三端应用词条、协作包源码里的中文字面量、开发种子与开发导航、README 文档
- 留存界面与服务端报错文本的改写（中文与英文）：任务→分支、PR→变更请求、候选→合并预览、要求修改→退回修改、共享数据→主干、团队→空间、提交→版本、合并到共享数据→合并到主干，权限称呼改为角色名与合并权
- 现有协作用例的迁移清单与迁移：逐条写明承载的旧 AC 与去向，改写后在三端运行
- testid 与 data 属性的迁移清单：保留、改名、下线三类，以及各由哪条故事落地
- 开发种子、开发导航与文档里的角色名和职责说明

### Out of Scope

- 重做审核界面的布局：四页签保留，一屏审核属 ADMIN-US-263
- 改变任何服务端语义：命令类型、错误码、HTTP 字段、表与列、代码标识（`TaskView`、`candidateId`、`tasks` 表等）都不改名
- 新界面自己的文案（ADMIN-US-227 的同步组、ADMIN-US-229 的确认条、ADMIN-US-230 的拉取提示、ADMIN-US-237 的切换器、ADMIN-US-249 的分支芯片）：由各故事按术语表撰写，受本故事的门禁约束
- 把六项权限复选换成角色下拉（ADMIN-US-241）；主干保护三档的设置界面（ADMIN-US-243）
- 旧 AC 去向的判定与逐行对照表（ADMIN-US-225）
- 用户录入的内容：分支名、标题、说明、评论里的旧词原样保留，不批量改写
- 已留档的旧故事、旧计划与证据文档里的旧词（D-23）；本机数据页面的文案

## 验收标准

| #   | 前置条件                                             | 操作                                                                                                                   | 预期结果                                                                                                                                                                                                          | 状态 |
| --- | ---------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| 1   | 升级后的三端应用，界面语言分别为中文与英文           | 以五个角色账号走遍团队空间的全部页面、对话框、空态、停用原因与报错提示（含离线、锁定、撤权），抓取可见文本与可访问名称 | 不出现术语表登记的停用说法：任务、开始修改、PR、候选、B / S / T 标注、要求修改、共享数据、发布权，以及作动作名的同步、指版本的提交；英文界面同样不出现 Task、PR、Candidate、Shared data；产品文案全部来自词条目录 | ⬜   |
| 2   | 术语表常量                                           | 运行停用词门禁；再向词条目录加回一条含停用说法的词条后重跑                                                             | 第一次通过：每个概念只有一个中文词和一个英文词，分支状态的文案只有仅在此设备、已推送、审核中、已合并、已归档、已被接替六个；第二次失败并指出文件与词条                                                            | ⬜   |
| 3   | 现有协作用例（本机拓扑与已部署目标）与迁移清单       | 按清单改写后以三端为目标运行，并运行清单校验                                                                           | 清单覆盖每一条现有用例；标为保留的用例都在，标题注明承载的旧 AC，全部通过；标为由新用例接替的写明接替它的故事与 AC；没有被删除、跳过或标记待修的保留用例                                                          | ⬜   |
| 4   | 开发种子、开发导航与 README                          | 查看角色名与职责说明                                                                                                   | 角色名为管理员、合并者、编辑者、审核者、只读成员，与界面和角色常量逐字一致；职责说明不含停用说法                                                                                                                  | ⬜   |
| 5   | 没有合并权的成员的有效会话                           | 绕过界面直接调用合并命令，并在界面上触发同一拒绝                                                                       | 服务端拒绝，主干无变化；错误码与 HTTP 状态和切换前相同，只有提示文案换成新词                                                                                                                                      | ⬜   |
| 6   | 切换前已存在名称、标题或评论里含旧词的分支与变更请求 | 升级后打开并切换界面语言                                                                                               | 用户录入的内容原样显示，不被改写也不被翻译；周围的产品文案用新词                                                                                                                                                  | ⬜   |
| 7   | testid 迁移清单                                      | 在三端构建产物与全部用例里查找清单中的标识                                                                             | 标为下线的在三端都找不到，用例里也不再引用；标为保留或改名的在三端都存在且同名                                                                                                                                    | ⬜   |
| 8   | 三端                                                 | 运行同一份迁移后的协作用例与停用词走查                                                                                 | 结果一致，同一页面在三端的可见文案相同                                                                                                                                                                            | ⬜   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据：尚未实现。交付时按 AC 编号补测试文件与复验命令，三端各有同层证据。

## 交付阶段

1. 步骤一，ADMIN-US-227 之后即可开始，与阶段 1 的功能故事并行：术语表常量与停用词门禁；留存界面、服务端报错、三端应用词条、种子与文档的改写；两份迁移清单定稿。这一步门禁带一份豁免清单，只列还没被替换的旧界面文件，每条写明由哪条故事移除。对应 AC#2、AC#4、AC#5、AC#6。
2. 步骤二，阶段 1 出口：ADMIN-US-229、ADMIN-US-230、ADMIN-US-237、ADMIN-US-238、ADMIN-US-249 的新界面合入后，豁免清单清空，全部用例按清单迁移并在三端通过。对应 AC#1、AC#3、AC#7、AC#8。故事在这一步之后才能标 Done。

## 技术笔记

**词条机制**

- 不新增服务端命令，不依赖平台新能力。
- 词条的键就是中文原文：改一处文案，要在同一次改动里改源码字面量、目录的键和英文值。`tx()` 只翻译目录里有的键；服务端报错经 `demand(条件, 错误码, 文案)` 抛出，客户端用同一份目录显示。客户端与命令入口（Node 与 Edge Function）共用 `messages.ts`，必须同一个 PR 改、同批发布。产品尚未上云（D-09 第 6 条、D-12），不处理新旧版本并存时的文案。
- 服务端单测与集成用例里按文案断言的地方同步改，按错误码断言的不动；不新增、不删除服务端用例。

**术语表常量与门禁**

- 新增 `src/glossary.ts`，与计划「用户词汇」逐行对应：概念、中文词、英文词、停用的旧说法、允许的固定搭配，另有分支状态六个词。`messages.spec.ts` 增加停用词用例；三端 `workbench-i18n.spec.ts` 与 e2e 走查复用同一份常量。
- 判定按「停用说法 + 允许的固定搭配」：「团队」只允许出现在「团队空间」里；「同步」只允许出现在「同步中心」「同步中」「未同步」里；「提交」「草稿」不设通配豁免，确需保留的逐条登记理由，做法同 `messages.spec.ts` 现有的 `interpolatedAllowlist`。
- 文档检查的范围是下方「实现文件」列出的 README、开发导航与种子；反引号里的代码标识不算。
- 英文用词（建议稿，待产品负责人确认）：空间 Space、主干 Main、分支 Branch、修改 Changes、版本 Version、推送 Push、拉取 Pull、更新分支 Update branch、送审 Submit for review、请求合并 Request merge、变更请求 Change request、合并预览 Merge preview、退回修改 Send back、主干保护 Main protection、合并权 Merge permission、需要处理 Needs attention、工作树 Worktree；角色 Administrator、Merger、Editor、Reviewer、Read-only member。
- 变更请求的状态词今天是草稿、待审核、已关闭、已合并（`pr-view.ts`）。计划的术语表没有规定这一组：「草稿」是停用说法，「待审核」与分支状态「审核中」是同一件事的两个词。本故事按未送审、审核中、已关闭、已合并登记，待产品负责人确认。

**改写与移除的分工**（括号里是该文件含旧词的字面量数，按当前源码粗计）

- `client/pr-view.ts`（43）：本故事改写。「数据 PR」→「变更请求」；页签「提交」→「版本」；「批准当前候选」→「批准当前合并预览」；「生成合并候选并检查」→「生成合并预览并检查」；「要求修改」→「退回修改」；「合并到共享数据」→「合并到主干」；「共同起点 B：… · 来源 S：… · 目标 T：…」去掉字母标注。
- `client/controller.ts`（35）、`client/team-tasks.ts`（11）、`client/team-database.ts`（5）及其余客户端文件：提示与拒绝文案，本故事改写。
- `client/chrome.ts`（10）：分区页签名本故事改写；团队切换与「刷新团队状态」随 ADMIN-US-237、ADMIN-US-230 移除。
- `client/admin-view.ts`（6）：权限列名「编辑与提交」→「编辑」、「合并」→「合并权」，「审批策略」→「主干保护与审批阶段」；界面结构不动。
- `client/task-view.ts`（19）、`client/workspace-view.ts`（17）、`client/team-picker.ts`（10）：其中的「同步」「拉取远端版本」「新建任务」、团队卡片与共享数据面板由 ADMIN-US-229、ADMIN-US-249、ADMIN-US-237、ADMIN-US-238 用新界面替换，步骤一列入豁免清单。另存、放弃与本机数据导入三个入口在阶段 1 的处置见下方「用例迁移」的第三类；留下来的由本故事换词。
- `server/tasks.ts`（13）、`server/governance.ts`（10）、`server/access.ts`（5）及其余服务端文件：只改报错文本，不改错误码与判定。
- 三端 `i18n/domain-messages.ts` 的 `nav.collaboration`、`i18n/page-messages.ts` 的 `teamEditor.entities`：前者随 `/collaboration` 解散改写或移除（ADMIN-US-237），后者随内嵌编辑区移除（ADMIN-US-238）。
- 账号菜单里的「团队协作」入口（`client/account-menu.ts`）：去向由 ADMIN-US-237 定，本故事只保证不留停用说法。

**用例迁移**

- 把定位收敛到助手与 testid。`collaboration.spec.ts` 里的 `selectTeam`、`openView`、`createTask`、`syncTask`、`createPr`、`openPr` 六个助手是改动集中点。推送与拉取改点 `sync-push` / `sync-pull`，按 `data-sync-round` 等一轮结束（ADMIN-US-227）。只有文案本身就是验收内容的地方才按文字断言。
- 新增 `expectNoRetiredTerms(page)`：检查可见文本与可访问名称，跳过用户数据节点；每条迁移后的用例末尾与走查用例都调用。
- 迁移清单是一份数据文件：键为现有用例标题，值为承载的旧 AC、去向（保留并改写，或由某故事某条 AC 的用例接替）、迁移后的标题。清单校验三件事：现有标题全覆盖；标为保留的在迁移后的用例里找得到；仓库里没有 `test.skip`、`test.fixme`、`test.only`。旧 AC 一列取自 ADMIN-US-225 的对照表，两边不一致时以对照表为准并修正清单。
- 现有用例的起始盘点，供清单定稿时核对：
  - 只换词与入口定位：主流程「真实身份…原子合并」、邀请与验证码、语言切换、两阶段审批、六项权限、Broadcast、Presence、撤权、恢复历史版本、ADMIN-US-224 的两条授权快照用例，以及已部署目标的 rls、otp、smoke。
  - 入口随新故事改写：未保存输入拦截（ADMIN-US-229）、离线冷启动与锁定（ADMIN-US-237）、双空间切换（ADMIN-US-237）、Realtime 断开后补齐（元数据面保留，数据面归 ADMIN-US-230）、跨设备续作（ADMIN-US-230）。
  - 承接故事在阶段 2：本机数据导入的两条（`collaboration.spec.ts` 一条、`date-import.spec.ts` 一条，承接方 ADMIN-US-239）、跨设备分叉另存（ADMIN-US-232）、放弃草稿（ADMIN-US-231）。这三个入口今天在任务状态条与「我的任务」面板上，阶段 1 的故事没有写明这两块界面里它们的去留。清单定稿前须先定：阶段 1 出口保留这三个入口并换新词，或把对应的 AC 前移到阶段 1；两者都不做，这几条保留的旧 AC 在阶段 1 出口没有可运行的用例。

**testid 起始盘点**

- 保留：`account-menu`、`presence`（进顶栏属 ADMIN-US-265）、`entity-write-blocked`、`data-unsaved-input`、`data-offline-ready`。
- 改名：`team-switcher` → 空间切换器的标识，由 ADMIN-US-237 定名。
- 下线：`data-task-state`（任务状态条，ADMIN-US-229、ADMIN-US-249）、`team-editor`（ADMIN-US-238）、`collaboration-nav-link`（ADMIN-US-237）。
- 待定：`data-local-head`、`data-remote-head`。现有用例用它们断言本机与云端的版本标识；新界面须有等价的可观察锚点，由 ADMIN-US-229、ADMIN-US-230 指定后写入清单。

**三端对称**

- 协作界面是一份原生 DOM，文案改一处三端同时生效；三端各自要改的只有应用词条、README 与 `workbench-i18n.spec.ts`。AC#8 用三个 Playwright 项目跑同一份用例与走查来保证。

## 实现文件

- `rxdb-admin-template/packages/collaboration/src/glossary.ts`（新增）—— 术语表常量：概念、中英文词、停用说法、允许的固定搭配、分支状态六词。
- `rxdb-admin-template/packages/collaboration/src/messages.ts` —— 改词条的键与英文值。
- `rxdb-admin-template/packages/collaboration/src/messages.spec.ts` —— 增加停用词门禁、豁免清单与「加回停用说法即失败」的负例。
- `rxdb-admin-template/packages/collaboration/src/client/` —— `pr-view.ts`、`controller.ts`、`chrome.ts`、`admin-view.ts`、`history-view.ts`、`notifications-view.ts`、`team-tasks.ts`、`team-database.ts`、`mount.ts`、`account-menu.ts` 的文案字面量。
- `rxdb-admin-template/packages/collaboration/src/server/` —— `tasks.ts`、`governance.ts`、`access.ts`、`engine.ts`、`discussion.ts` 等的报错文本及按文案断言的单测。
- `rxdb-admin-template/packages/collaboration/e2e/collaboration.spec.ts`、`rxdb-admin-template/packages/collaboration/e2e/date-import.spec.ts`、`rxdb-admin-template/packages/collaboration/e2e/deployed-smoke.spec.ts` —— 按迁移清单改写定位与标题。
- `rxdb-admin-template/packages/collaboration/e2e/migration-map.ts`（新增）—— 用例与 testid 的迁移清单及其校验。
- `rxdb-admin-template/apps/react/src/app/i18n/`、`rxdb-admin-template/apps/angular/src/app/i18n/`、`rxdb-admin-template/apps/vue/src/app/i18n/` —— `domain-messages.ts`、`page-messages.ts` 的应用词条，`workbench-i18n.spec.ts` 复用停用词常量。
- `rxdb-admin-template/scripts/dev/accounts.mjs`、`rxdb-admin-template/scripts/dev/accounts.spec.mjs` —— 角色名与职责说明取自角色常量并核对。
- `rxdb-admin-template/scripts/dev/dashboard.html` —— 开发导航上的角色说明。
- `rxdb-admin-template/README.md`、`rxdb-admin-template/packages/collaboration/README.md`、`rxdb-admin-template/deploy/README.md`、`rxdb-admin-template/apps/react/README.md`、`rxdb-admin-template/apps/angular/README.md`、`rxdb-admin-template/apps/vue/README.md` —— 账号表、协作说明里的旧词。

## References

- [同步、空间与分支体验重做：方案与实施计划](../../plans/sync-workbench-redesign-tasks.md)
- [协作共享契约](../../collaboration-contract.md)：C07
- [Admin 产品决策](../../decisions.md)：D-15、D-16、D-23
- [ADMIN-EPIC-006](../../epics/ADMIN-EPIC-006.md)
- 前置：[ADMIN-US-225 三端全栈验收基座、角色预置账号与旧验收证据连续性](ADMIN-US-225-fullstack-acceptance-base-evidence-continuity.md)
- 前置：[ADMIN-US-227 同步工作台内核、三端同名绑定与顶栏同步组](ADMIN-US-227-sync-workbench-kernel-bindings-header.md)
- 按术语表重写旧界面的故事：[ADMIN-US-229 顶栏显式推送](ADMIN-US-229-explicit-push.md)、[ADMIN-US-230 顶栏显式拉取](ADMIN-US-230-explicit-pull-visible.md)、[ADMIN-US-237 空间切换器与空间路由](ADMIN-US-237-space-switcher-routes-restore.md)、[ADMIN-US-238 团队空间的实体页](ADMIN-US-238-team-space-entity-pages.md)、[ADMIN-US-249 工作分支与分支芯片](ADMIN-US-249-working-branch-and-branch-chip.md)
- 边界相邻：[ADMIN-US-241 角色预设与成员管理](ADMIN-US-241-role-presets-member-management.md)、[ADMIN-US-243 空间设置：主干保护与审批阶段配置](ADMIN-US-243-space-settings-protection-stages.md)、[ADMIN-US-263 审核一屏完成](ADMIN-US-263-single-screen-review-merge-checklist.md)
- 阶段 2 才承接的旧入口：[ADMIN-US-231 同步中心](ADMIN-US-231-sync-center.md)、[ADMIN-US-232 需要处理](ADMIN-US-232-needs-attention-divergence-uncertain-session.md)、[ADMIN-US-239 首次载入、离线浏览与从本机数据导入](ADMIN-US-239-first-load-offline-import-local.md)
- 词条运行时与门禁的来源：[ADMIN-US-003 完整客户端国际化接入](../platform/ADMIN-US-003-client-i18n.md)
- 现有四页签界面的来源：[ADMIN-US-207 数据变更 PR 创建与生命周期](ADMIN-US-207-data-pr-lifecycle.md)、[ADMIN-US-208 数据 PR 讨论、评论与变更定位](ADMIN-US-208-data-pr-discussion-comments.md)
