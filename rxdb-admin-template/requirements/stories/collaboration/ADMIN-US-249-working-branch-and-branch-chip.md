---
id: ADMIN-US-249
title: 工作分支：保存即有分支与顶栏分支芯片
status: In Progress
priority: High
epic: ADMIN-EPIC-008
created: 2026-11-29
updated: 2026-12-01
tags: [admin, branch, working-tree, header, collaboration]
dependsOn: [ADMIN-US-226, ADMIN-US-227, ADMIN-US-238]
capabilities: [rxdb:US-306, rxdb:US-308, rxdb:US-314]
---

# 用户故事：工作分支：保存即有分支与顶栏分支芯片

## 作为/我想要/以便

**作为** 有编辑权的空间成员（管理员、合并者、编辑者）
**我想要** 进入空间就能直接改数据，第一次保存时系统替我开好一条分支，并在顶栏常驻写明我在哪条分支上、还有几项修改没推送
**以便** 不用先学「新建任务」才能开工，也不会把修改保存到没想到的地方

## 背景

- 交付阶段：阶段 1，顺序与出口见[计划](../../plans/sync-workbench-redesign-tasks.md#分阶段交付)；归属 [ADMIN-EPIC-008](../../epics/ADMIN-EPIC-008.md)。与 [ADMIN-US-227](ADMIN-US-227-sync-workbench-kernel-bindings-header.md)、[ADMIN-US-238](ADMIN-US-238-team-space-entity-pages.md)、[ADMIN-US-250](ADMIN-US-250-local-consistency-multi-tab-undo-boundary.md)、[ADMIN-US-229](ADMIN-US-229-explicit-push.md)、[ADMIN-US-230](ADMIN-US-230-explicit-pull-visible.md) 同批交付。
- 承接的旧验收：ADMIN-US-205 AC#2、AC#4、AC#7；ADMIN-US-221 AC#6。旧故事保持 Done 留档，本故事交付时在对应旧 AC 旁注明接替关系。
- 现状：改数据之前必须先联网建任务（协作包 `rxdb-admin-template/packages/collaboration/src/`，本节路径同此前缀）。有编辑权的成员在工作区左栏「我的任务」里填「任务名称」、点「新建任务」（`client/workspace-view.ts` 的 `tasksPanel()`）；`client/controller.ts` 的 `createTask()` 先向服务端发 `task` 命令，服务端要求起点等于当时的主干头（`server/tasks.ts`），成功后 `openTask()` 才在本机库里建分支并切过去（`client/team-tasks.ts` 的 `prepare()`、`createTaskBranch()`）。没有打开任务时没有可写的位置；离线不能新建。
- 现状：只有协作页知道我在哪。位置写在任务状态条里（`client/task-view.ts`：「任务：名称」加三种状态之一），离开协作页后外壳上看不到；任务列表不带状态，已合并的任务仍排在列表里、仍可打开；刷新后回到团队选择页，要重新选团队、再点开任务（`controller.ts` 的 `adoptIdentity()` 只读出可访问的团队，不恢复上次的任务）。
- 规则依据：[D-14～D-24](../../decisions.md#d-14单一数据通道) 中的 D-16（所有成员常驻主干头上的一条工作分支，保存第一条修改时得名；直接推送空间里有合并权的成员停在主干位置，归 ADMIN-US-261）；[共享契约的下一版规则](../../collaboration-contract.md#下一版规则)中 C09 的「分支与所有者」「状态与转换」、C07 计量第 5 条（「未推送 n」「落后 n」的口径）与 C07 词汇末条（「仅在此设备」只作分支的状态词，有未推送修改的标识写「未推送 n 项，只存在于此设备」）。计划「体验原则」第 4 条要求位置用文字常驻标明，不只靠颜色。
- 与相邻故事的分工：实体页与页面上方的上下文区由 ADMIN-US-238 交付，本故事用芯片取代其中的任务面板、用上下文条取代任务状态条的状态行；云端登记推迟到第一次推送，由 ADMIN-US-229 交付；拉取之后工作分支怎样跟上由 ADMIN-US-230 交付；切换期间的跨标签页锁、遮罩与清撤销栈由 ADMIN-US-250 交付，跨标签页的行为由 250 的 AC 验收，本故事的 AC 只在单个标签页里断言；已登记分支上的「带到新分支」由 [ADMIN-US-273](ADMIN-US-273-carry-pushed-branch-changes-to-new-branch.md) 交付。

## 范围边界

### In Scope

- 工作分支：所有成员（含只读成员）进入空间后都停在本机主干头上的一条工作分支上；它没有修改时没有名字，界面显示「主干」
- 保存即有分支：有编辑权的成员第一次保存时，工作分支得到名字，成为一条「仅在此设备」的分支；不发云端请求
- 顶栏分支芯片：当前位置、分支状态、未推送项数与落后版本数，全部用文字
- 芯片下拉：列出主干与我的分支，切换，新建分支，给仅在此设备的分支改名，取回此设备还没有的我的分支
- 上下文条：在分支上时写明修改去哪、何时对别人可见、何时进入主干
- 新建分支时对当前未推送修改的去向：当前分支仅在此设备时二选一（带到新分支，或留在原分支）；当前分支已登记时只能留在原分支
- 仅在此设备的分支修改清零后的去留
- 刷新、重开浏览器、新开标签页后回到同一条分支，修改都在；本机记录缺失时，带修改的当前分支原地找回
- 「我的任务」面板、「新建任务」入口与任务状态条的状态行下线

### Out of Scope

- 已登记分支的改名、归档、恢复、删除与「分支」页（[ADMIN-US-253](ADMIN-US-253-branch-management.md)）。在它交付之前，已合并的分支只在下拉的「已合并」分组里只读列出；它交付后这个分组下线，已合并的分支只出现在分支页的「已归档」分区（C09）
- 查看同事的分支与移交（[ADMIN-US-254](ADMIN-US-254-team-branches-transfer.md)）
- 直接推送空间里有合并权的成员停在主干位置、修改记为尚未进入主干（[ADMIN-US-261](ADMIN-US-261-direct-push-to-main.md)）；在它交付之前，任何空间里保存第一条修改都得到一条分支
- 第一次推送时的云端登记与起点校验（ADMIN-US-229）；落后数的服务端读取、拉取后的三种落地与常驻提示（ADMIN-US-230）；「更新分支」（[ADMIN-US-256](ADMIN-US-256-update-branch-local-or-unreviewed.md)）
- 切换与新建期间的跨标签页锁、遮罩、另一个标签页的跟随与清撤销栈（ADMIN-US-250）
- 上下文区里阶段 1 保留的三个旧入口（创建或查看变更请求、另存为新分支、放弃修改）：由 ADMIN-US-238 挂入，分别由 [ADMIN-US-262](ADMIN-US-262-one-step-submit-request-merge.md)、[ADMIN-US-232](ADMIN-US-232-needs-attention-divergence-uncertain-session.md)、[ADMIN-US-231](ADMIN-US-231-sync-center.md) 接替；本故事不改它们的行为
- 「未推送 n 项，只存在于此设备」的常驻标识、导出与退出拦截（[ADMIN-US-234](ADMIN-US-234-device-only-content-protection.md)）；本故事的芯片与上下文条给它留位置
- 已合并分支上未推送修改的搬迁（[ADMIN-US-235](ADMIN-US-235-after-merge-local-landing.md)）
- 云端存量分支与变更请求在升级后的呈现（[ADMIN-US-251](ADMIN-US-251-upgrade-existing-tasks-ledger-pending.md)）；离线场景的验收（[ADMIN-US-252](ADMIN-US-252-offline-start.md)）
- 为另一条分支开独立编辑位（[ADMIN-US-260](ADMIN-US-260-worktree-parallel-editing-management.md)）
- 以同事的分支或自己的另一条分支为起点建分支：不提供，起点只能是主干（C09）
- 新建分支时把已登记分支上的未推送修改带到新分支（[ADMIN-US-273](ADMIN-US-273-carry-pushed-branch-changes-to-new-branch.md)）；本故事里这个选项停用并写明原因
- 删除仅在此设备的分支（ADMIN-US-253，阶段 5）；阶段 1～4 修改已清零、用户起名的分支留在下拉里，见技术笔记「修改清零」

### 前置的平台能力

- 已有并直接使用：history 插件的 `versionManager.switchBranch()`、`removeBranch()`（[US-308](../../../../requirements/stories/collaboration/US-308-branch-isolation-conflict.md) 的切换前置条件与删除范围）、`pushableCount$`（撤销与重做之后重算）；working-tree 的 `status()`、`diff()`、`listCommits()`（[US-306](../../../../requirements/stories/collaboration/US-306-working-tree-commits.md)）与 `checkBranchFromCommit()`、`createBranchFromCommit()`（[US-314](../../../../requirements/stories/collaboration/US-314-writable-worktrees.md) 阶段 A）；分支之间工作树互不可见（[US-308](../../../../requirements/stories/collaboration/US-308-branch-isolation-conflict.md)）。
- 缺口「工作树变更流与分支汇总」：`status()`、`diff()`、`listCommits()` 只读当前激活的分支，没有全部分支的未推送数汇总。平台交付前由内核维护本机记录，做法见技术笔记。
- 缺口「三端 hook 包装 versionManager」：平台三端 `useWorkingTree` 包装了工作树的方法（含 `createBranchFromCommit`）与 `versionManager.switchBranch`，没有包装 `removeBranch`，也没有分支列表。由内核统一封装，三端经 ADMIN-US-227 的同名绑定读取。
- 缺口「AdminLayout 在弹性占位之前的扩展位」（非阻塞）：三端 `headerStart` 排在弹性占位之后、平台部件区之前，芯片只能落在顶栏右半。本轮挂在 `headerStart`，平台交付后改挂新扩展位，部件本身不变。

## 验收标准

AC 按交付阶段排列：AC#1～AC#11 属阶段 A，AC#12～AC#19 属阶段 B，AC#20～AC#24 属阶段 C，AC#25 每个阶段都补进对应用例。

| #   | 前置条件                                                                                                                                                                                 | 操作                                                                                  | 预期结果                                                                                                                                                                                                                                                                | 状态 |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| 1   | 编辑者进入一个需要审核的空间，本机没有任何修改；视口宽分别为 1280 与 760 像素                                                                                                            | 查看顶栏与实体页；浏览、筛选并打开一条记录的详情后关闭                                | 芯片显示「主干」，不带未推送与落后的数字，读屏读出当前位置是主干；实体页是本机已拉取的主干数据，页面上方没有上下文条；浏览与查看不改变芯片，↑N 保持 0；两种宽度下芯片都在，顶栏不出现横向滚动                                                                           | ⚠️   |
| 2   | 编辑者在线进入需要审核的空间，位置是「主干」，我名下没有任何分支                                                                                                                         | 不点任何新建入口，直接在实体页新增一条记录并保存                                      | 保存成功，不要求先起名；芯片变为「分支：<我的邮箱 @ 之前的部分>的修改 · 仅在此设备 · 未推送 1」，状态用文字写出；实体页上方出现上下文条，写明修改保存在此设备、推送后本空间有查看权的成员可以看到、合并后才进入主干。整个过程没有向云端发出命令，另一账号看不到这条分支 | ⚠️   |
| 3   | 停在仅在此设备的分支「调价」上，有 2 项未推送修改，它落后本机主干 1 个版本；视口宽 760 像素                                                                                              | 查看芯片；打开芯片下拉                                                                | 芯片只显示「调价」，可访问名称是完整描述「分支：调价 · 仅在此设备 · 未推送 2 条记录 · 落后 1 个主干版本」；下拉第一行写出同样的完整描述；顶栏不出现横向滚动                                                                                                             | ⚠️   |
| 4   | 停在仅在此设备、系统起名的分支上，有 1 项未推送修改；我另有一条分支「盘点」                                                                                                              | 在芯片下拉里点「改名…」改为「调价」；再分别改成空白、只有空格、「盘点」               | 改名后芯片与下拉立即显示「调价」，未推送数不变，没有向云端发出命令。空白、只有空格与「盘点」都被拦下并写明原因（名称不能为空；与我已有的分支重名），名称仍是「调价」                                                                                                    | ⚠️   |
| 5   | 当前分支仅在此设备、名称是系统起的，有 1 项修改                                                                                                                                          | 用上下文区的「放弃修改」放弃这 1 项并确认                                             | 列表回到本机主干的数据，↑N 为 0；芯片回到「主干」，上下文条消失，下拉里不再有这条分支；没有向云端发出命令                                                                                                                                                               | ⚠️   |
| 6   | 当前分支仅在此设备、名称是我起的或改过的，有 1 项修改                                                                                                                                    | 用上下文区的「放弃修改」放弃这 1 项并确认                                             | 列表回到本机主干的数据，↑N 为 0；分支保留，芯片显示「分支：名称 · 仅在此设备」，不带未推送数；没有向云端发出命令                                                                                                                                                        | ⚠️   |
| 7   | 当前分支仅在此设备、名称是系统起的，唯一的 1 项修改是刚在实体页保存的                                                                                                                    | 用实体页的撤销撤回这次保存                                                            | 列表回到本机主干的数据，↑N 为 0；芯片回到「主干」，上下文条消失，下拉里不再有这条分支                                                                                                                                                                                   | ⚠️   |
| 8   | 位置是「主干」；用例在保存写入之后、得名之前关闭页面（注入）                                                                                                                             | 重新打开同一空间                                                                      | 芯片显示「分支：<我的邮箱 @ 之前的部分>的修改 · 仅在此设备 · 未推送 1」，那条修改在                                                                                                                                                                                     | ⬜   |
| 9   | 停在仅在此设备的分支「调价」上，有 2 项已保存的修改；用例删掉本机记录里「调价」那一条（注入）                                                                                            | 重新打开同一空间，打开芯片下拉                                                        | 仍停在这条分支上，2 项修改都在，↑N 为 2；芯片与下拉显示它，名称为「找回的修改」、状态为仅在此设备；没有新建空白分支，没有修改被放弃或推送                                                                                                                               | ⚠️   |
| 10  | 我停在分支「调价」上，有 2 项已保存的修改；另有一条分支甲                                                                                                                                | 刷新页面；关闭浏览器后重新打开同一地址；再在新标签页打开同一空间                      | 三次都回到「调价」，芯片上的状态与未推送数不变，2 项修改都在，甲仍在下拉里；不需要重新选择空间或分支                                                                                                                                                                    | ⚠️   |
| 11  | 只读成员与审核者的有效会话，都没有编辑权，名下没有分支                                                                                                                                   | 查看芯片并展开下拉；绕过界面，用该会话直接向命令入口发送登记分支的命令                | 芯片只显示「主干」，下拉里只有「主干」一项，没有「新建分支…」与「改名…」；实体页不能保存，位置始终是「主干」，↑N 为 0。直接调用被服务端以没有编辑权拒绝，云端没有新分支                                                                                                 | ⚠️   |
| 12  | 在线，停在分支甲；我有四条分支：甲仅在此设备、有 2 项未推送；乙已推送、另有 1 项未推送；丙已合并，此设备没有它的未推送修改；丁已推送，是我在另一台设备上从最新主干建的，此设备没有取回过 | 打开芯片下拉                                                                          | 下拉列出「主干」与甲、乙、丁，每条写明状态与未推送项数（2、1、0），丁标「未取回」，当前位置甲有文字标记；丙在「已合并」分组里，只读、不能切换                                                                                                                           | ⚠️   |
| 13  | 同 AC#12                                                                                                                                                                                 | 只用键盘依次切到乙、主干、甲                                                          | 每次切换后列表显示该位置的数据，芯片与上下文条随之变化，焦点回到芯片；切回甲后修改都在、项数不变                                                                                                                                                                        | ⚠️   |
| 14  | 同 AC#12；云端主干比本机主干多 1 个版本                                                                                                                                                  | 选丁；按提示拉取后再选丁                                                              | 第一次位置不变，写明要先拉取 1 个主干版本并给出拉取入口；拉取后再选丁，取回它的云端版本，版本的标识、作者与云端一致，芯片显示「分支：丁 · 已推送」，↑N 为 0                                                                                                             | ⬜   |
| 15  | 同 AC#12，本机主干已是最新；分两种情形（注入）：取回丁的途中断网；切到乙时平台拒绝切换                                                                                                   | 选丁或选乙；撤去注入、恢复联网后再选一次                                              | 两种情形都停在切换前的位置，列表是原位置的数据，写明可读原因，本机记录不变；再选一次成功                                                                                                                                                                                | ⬜   |
| 16  | 在线，我名下有 51 条已推送的分支                                                                                                                                                         | 打开芯片下拉，点底部的「加载更早的分支」                                              | 先列出最近登记的 50 条与「加载更早的分支」；点后第 51 条出现在列表里                                                                                                                                                                                                    | ⬜   |
| 17  | 停在已推送的分支乙上，有 1 项未推送修改；乙的变更请求随后被合并，本机已拉取                                                                                                              | 查看芯片、上下文条与推送入口；在下拉里切到「主干」，再切回乙                          | 芯片标「已合并」；推送停用并读出原因与出路（在下拉里选「主干」回到主干，修改用上下文区的「另存为新分支…」继续）；上下文条写明此分支已合并、不能再推送。乙仍列在「我的分支」里、可以切换，切回后 1 项修改仍在                                                            | ⬜   |
| 18  | 停在分支甲上；用例把一次推送的上传时间延长（注入）                                                                                                                                       | 推送进行中打开芯片下拉                                                                | 切换、「新建分支…」与「改名…」都停用、可聚焦并读出推送正在进行的原因；推送结束后恢复可用                                                                                                                                                                                | ⚠️   |
| 19  | 实体表单里有未保存的输入                                                                                                                                                                 | 在芯片下拉里切换分支；再点「新建分支…」                                               | 两次都被拦下，位置不变，焦点回到该表单，输入原样保留，并提示先保存或取消；保存或取消后才能继续                                                                                                                                                                          | ⬜   |
| 20  | 当前分支甲仅在此设备、名称是系统起的、有 3 项未推送修改                                                                                                                                  | 点芯片下拉里的「新建分支…」，命名「调价」，选「把这些修改带到新分支」并确认           | 对话框写明当前有 3 项未推送修改，要求二选一、没有默认选中项。确认后位置变为「调价」，3 项修改都在「调价」上；甲不再列出；「调价」标「仅在此设备」；没有向云端发出命令                                                                                                   | ⚠️   |
| 21  | 当前分支甲仅在此设备、名称是我起的，有 3 项未推送修改                                                                                                                                    | 同 AC#20                                                                              | 位置变为「调价」，3 项修改都在「调价」上；甲仍在下拉里，未推送 0；没有向云端发出命令                                                                                                                                                                                    | ⚠️   |
| 22  | 分两种情形：当前分支甲仅在此设备、有 3 项未推送修改；当前分支乙已推送、另有 2 项未推送修改                                                                                               | 点「新建分支…」命名「调价」，选「留在原分支」并确认；再切回原分支                     | 位置变为「调价」，未推送 0，列表是本机主干的数据，「调价」标「仅在此设备」；切回原分支后修改都在、项数不变；没有向云端发出命令                                                                                                                                          | ⚠️   |
| 23  | 当前分支乙已推送、另有 2 项未推送修改                                                                                                                                                    | 点「新建分支…」                                                                       | 「把这些修改带到新分支」停用、可聚焦并读出原因（已推送分支上的修改不能带到新分支，可以留在原分支）；只能选「留在原分支」                                                                                                                                                | ⚠️   |
| 24  | 当前分支甲仅在此设备、有 1 项未推送修改；我另有一条分支「盘点」                                                                                                                          | 点「新建分支…」后取消；再命名「盘点」并确认                                           | 取消后零变化；重名时写明原因、不创建，对话框保留                                                                                                                                                                                                                        | ⚠️   |
| 25  | 三端                                                                                                                                                                                     | 以 Angular、React、Vue 三个应用为目标运行同一份工作分支用例，界面语言中文与英文各一遍 | 结果一致；芯片、下拉与上下文条的位置、文案与 testid 相同，任一端缺入口即失败；三端界面都不再出现旧的「我的任务」面板、「新建任务」按钮与写着「任务：名称」的状态行                                                                                                      | ⚠️   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据（阶段 A 进行中）：

- 复验入口：`pnpm nx run rxdb-admin-template-fullstack-e2e:e2e`；单测 `pnpm nx test admin-collaboration`。
- 位置模型与本机分支记录：`src/client/task-ledger.spec.ts`（每条分支一个键、两个标签页交错改写不互盖、旧账本不读）；`src/client/team-tasks.spec.ts` 的「位置模型」一组（主干头上建未命名工作分支、保存即得名与重名加序号、新建本机分支、记录缺失时找回、未命名记录指向不存在的分支时删除、修改清零、未登记分支第一次推送带登记信息）；`src/client/controller.spec.ts`（进入空间停在位置上、保存即得名不发命令、新建分支只在本机、修改清零、没有编辑权只停在主干）。
- 芯片与上下文条：`src/client/branch-chip.spec.ts`、`src/client/branch-context.spec.ts`、`src/client/sync-workbench.spec.ts` 的「快照的 branch」、`src/client/sync-slot.spec.ts`（芯片在同步组之前）。
- 浏览器用例：`packages/collaboration/e2e/shell/working-branch.spec.ts`（AC#1、AC#2、AC#10、AC#11 的阶段 A 部分），待三端复验。
- 阶段 B、C（下拉、切换、改名、新建分支）：`src/client/branch-chip.spec.ts` 的「芯片下拉」一组（完整描述、主干与我的分支、已合并分组、加载更早、新建与改名、方向键与 Esc、推送进行中停用并写明原因、改名重名时对话框保留）；`src/client/team-tasks.spec.ts` 的改名、回到主干、带到新分支；`src/client/controller.spec.ts` 的「芯片下拉」「新建分支」。旧的「我的分支」面板与「任务：名称」状态行已下线，三端用例改经芯片下拉新建与切换分支（AC#25）。
- 拉取主干（ADMIN-US-230 的落地部分，阶段 1 出口依赖它）：`src/client/team-tasks.spec.ts` 的「拉取主干」、`src/client/sync-workbench.spec.ts` 的拉取结果。
- 未做：AC#3 的窄屏走查、AC#7 撤销的浏览器用例、AC#8、AC#9 的注入用例、AC#14～#17 的取回与已合并呈现的浏览器用例、阶段 B、C 的浏览器用例；中英文两遍。验证层级：全部 AC 都是三端浏览器用例，跑在 ADMIN-US-225 的全栈基座上；「没有向云端发出命令」由同一用例的网络断言给出；AC#8、AC#9、AC#15、AC#18 的注入用内核的测试注入点；AC#11 的直接调用另有服务端集成用例（`server/engine.spec.ts`）。

## 交付阶段

| 阶段                   | 内容                                                                                                                     | 对应 AC      |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------ | ------------ |
| A 位置与保存即得名     | 位置模型、本机记录分键、保存即得名、改名、修改清零、记录缺失时的找回、刷新恢复、上下文条、没有编辑权时的呈现、旧入口下线 | AC#1～AC#11  |
| B 芯片下拉、切换与取回 | 下拉、切换、取回、加载更早的分支、已合并分支的呈现、命令进行中与未保存输入时的拦截                                       | AC#12～AC#19 |
| C 新建分支             | 新建对话框；仅在此设备的分支带到新分支、留在原分支；已登记分支上「带到新分支」停用                                       | AC#20～AC#24 |

三个阶段都是阶段 1 的当前承诺，可以分开合入，每个阶段都把对应用例补进 AC#25 的三端用例；全部 AC 通过后故事标 Done。

## 技术笔记

未带前缀的路径相对协作包源码 `rxdb-admin-template/packages/collaboration/src/`；以 `packages/`、`apps/`、`rxdb-admin-template/` 开头的是仓库根路径。

**位置模型（D-16、C09）**

- 本机库里有三类平台分支：主干镜像（`client/team-tasks.ts` 的 `sharedBranchId`，即 `main`，只经导入前进）、工作分支（当前位置，可写）、其余我的分支。界面上的「主干」位置不是主干镜像，而是「没有名字、没有修改的工作分支」。
- 进入空间时确定位置（由 ADMIN-US-227 内核的 `enterSpace` 调用，放在 `TeamTasks` 里）：读本机库当前激活的分支，在本机分支记录里找到它就是当前位置。激活的是主干镜像时先走 ADMIN-US-250 的位置自检：上次拉取中断的回到中断前的分支，镜像上有本机修改的不在这里处置。
- 记录缺失时的找回（AC#9）：激活的是一条本机记录不认识的平台分支（记录被清掉或损坏、建分支中途被打断）时，读它的 `status()`。有工作树条目，就按平台分支 ID 补一条记录并留在这条分支上，不切走、不放弃、不推送：云端标识取自分支 ID（`taskBranchId()` 的形状是 `task/<云端标识>/<随机后缀>`）；在线读到的空间页投影里有这个标识的记为已登记，名称与状态取投影；没有的记为仅在此设备，名称「找回的修改」，来源为系统起名。离线时先按仅在此设备显示，联网读到投影后再按上一句改。没有工作树条目的不找回，原平台分支留在库里、不删除，按下一条新建工作分支。只有已存成、未上传的版本而没有工作树条目的平台分支，记录缺失后不再列出，版本仍在本机库里。
- 仍没有位置的（此设备首次进入，或上一条没有找回），在本机主干头建一条未命名的工作分支并切过去。只读成员同样处理。
- 建工作分支沿用今天打开任务的三步，只是不再先登记：`switchBranch(sharedBranchId)` → `tree.createBranchFromCommit(平台分支 ID, 本机主干头)` → `switchBranch(平台分支 ID)`。`createBranchFromCommit()` 只接受当前分支历史里的版本，所以必须先切到主干镜像。三步都在 ADMIN-US-250 的独占段内执行，本机记录先于三步写入（未命名、带平台分支 ID）：中途被打断时，下次进入发现记录指向的平台分支不存在，就删掉这条未命名记录；平台分支已建好、没有内容的，按下一条删除。平台分支 ID 沿用 `taskBranchId()` 的形状。
- 回到「主干」位置时复用未命名分支（ADMIN-US-226 的 V2 不通过，见[阶段 0 技术验证记录](../../plans/sync-workbench-validation-verification.md)：万级数据下每次重建超出预算）：没有修改也没有版本的未命名分支留着复用，它的起点不是当前本机主干头时，在拉取时以新的本机主干头重建（建新的、切过去、旧的用 `versionManager.removeBranch()` 删除；它拒绝删除激活的、被工作树持有的、有子分支的分支）。已登记或带修改的分支不删。ADMIN-US-230「跟上」时的重建用同一个函数。

**本机分支记录**

- 沿用 `client/task-ledger.ts` 的条目（`TaskEntry`），语义按下表调整；「是否已登记」与待确认上传里的登记信息由 ADMIN-US-229 增加，空间级的验证时间与锁定由 ADMIN-US-237 增加。升级前的旧记录不转换（ADMIN-US-251）；旧记录的逐条转换归价值待证的 [ADMIN-US-274](ADMIN-US-274-upgrade-convert-local-ledger-pending.md)。

| 字段                   | 今天                           | 本故事之后                                                                               |
| ---------------------- | ------------------------------ | ---------------------------------------------------------------------------------------- |
| `context.taskId`       | 服务端任务标识，建任务时先登记 | 分支的云端标识：本机在建工作分支时生成，第一次推送才登记（ADMIN-US-229）                 |
| `name`                 | 建任务时由用户填写             | 未命名时为空；得名后是分支名                                                             |
| 名称来源（新增）       | 无                             | 未命名、系统起名、用户起名三种；决定修改清零后的去留                                     |
| `base`                 | 服务端任务的起点               | 建分支时的本机主干头                                                                     |
| `branchId`             | 本机平台分支                   | 不变                                                                                     |
| 建分支时间（新增）     | 无                             | 本机建这条分支（含取回）的时间；仅在此设备的分支在下拉与分支页（ADMIN-US-253）里按它排序 |
| 未推送条数（新增）     | 无，只有打开着的任务现算       | 离开这条分支时记下，供下拉显示非当前分支的数字                                           |
| 落后数（新增）         | 无                             | 起点之后已经落到本机主干的版本数，拉取落地时累加（ADMIN-US-230 拉取第 4 步）             |
| 最近一次的状态（新增） | 无                             | 最近一次在线推出的状态词，离线时下拉照此显示                                             |

- 存储形状改为按条目分键：今天每个账号一个 `localStorage` 键（`admin-collaboration-tasks-v1:<用户>`），整份读出、改一条、整份写回，跨标签页后写者为准，两个页面交错写不同分支时会盖掉对方。改为每条分支一个键（键里带格式版本、用户、空间与分支的云端标识），读改写只碰这一条，列出时按键前缀枚举。空间级的字段（ADMIN-US-237 的验证与锁定、首次载入标记，ADMIN-US-230 的本机主干头）与需要处理条目（ADMIN-US-227）由各自的故事放在单独的键里，不与分支条目共用一个键。这样 [ADMIN-US-260](ADMIN-US-260-worktree-parallel-editing-management.md) 的工作树标签页在独占段之外写自己所挂分支的条目时，不会覆盖别的分支，阶段 5 不用再迁移存储形状。
- 切换、新建与取回在 ADMIN-US-250 的独占段内写本机记录。得名与改名不进独占段：它们只写这条分支自己的键，不改变位置；进段会让其他标签页起一次遮罩，并按独占段的固定步骤清掉撤销栈。其他标签页经 `storage` 事件读到新名称（ADMIN-US-250「计数与列表的跟随」）。得名重复写结果相同；两个标签页同时把不同分支改成同一个名称时不加锁拦截，结果是两条同名分支，可以再改名。

**保存即得名**

- 内核已订阅 `TeamDatabase.onWrite`（ADMIN-US-227）。每次本机写入后读 `status()`：当前位置未命名且 `entryCount` 大于 0 时写入名称，来源记为系统起名。不调用平台，不发云端请求。写入与得名之间页面被关掉时，下次进入空间发现「未命名但有条目」即补上（AC#8）。
- 默认名称：「<成员显示名>的修改」。成员显示名今天只有邮箱（`client/format.ts` 的 `personName()`），取 @ 之前的部分；与我已有的分支重名时在末尾加序号。去重只在我自己的分支里做：不同成员的默认名可以相同（如 `alice@a.com` 与 `alice@b.com`），推送之后在同事的分支列表里靠「所有者」一列区分（ADMIN-US-254），不跨成员去重。
- 改名只对仅在此设备的分支开放：只改本机记录，来源改为用户起名。规则与服务端登记时一致（`server/input.ts` 的 `label`：去掉首尾空白后非空，不超过 10000 个字符），另加「不与我已有的分支重名」（AC#4）。芯片上超出宽度时截断，完整名称放进可访问名称与悬停提示。
- 第一次推送已经发出、回执还没确认（本机记录里有待确认的上传，登记结果未知）时，「改名…」停用并写明「上次推送的结果尚未确认」。服务端按整条命令的指纹比对回执（`server/engine.ts` 的 `requestFingerprint()`），ADMIN-US-229 的登记信息含分支名称，重试必须原样带上原名称，改了名会被判成同一幂等键配不同内容。停用一直持续到这次上传被确认成功（分支已登记，此后改名归 ADMIN-US-253）或被用户放弃（ADMIN-US-232）。

**修改清零**

- 仅在此设备的分支，未推送条数回到 0 且没有已存成的版本时：系统起名的回到未命名（界面显示「主干」，条目保留、名称清空）；用户起名的保留。系统起名的那条起点已不是当前本机主干头时（拉取之后没能跟上），按「回到主干位置」以本机主干头新建、删除原平台分支，界面上的「主干」始终是本机主干头的数据。
- 判定以 `status().entryCount` 为准，在三个时机做：保存即得名的同一个写入后回调；放弃修改这条命令结束之后（今天 `controller.discardDraft()` 在放弃后主动重读状态，不依赖写入事件）；`versionManager.pushableCount$` 每次发出之后。实体页的撤销与重做不经实体的写入事件，平台在 `packages/rxdb-plugin-history/src/undo-redo-apply.ts` 里直接回放变更，完成后触发 `pushableCount$` 重算，内核靠它发现撤销把修改撤到了 0（AC#7）。
- 已登记的分支不受影响：未推送为 0 时仍是原来的状态。
- 阶段 1 的「放弃修改」是 ADMIN-US-238 挂在上下文区的旧入口；[ADMIN-US-231](ADMIN-US-231-sync-center.md) 交付后它迁到同步中心的待推送区，AC#5、AC#6 换用例定位，断言不变。清零判定挂在放弃命令结束之后，与入口在哪无关。
- 阶段 1～4 没有删除仅在此设备分支的入口（删除随 ADMIN-US-253 在阶段 5 交付）：用户起名、修改已清零的分支一直列在下拉的「我的分支」里，可以改名后继续用。这是已知的过渡形态，不设条数上限。

**芯片与下拉**

- 新增 `mountBranchChip(host, options)`，约定同 `client/account-menu.ts` 的 `mountAccount`（`translate`、`subscribeLanguage`，返回卸载函数）。三端各一个薄宿主组件，与 `shell/account-menu.*` 同构，挂在 `headerStart`，排在 ADMIN-US-237 的空间切换器之后（实际在顶栏右半，见「前置的平台能力」的扩展位缺口）。只在团队空间路由下出现。
- 芯片是一个按钮，文字为「主干」或「分支：名称 · 状态 · 未推送 n · 落后 m」，为 0 的数字不显示；可访问名称与悬停提示带单位（「未推送 n 条记录」「落后 m 个主干版本」）；`aria-haspopup`、`aria-expanded` 反映下拉开合；状态与数字都是文字，颜色只作辅助。视口不大于 768 像素（外壳的移动端判定，同 ADMIN-US-227 折叠级别 2）时只显示名称，其余信息放进可访问名称与下拉的第一行（AC#3）。
- 下拉内容自上而下：当前位置的完整描述；「主干」；我的分支（仅在此设备、已推送、审核中，各带未推送条数；此设备没有的标「未取回」）；「已合并」分组（只读）；「加载更早的分支」（空间页的分支投影一窗 50 条，沿用 `controller.loadEarlierTasks()`，AC#16）；「新建分支…」；当前分支仅在此设备时的「改名…」。「我的分支」里仅在此设备的排在前面，按建分支时间新的在上；已登记的按登记先后（服务端任务行的 `seq`）新的在上。键盘：菜单项用方向键移动；Esc 收起并把焦点还给芯片，点在下拉之外即收起（`client/mount.ts` 里现有下拉的做法）。
- 内核快照的 `branch` 键（ADMIN-US-227 留出字段）由本故事填充：云端标识、名称、状态、未推送条数、落后数；主干位置时名称为空。三端经 `useSyncWorkbench()` 读取。
- testid 登记进 ADMIN-US-227 的契约：

| 标识                   | 元素             | 说明                                                                                           |
| ---------------------- | ---------------- | ---------------------------------------------------------------------------------------------- |
| `branch-chip`          | 芯片按钮         | `data-branch-state` 为 `trunk`、`local`、`pushed`、`in-review`、`merged` 之一                  |
| `branch-chip-unpushed` | 芯片上的未推送数 | 为 0 时不渲染                                                                                  |
| `branch-chip-behind`   | 芯片上的落后数   | 为 0 或未知时不渲染                                                                            |
| `branch-menu`          | 下拉             | `role="menu"`                                                                                  |
| `branch-menu-item`     | 下拉里的一条位置 | `data-branch-id`、`data-branch-state`；当前位置带 `aria-current`；不可切换时保留焦点并关联原因 |
| `branch-new`           | 「新建分支…」    | 没有编辑权时不渲染                                                                             |
| `branch-rename`        | 「改名…」        | 只在当前分支仅在此设备时渲染                                                                   |
| `branch-context`       | 上下文条         | `role="status"`                                                                                |

**状态与计数的来源**

| 界面状态   | 判定                         | 数据来源                                                                |
| ---------- | ---------------------------- | ----------------------------------------------------------------------- |
| 主干       | 当前工作分支未命名           | 本机记录                                                                |
| 仅在此设备 | 已命名，云端未登记           | 本机记录的「是否已登记」（ADMIN-US-229）                                |
| 已推送     | 已登记，没有待审核的变更请求 | 空间页投影里的分支与变更请求（今天的 `snapshot.tasks`、`snapshot.prs`） |
| 审核中     | 有一条待审核的变更请求       | 同上，状态为 `review`                                                   |
| 已合并     | 它的变更请求已合并           | 同上，状态为 `merged`                                                   |

- 阶段 1 只出现这五种；已归档与已被接替随 ADMIN-US-253、ADMIN-US-256 加入同一张表。ADMIN-US-262 交付之前旧入口仍能建出未送审的变更请求（服务端状态 `draft`，变更请求的状态词按计划的推荐写，待产品负责人确认），它不是待审核，所属分支按 C09 显示「已推送」。
- 「未推送 n」与 ↑N 同口径（C07），当前分支由内核现算，其余分支取本机记录里记下的数。
- 「落后 n」（C07 计量第 5 条）：已登记的分支取 ADMIN-US-230 读取函数返回的值，即云端主干头领先分支起点的版本数。仅在此设备的分支服务端不认识，没有领先；落后数取本机记录里的值，即分支起点到本机主干头的版本数，由 ADMIN-US-230 在每次拉取落地时累加，不加 ↓N。
- 已合并且此设备没有未推送修改的分支进「已合并」分组、不可切换；还有未推送修改的仍可切换，推送停用（ADMIN-US-227 的原因码 `branch-closed`，AC#17）。阶段 1 的出路与 227 里 `branch-closed` 阶段 1 的文案相同：在芯片下拉里选「主干」回到主干；还有未推送修改时它们留在这条分支上，用上下文区的「另存为新分支…」继续。ADMIN-US-235 交付时与 `branch-closed` 一起改写为拉取后搬到一条新分支、没有未推送修改时拉取后回到主干。ADMIN-US-253 交付后「已合并」分组下线，已合并的分支不再出现在下拉里，AC#12 里丙的断言随之改为「下拉里没有丙，分支页『已归档』分区里有丙」，由 253 在交付的同一个 PR 里改写并在 AC#12 旁注明接替。

**上下文条**

- 挂在 ADMIN-US-238 留出的上下文区，一份原生 DOM。在主干位置且有编辑权时不出现；例外是直接推送空间里有合并权的成员停在主干位置、↑N 大于 0 时出现，写明有几项尚未进入主干，由 [ADMIN-US-261](ADMIN-US-261-direct-push-to-main.md) 交付。没有编辑权时的只读说明由 ADMIN-US-238 给出，不重复。
- 文案按状态分四种，都写明三件事（修改去哪、何时对别人可见、是否只存在于此设备）：仅在此设备——修改保存在此设备，推送后本空间有查看权的成员可以看到，合并后才进入主干；已推送——已推送的版本成员可见，另有未推送修改时写「未推送 n 项，只存在于此设备」（措辞由 ADMIN-US-234 规定，C07）；审核中——再次推送会更新变更请求；已合并——此分支已合并，不能再推送，下一步用 ADMIN-US-227 里 `branch-closed` 阶段 1 的同一组词条：在芯片下拉里选「主干」回到主干，还有未推送修改时用上下文区的「另存为新分支…」继续。ADMIN-US-235 交付时这一种与 `branch-closed` 的词条一起改写。
- ADMIN-US-230 的常驻提示与分叉说明挂在同一个上下文区里，排在上下文条之后。权限变化影响未推送修改时，出路在「需要处理」条目上（ADMIN-US-233），不占上下文区。
- 任务状态条的状态行（`client/task-view.ts` 的 `stateRow`、`data-task-state`）随之删除；状态条上尚未被接替的三个按钮留在上下文区。状态条里的「本机提交历史」不由本故事移除，它由 ADMIN-US-229 下线，替代锚点登记在 ADMIN-US-228 的迁移清单。

**切换分支**

1. 检查未保存输入，被拦下时调用 ADMIN-US-238 登记的定位函数（AC#19）。
2. 进入 ADMIN-US-250 的独占段（跨标签页锁加遮罩）。
3. 记下当前分支的未推送条数。
4. 卸载实体页，`switchBranch(目标平台分支)`，再按新位置重挂。今天 `client/mount.ts` 的 `syncEditor()` 就是先卸载编辑界面、切好分支再渲染；空间布局以「库实例加当前平台分支」为键重建页面出口，筛选与排序状态不带过去。
5. 清撤销栈（ADMIN-US-250），重算计数，通知其他标签页，退出独占段。

- 切换不要求当前分支干净：工作树属于分支，切回来原样还在（`TeamDatabase.switchBranch()` 的现有约定）。
- 本页有推送或拉取在进行时（内核的 `running`），切换、新建与改名停用并写明原因（AC#18）。
- 切换或取回失败（平台拒绝、下载中断）：回到切换前的位置，重挂实体页，提示可读原因；本机记录不改（AC#15）。目标分支的版本图损坏时平台抛稳定错误码，处置归 ADMIN-US-236。
- 取回此设备没有的分支：走今天跨设备续作的路径 `TeamTasks.prepare()` → `createTaskBranch()`（在起点建分支、导入云端版本，版本标识与作者与云端一致，承接 ADMIN-US-206 AC#2 的行为）。需要下载，离线时该项停用。
- 取回不导入主干。今天 `createTaskBranch()` 先把主干镜像整个拉到云端头再建分支，这一步绕过了 ADMIN-US-230 的落地与计数（C07 显式边界），删除。改为在同一个独占段里切到主干镜像后，用平台已有的 `workingTree.checkBranchFromCommit(起点)` 判断起点在不在本机主干历史里（`TeamWorkingTree` 补上这个成员；平台的这类读取只看当前分支，所以只能在点选之后判断，不能在渲染下拉时判断）：在，就在起点建分支并导入该分支的云端版本；不在（分支是另一台设备从更新的主干建的），切回原位置、零变化，写明要先拉取几个主干版本（数字取 ADMIN-US-230 读取函数的主干部分）并给出拉取入口（AC#14）。

**新建分支**

- 对话框：名称（预填默认名称）；当前位置有未推送修改时多一组单选，写明项数，没有默认选中项。当前分支已登记时「把这些修改带到新分支」停用并写明原因，只能选「留在原分支」（AC#23）；这个选项由 [ADMIN-US-273](ADMIN-US-273-carry-pushed-branch-changes-to-new-branch.md) 交付后开放。
- 当前位置是「主干」（未命名、无修改）：只给工作分支写上名称，来源为用户起名。
- 留在原分支：按「位置模型」的三步在本机主干头建新分支并切过去，新条目未登记、用户起名。
- 带到新分支，原分支仅在此设备：不搬数据，只把当前条目的名称改成新名称、来源改为用户起名。原分支是系统起名的，在云端没有任何内容，因此不再列出（C09 的转换表，AC#20）。原分支是用户起名的（含改过名），名称保留：另在本机主干头建一条空的平台分支、写一条原名称的条目，结果与 AC#6 里用户起名的那条相同（AC#21）。

**服务端**

- 不新增命令与迁移。保存、得名、改名、切换与新建都只在本机；`client/controller.ts` 的 `createTask()` 不再先发 `task` 命令。登记放宽与「登记加首批上传一次完成」由 ADMIN-US-229 交付。
- AC#11 的负例落在现有校验上：登记与上传都要求 `edit`（`server/tasks.ts` 的 `authorize(state, user, 'edit')`、`server/access.ts` 的 `editTask()`）。

**三端对称**

- 位置模型、本机记录与全部动作在协作包内核里，芯片、下拉、对话框与上下文条是一份原生 DOM；三端只有宿主组件与「按键重建页面出口」两处薄代码。浏览器用例一份，放在 ADMIN-US-225 的三端外壳用例目录，不依赖计时。切换、新建、改名、取回与放弃修改都不改轮次（ADMIN-US-227 的命令状态机只给推送与拉取计轮），用例等 `branch-chip` 的 `data-branch-state` 与下拉里带 `aria-current` 的 `branch-menu-item`；只有其中的拉取步骤（AC#14 取回丁之前）等 ADMIN-US-227 的轮次号。
- 文案进 `messages.ts` 的词条目录，用词受 ADMIN-US-228 的停用词门禁约束。

**用例迁移**

- `rxdb-admin-template/packages/collaboration/e2e/collaboration.spec.ts` 的 `createTask` 助手改为「直接保存，必要时改名」，`data-task-state` 的断言改到 `branch-chip`；登记进 ADMIN-US-228 的迁移清单。

**需在 ADMIN-US-226 验证**

- V1：空间布局按键重建页面出口时，三端的实体页都重新读到新位置的数据。
- V2：`switchBranch(main)`、`createBranchFromCommit()`、切回三步在万级数据下的耗时；超出预算时「回到主干位置每次重建」改为复用未命名分支并在拉取时重建。

## 实现文件

- `rxdb-admin-template/packages/collaboration/src/client/team-tasks.ts` —— 进入空间时确定位置、记录缺失时的找回并建工作分支；切换、新建、仅在此设备分支的带走与取回；`prepare()`、`createTaskBranch()` 改为「取回此设备没有的分支」
- `rxdb-admin-template/packages/collaboration/src/client/task-ledger.ts` —— 改为每条分支一个键；条目增加名称来源、建分支时间、未推送条数、落后数与最近一次的状态；允许未命名条目
- `rxdb-admin-template/packages/collaboration/src/client/controller.ts` —— `createTask()` 不再先登记；`openTask()` 改为切换分支；交出分支列表与状态推导
- `rxdb-admin-template/packages/collaboration/src/client/team-database.ts` —— `TeamDatabase` 增加删除平台分支的出口（`versionManager.removeBranch()`）与 `pushableCount$` 的订阅出口
- `rxdb-admin-template/packages/collaboration/src/client/sync-workbench.ts`（ADMIN-US-227 新增）—— 填充快照的 `branch` 键；写入后回调与 `pushableCount$` 发出后做得名与清零的判定
- `rxdb-admin-template/packages/collaboration/src/client/branch-chip.ts`（新增）—— `mountBranchChip`：芯片、下拉、新建与改名对话框
- `rxdb-admin-template/packages/collaboration/src/client/branch-context.ts`（新增）—— 上下文条
- `rxdb-admin-template/packages/collaboration/src/client/branch-state.ts`（新增）—— 状态推导、默认名称与下拉排序，纯函数
- `rxdb-admin-template/packages/collaboration/src/client/workspace-view.ts` —— 删除 `tasksPanel()` 里的新建任务与任务列表
- `rxdb-admin-template/packages/collaboration/src/client/task-view.ts` —— 删除状态行与 `data-task-state`
- `rxdb-admin-template/packages/collaboration/src/client/mount.ts` —— 不再渲染任务面板；上下文区改由上下文条使用
- `rxdb-admin-template/packages/collaboration/src/messages.ts` —— 芯片、下拉、对话框与上下文条的中英文词条
- `rxdb-admin-template/packages/collaboration/src/auth.ts` —— 轻量入口增加芯片宿主要用的登记点，不引入内核
- `rxdb-admin-template/apps/react/src/app/shell/`、`rxdb-admin-template/apps/angular/src/app/shell/`、`rxdb-admin-template/apps/vue/src/app/shell/` —— 各新增芯片宿主组件；ADMIN-US-237 在这里新增的空间布局改为以「库实例加当前平台分支」为键重建页面出口
- `rxdb-admin-template/apps/react/src/app/app.tsx`、`rxdb-admin-template/apps/angular/src/app/app.ts`、`rxdb-admin-template/apps/vue/src/app/app-layout.vue` —— 把芯片挂到 `headerStart`
- `rxdb-admin-template/packages/collaboration/src/client/team-tasks.spec.ts` —— 位置确定、找回、得名、清零（含撤销到 0）、切换、新建与带走
- `rxdb-admin-template/packages/collaboration/src/client/task-ledger.spec.ts` —— 新字段与未命名条目；两个页面交错写入不同分支的条目不丢
- `rxdb-admin-template/packages/collaboration/e2e/collaboration.spec.ts` —— `createTask` 助手与状态断言迁移，补芯片与切换用例

## References

- [同步、空间与分支体验重做：方案与实施计划](../../plans/sync-workbench-redesign-tasks.md)
- [协作共享契约](../../collaboration-contract.md)：C09、C07
- [决策 D-14～D-24](../../decisions.md#d-14单一数据通道)：D-16、D-24
- [ADMIN-EPIC-008](../../epics/ADMIN-EPIC-008.md)
- 前置：[ADMIN-US-238 团队空间的实体页](ADMIN-US-238-team-space-entity-pages.md)
- 前置：[ADMIN-US-227 同步工作台内核、三端同名绑定与顶栏同步组](ADMIN-US-227-sync-workbench-kernel-bindings-header.md)
- 同批：[ADMIN-US-250 本机一致性保护：多标签页、切换与导入期间不写错分支、撤销边界](ADMIN-US-250-local-consistency-multi-tab-undo-boundary.md)（独占段、遮罩、清撤销栈）。不写进 dependsOn：250 的跟随与位置自检要用本故事的芯片与进入步骤，已声明 250 → 249，反向再加一条边即成环；本故事的切换、新建与取回要用的独占段在 250 的步骤一交付，两条同在阶段 1 交付。
- 同批：[ADMIN-US-229 顶栏显式推送](ADMIN-US-229-explicit-push.md)（云端登记）、[ADMIN-US-230 顶栏显式拉取：主干落地并立即可见](ADMIN-US-230-explicit-pull-visible.md)（落后数、工作分支的重建）、[ADMIN-US-237 空间切换器、空间路由与上下文恢复](ADMIN-US-237-space-switcher-routes-restore.md)（进入空间、空间级解锁）
- 旧故事：[ADMIN-US-205 任务草稿与连续编辑](ADMIN-US-205-task-draft-continuous-editing.md)（AC#2、AC#4、AC#7 由本故事接替）、[ADMIN-US-221 团队任务草稿落在 RxDB 工作树](ADMIN-US-221-task-drafts-on-working-tree.md)（AC#6 由本故事接替）、[ADMIN-US-206 草稿云同步、跨设备续作与离线恢复](ADMIN-US-206-draft-sync-offline-recovery.md)（取回分支沿用其 AC#2 的行为）
- 后续：[ADMIN-US-273 新建分支时带走已推送分支上的未推送修改](ADMIN-US-273-carry-pushed-branch-changes-to-new-branch.md)、[ADMIN-US-251 升级后存量分支与变更请求照常可用](ADMIN-US-251-upgrade-existing-tasks-ledger-pending.md)、[ADMIN-US-252 离线开工](ADMIN-US-252-offline-start.md)、[ADMIN-US-253 分支管理](ADMIN-US-253-branch-management.md)（「已合并」分组下线、删除仅在此设备的分支）、[ADMIN-US-235 合并之后的本机落地](ADMIN-US-235-after-merge-local-landing.md)、[ADMIN-US-261 直接推送到主干](ADMIN-US-261-direct-push-to-main.md)（主干位置的上下文条）
- 相邻：[ADMIN-US-234 只在此设备的内容：退出拦截、导出与移除](ADMIN-US-234-device-only-content-protection.md)（「未推送 n 项，只存在于此设备」的标识）、[ADMIN-US-231 同步中心](ADMIN-US-231-sync-center.md)（放弃修改的新入口）、[ADMIN-US-232 需要处理：分叉、结果不确定与会话过期](ADMIN-US-232-needs-attention-divergence-uncertain-session.md)（待确认上传的处置）、[ADMIN-US-260 工作树：为另一条分支开独立编辑位并集中管理](ADMIN-US-260-worktree-parallel-editing-management.md)（本机记录按条目分键）
- 验证：[ADMIN-US-226 阶段 0 技术验证与平台缺口立项](ADMIN-US-226-tech-validation-platform-gap-stories.md)
- 平台能力：[US-306 工作树与提交操作](../../../../requirements/stories/collaboration/US-306-working-tree-commits.md)
- 平台能力：[US-308 分支隔离与跨 realm 冲突检测](../../../../requirements/stories/collaboration/US-308-branch-isolation-conflict.md)
- 平台能力：[US-314 可写检出位与从提交建分支：对齐 GitHub Desktop 3.6 的 worktree](../../../../requirements/stories/collaboration/US-314-writable-worktrees.md)（只用阶段 A 的 `checkBranchFromCommit()` 与 `createBranchFromCommit()`，不用可写检出位）
