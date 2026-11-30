---
id: ADMIN-US-250
title: 本机一致性保护：多标签页、切换与导入期间不写错分支、撤销边界
status: Backlog
priority: High
epic: ADMIN-EPIC-008
created: 2026-11-29
updated: 2026-11-29
tags: [admin, branch, multi-tab, undo, web-locks, collaboration]
dependsOn: [ADMIN-US-226, ADMIN-US-249]
capabilities: [rxdb:US-306, rxdb:US-308, rxdb:US-302]
---

# 用户故事：本机一致性保护：多标签页、切换与导入期间不写错分支、撤销边界

## 作为/我想要/以便

**作为** 同时开着多个标签页的空间成员
**我想要** 别的标签页切了分支或做了推送、拉取时被明确告知，正在输入的内容不丢，撤销也不会把拉取到的版本撤成我的修改
**以便** 不会以为数据丢了，也不会把修改保存到没看着的那条分支上

## 背景

- 交付阶段：阶段 1，顺序与出口见[计划](../../plans/sync-workbench-redesign-tasks.md#分阶段交付)；归属 [ADMIN-EPIC-008](../../epics/ADMIN-EPIC-008.md)。不承接旧验收。与 [ADMIN-US-249](ADMIN-US-249-working-branch-and-branch-chip.md)、[ADMIN-US-238](ADMIN-US-238-team-space-entity-pages.md)、[ADMIN-US-229](ADMIN-US-229-explicit-push.md)、[ADMIN-US-230](ADMIN-US-230-explicit-pull-visible.md) 同批交付：它们的推送、拉取与切换都在本故事的锁与遮罩里执行。
- 现状：同一账号的两个标签页打开同一个空间时共用一个本机库，也共用「当前在哪条分支」这一个库级状态。一个标签页切了分支，另一个标签页读到的数据随之改变，但平台不通知它：多标签页网关只转发记录的新建、修改、删除（`packages/rxdb/src/gateway/RxDBTabsGateway.ts`），切换分支的事件不跨标签页。协作包自己没有用 Web Locks，也没有跨标签页广播；本机记录存在 `localStorage`，后写者为准（`client/task-ledger.ts`，路径前缀 `rxdb-admin-template/packages/collaboration/src/`，本节同）。
- 现状：今天的兜底只挡得住协作包自己的命令。`client/team-tasks.ts` 的 `branchStatus()` 发现当前分支不是任务的分支时报「其他页面已修改草稿，请保留输入后重新打开」；实体列表的保存不经过它。平台在保存的事务里现读当前分支（`packages/rxdb-plugin-working-tree/src/working-tree/capture-hook.ts` 的 `#capture()`），另一个标签页切走之后，这一页的保存落在那条分支上，界面没有任何提示。
- 现状：新模型里实体页常驻（ADMIN-US-238），拉取又必须把库临时切到主干镜像才能导入（`importCommits()` 只写当前分支、要求工作树干净）。三端 `EntityList` 的写入口只按实例是否只读与授权快照派生，没有运行时开关；核心的写入拦截点只留给 working-tree 的捕获（`packages/rxdb/src/capture/capture-interceptor.ts`），没有给应用用的写入前钩子。切换窗口内的一次保存会落在主干镜像上。
- 现状：撤销没有边界。三端 `EntityList` 的撤销与重做直接读 `rxdb.versionManager.history()`，快捷键触发，没有外部开关（`packages/rxdb-model-react/src/entity-list/entity-list.tsx`，Angular、Vue 同构）；导入在撤销栈上是一步，撤销它会把拉取到的版本变成本机的未推送修改。清栈入口 `versionManager.resetSessionState()` 已有，清的是内存里的撤销会话。
- 规则依据：[共享契约的下一版规则](../../collaboration-contract.md#下一版规则)中 C07「显式边界」末段的本机落地并发保护，以及禁止项里的第一种例外：用户在共用主工作树的另一个标签页显式切换或新建分支时本页跟随，本页有未保存输入时不跟随、输入保留，给出「切回原分支」与「放弃输入并跟随」；C11 规定额外工作树的标签页不受这把锁影响。[D-14～D-24](../../decisions.md#d-14单一数据通道) 中的 D-16（锁、遮罩、清撤销栈、检测与修复四道措施，并向平台提分支级写保护）。挡不住时的发现与修复归 [ADMIN-US-236](ADMIN-US-236-local-copy-self-check-repair.md)。

## 范围边界

### In Scope

- 空间级的跨标签页锁与通道：独占段与推送段两种占用，供同批与后续故事复用；独占段的使用方逐一登记在技术笔记的占用表里（拉取落地、首次载入、切换与新建分支、更新分支、合并后的落地、修复等）
- 遮罩：独占段期间，共用主工作树的其他标签页的保存与命令被挡住，并写明哪个动作在进行；结束后不刷新即恢复；持锁的标签页被关掉或崩溃后自动解除。额外工作树的标签页（ADMIN-US-260）不起遮罩，它们的推送不占空间锁
- 通道消息 `release`：请其他标签页关闭空间库，额外工作树的标签页同样响应；ADMIN-US-236 的重新载入与 ADMIN-US-234 的移除副本复用它，验收随这两条故事
- 分支跟随：另一个标签页换了位置后，本页常驻提示并显示新位置的数据
- 未保存输入的保护：本页有未保存输入时不跟随，输入保留、保存被拦下，可切回原分支或放弃输入
- 推送期间其他标签页仍可保存；同一空间同一时刻只有一个标签页在推送
- 计数跟随：另一个标签页保存、推送、拉取之后，本页的 ↑N、↓N、芯片与列表不刷新即更新
- 进入空间时的位置自检：库停在主干镜像上时先回到工作分支才开放编辑
- 撤销边界：每次导入、推送成功、切换分支之后清撤销栈；撤销只作用于其后的本机操作
- 变更请求页等面板里未发送的输入不因跟随而丢

### Out of Scope

- 每个标签页各在一条分支上（[ADMIN-US-260](ADMIN-US-260-worktree-parallel-editing-management.md)）；工作树标签页对本故事的 `begin` 不起遮罩、自己不发 `begin`，由 260 实现与验收
- 跨设备跟随：不在本轮，未推送的修改只在一台设备上
- 主干镜像被写入之后的修复、导入被拒与版本图损坏的处置（ADMIN-US-236）；本故事只负责预防、检测到后不开放编辑并保留那些修改
- 推送、拉取、切换与新建各自的业务步骤（ADMIN-US-229、ADMIN-US-230、ADMIN-US-249）
- 合并后落地，以及在已合并的分支上继续编辑前的一次确认（[ADMIN-US-235](ADMIN-US-235-after-merge-local-landing.md)）；它在本故事的遮罩原因表里新增 `merged`。平台没有写入前钩子，本故事不提供保存前拦截
- 退出账号与移除本机副本时对其他标签页的拦截（[ADMIN-US-234](ADMIN-US-234-device-only-content-protection.md)）；它使用本故事的通道
- 平台的分支级写保护、`EntityList` 的外部只读入参与撤销开关、切换分支的跨连接通知：平台缺口，由 [ADMIN-US-226](ADMIN-US-226-tech-validation-platform-gap-stories.md) 在根需求立项
- 行级「未推送」标记：不在本轮

### 前置的平台能力

- 已有并直接使用：`versionManager.switchBranch()` 的前置条件 `expectedActivationRevision`、`resetSessionState()`（history 插件，[US-302](../../../../requirements/stories/collaboration/US-302-undo-redo.md)）；`workingTree.status()` 的 `branchId` 与 `activationRevision`（[US-306](../../../../requirements/stories/collaboration/US-306-working-tree-commits.md)）；分支之间工作树互不可见（[US-308](../../../../requirements/stories/collaboration/US-308-branch-isolation-conflict.md)）；多标签页网关对记录事件的转发。浏览器的 Web Locks 与 BroadcastChannel。
- 缺口「导入提交到非激活分支或分支级写保护」：交付前用锁加遮罩挡住切换窗口内的写入。
- 缺口「EntityList 外部只读入参、撤销开关与行装饰位」：交付前用遮罩代替只读入参、用清撤销栈代替撤销开关。清栈能否代替开关取决于 ADMIN-US-226 的 V7：通过时撤销按钮在清栈后自然不可用；不通过时 AC#7 标有保留，见技术笔记「撤销边界」。
- 缺口「多标签页共用主检出位的浏览器级证据」与「撤销会话清理在刷新后是否仍生效」：分别由 ADMIN-US-226 的 V3、V7 给出结论，处置见技术笔记。

## 验收标准

| #   | 前置条件                                                                                         | 操作                                                                                                         | 预期结果                                                                                                                                                                                                                                                                                                                   | 状态 |
| --- | ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| 1   | 同一账号的标签页甲、乙打开同一空间，都停在分支「调价」；乙没有未保存输入                         | 甲切到分支「补货」；随后乙保存一条记录                                                                       | 乙不刷新：芯片、上下文条与列表变为「补货」的内容，↑N 是「补货」的未推送数；乙的页面上方出现常驻提示「另一个标签页已切换到分支：补货」，点「知道了」后消失。乙保存的记录计入「补货」，甲不刷新即看到「补货」的未推送加一；「调价」的修改与项数不变                                                                          | ⬜   |
| 2   | 同上，但乙的实体表单里有未保存的输入                                                             | 甲切到「补货」；乙先尝试保存，再分别选「切回分支：调价」与「放弃输入并跟随」各一次                           | 乙的表单与输入原样保留，页面被遮罩盖住，鼠标与键盘都到不了保存按钮；遮罩写明这张表单是在「调价」上打开的、另一个标签页已切到「补货」。切回：位置回到「调价」，遮罩消失，保存成功并计入「调价」，「补货」不变，甲按 AC#1 得到提示并跟随。放弃并跟随：二次确认后表单关闭，乙显示「补货」的数据，没有任何内容被保存           | ⬜   |
| 3   | 甲、乙停在同一条分支；用例把甲的本机落地时间延长                                                 | 甲点拉取（另一次是切换分支）；其间乙尝试保存一条记录、点推送、点拉取、切换分支；再做一次，并在落地途中关闭甲 | 甲与乙都显示遮罩，写明正在拉取或正在切换分支；乙的保存与三条命令都不生效、不排队，没有记录被写入。甲完成后两页的遮罩自动消失，乙的 ↑N、↓N、芯片与列表不刷新即与甲一致。甲在途中被关闭时，乙的遮罩自动解除，乙回到拉取前的那条分支而不是主干镜像，已保存的修改都在，↓N 显示尚未拉取的数量                                   | ⬜   |
| 4   | 甲、乙停在同一条分支，有 2 项未推送修改；用例把甲的上传时间延长                                  | 甲点推送并确认；其间乙保存 1 条记录，再点推送、点拉取、切换分支                                              | 推送期间不出现遮罩：乙的保存成功并计入 ↑N；乙的推送、拉取与切换都写明「另一个标签页正在推送」，不发起、不排队。甲完成后两页的 ↑N 都是 1，芯片上的分支状态一致；云端这条分支只多出一个版本                                                                                                                                  | ⬜   |
| 5   | 分两种情形（注入）：上一次拉取中断，本机库停在主干镜像上；主干镜像上另有 1 条本机修改            | 进入空间                                                                                                     | 前一种：先回到中断前的那条分支（没有记录时回到「主干」位置），之后才能编辑，已保存的修改都在，↓N 显示尚未拉取的数量。后一种：实体页与顶栏保持遮罩，遮罩写明本机副本需要修复、修改没有丢，拉取与推送都点不到；那 1 条修改没有被丢弃，也没有被推送；遮罩上有「离开此空间」，点后回到空间列表，账号保持登录，其他空间照常可用 | ⬜   |
| 6   | 编辑者与只读成员各一次；两个标签页打开同一空间；每轮之前另一账号向主干合并 1 个版本              | 甲连续完成 20 轮拉取与切换分支，乙同时持续保存记录；每轮结束后检查                                           | 乙的每次保存要么落在保存当时乙的芯片标明的分支上，要么被遮罩挡住且没有写入，没有一条落到别的分支；每轮结束时本机主干镜像上的本机修改数为 0，没有出现本机副本需要修复的提示；只读成员全程 ↑N 为 0；之后再拉取一次仍成功                                                                                                     | ⬜   |
| 7   | 在一条分支上先保存 2 条修改，然后分别完成一次推送、一次拉取（主干有 1 个新版本）、一次切走再切回 | 每次完成后查看实体页的撤销按钮并按撤销快捷键；刷新页面后再试；再保存 1 条新修改后撤销                        | 每次完成后撤销按钮不可用，快捷键不改变任何数据；推送与拉取的结果提示、切换后的提示都写明此前的操作不能再撤销。拉取到的版本不会出现在待推送里，↑N 不因撤销增加。刷新后仍不可撤销。新保存的那 1 条可以撤销，撤销后 ↑N 减一                                                                                                   | ⬜   |
| 8   | 乙停在一条变更请求的讨论页，评论框里有未发送的文字                                               | 甲切换分支；甲再完成一次拉取；然后乙发送评论                                                                 | 乙的页面不跳转，评论框的文字保留，遮罩消失后焦点仍在评论框；乙的芯片跟随到新位置；评论发送成功                                                                                                                                                                                                                             | ⬜   |
| 9   | 三端                                                                                             | 以 Angular、React、Vue 三个应用为目标运行同一份双标签页用例                                                  | 结果一致；没有修改落到错误的分支；遮罩、常驻提示与两种选择的位置、文案与 testid 相同                                                                                                                                                                                                                                       | ⬜   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据：尚未实现。交付时按 AC 编号补测试文件与复验命令，三端各有同层证据。

## 技术笔记

未带前缀的路径相对协作包源码 `rxdb-admin-template/packages/collaboration/src/`；以 `packages/`、`apps/`、`rxdb-admin-template/` 开头的是仓库根路径。

**锁与通道**

- 每个空间库一把锁、一个通道，名字都由库名派生（`client/team-database.ts` 的 `teamDatabaseName()`，按 身份 × 空间 × 应用 唯一）。锁用 Web Locks，通道用 BroadcastChannel。平台里已有 Web Locks 的写法可参照：`packages/rxdb/src/backup/backup-lock.ts`、`packages/rxdb-plugin-working-tree/src/checkout/worktree-locks.ts`。运行时没有 `navigator.locks` 时空间不可进入，不做替代实现：复用 ADMIN-US-237 的不可进入说明页 `space-unavailable`，新增原因 `locks-unavailable`。契约 C11「浏览器不支持所需能力」在主工作树一侧就是这一条，工作树分区不再另写一套。
- 两种占用：

| 占用   | 锁的拿法                               | 其他标签页的保存 | 其他标签页的推送、拉取、切换 | 遮罩 |
| ------ | -------------------------------------- | ---------------- | ---------------------------- | ---- |
| 独占段 | 独占                                   | 挡住             | 挡住                         | 有   |
| 推送段 | 共享，另加一把只管「谁在推送」的独占锁 | 不挡             | 挡住                         | 没有 |

- 「其他标签页」只指共用主工作树的标签页。额外工作树的标签页（ADMIN-US-260）对 `begin` 不起遮罩、自己不发 `begin`，推送不拿空间锁（所挂分支只在它这一个标签页打开），但照常响应 `release`。
- 推送段的使用方是 ADMIN-US-229 的推送命令；ADMIN-US-261 的直接推送与超限分批的逐批上传走同一条推送命令，ADMIN-US-256 超限时其余批次的续传也用推送段。其他标签页这时点推送、拉取或切换，按 ADMIN-US-227 停用原因表的 `running` 拒绝，文案写明另一个标签页正在推送（AC#4）。独占段的使用方：

| 动作                                                   | 归属                                              | 说明                                                                                                                                                                                                                |
| ------------------------------------------------------ | ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 拉取落地                                               | ADMIN-US-230                                      | 切到主干镜像导入，再按落地方式回到工作分支                                                                                                                                                                          |
| 首次载入                                               | ADMIN-US-237（阶段 1）；ADMIN-US-239 加进度与续传 | 同一段，不另开锁；等待方的规则见「跟随方」末条                                                                                                                                                                      |
| 切换、新建与取回分支                                   | ADMIN-US-249                                      | 新建工作树时先建分支（ADMIN-US-260）也走这一段                                                                                                                                                                      |
| 超限推送之前的本机拆分                                 | ADMIN-US-229                                      | 拆完退出独占段，再按推送段逐批上传                                                                                                                                                                                  |
| 升级后进入空间时的补数与定位                           | ADMIN-US-251                                      | 逐条分支切过去读状态                                                                                                                                                                                                |
| 另存为新分支；放弃本机修改并跟上                       | ADMIN-US-232                                      |                                                                                                                                                                                                                     |
| 合并后的落地；直接推送成功后的本机快进                 | ADMIN-US-235；ADMIN-US-261                        | C07 显式边界的例外                                                                                                                                                                                                  |
| 本机副本修复                                           | ADMIN-US-236                                      | 重新载入另配 `release`                                                                                                                                                                                              |
| 退出与移除确认里的多分支导出                           | ADMIN-US-234                                      | 逐条分支切过去读，读完切回                                                                                                                                                                                          |
| 更新分支                                               | ADMIN-US-256                                      | 两次独占段：第一次计算三方内容；第二次从确认开始，核对、重放、存成版本、发接替登记并切到新分支。面板打开期间不持锁；超限时其余批次走推送段                                                                          |
| 恢复到某个版本                                         | ADMIN-US-258                                      |                                                                                                                                                                                                                     |
| 导出备份；从备份恢复                                   | ADMIN-US-268                                      | 恢复时空间库可能还不存在，锁名由库名派生，照样能取；其他标签页这时进入该空间，排队等锁，只显示恢复进行中                                                                                                            |
| 从本机数据导入；搬入本机数据                           | ADMIN-US-239；ADMIN-US-267                        | 导入全程一段：逐批写入与超限时逐批存成版本都在段内，所以别的标签页不能在批次之间切走位置，它们新保存的修改也不会被存进导入的版本。另一个标签页同时确认时拿不到锁，按 `running` 拒绝并写明另一个标签页正在导入或搬入 |
| 删除仅在此设备的分支；清掉已合并、已删除分支的本机副本 | ADMIN-US-253                                      | 都删平台分支（`versionManager.removeBranch()`），不能与切换交错。改名、归档与恢复只写本机记录，不进独占段（见「计数与列表的跟随」末条）                                                                             |

- 用户发起的命令拿锁一律不排队（`ifAvailable`）：拿不到就按 ADMIN-US-227 的停用原因 `running` 拒绝，文案写明是另一个标签页在做什么。只有跟随方的等待是排队的（见下）。
- `TeamTasks.exclusive()` 的串行队列只管一个页面之内，保留；跨标签页锁套在它外面。
- 通道消息：`begin`（哪一类操作、发起页）、`end`（新位置）、`changed`（本页有本机写入，供其他页重算计数）、`release`（请其他页关闭空间库）。`release` 带后续：`reopen` 用于 ADMIN-US-236 的重新载入（在它的独占段里发出），其他页关库后保持 `busy` 遮罩，排队拿到锁（独占段结束）后不刷新重开；`leave` 用于 ADMIN-US-234 的移除副本，其他页关库、离开该空间回到空间列表并写明原因（C07 显式边界禁止项的第二种例外）。通道只传位置与信号，不传业务内容。消息类型可扩展：ADMIN-US-260 加 `worktrees`，ADMIN-US-246 广播应用的内置编号。

**独占段的固定步骤**

1. 调用方先检查本页的未保存输入（ADMIN-US-238 的定位函数）。
2. 以独占方式拿锁；本页起遮罩；发 `begin`，等在场的标签页回执。等待有上限，建议 300 毫秒，V3 定值；超时的按不在场处理。
3. 读 `status()`，记下 `branchId` 与 `activationRevision`，并把「结束后要回到的平台分支」写进本机记录。
4. 执行操作。其中每次 `switchBranch()` 都带 `expectedActivationRevision`：对不上说明有连接绕过了锁，平台抛 `StaleActiveBranchError`，立即停止并走第 5 步。
5. 无论成败：位置自检（见下）→ `versionManager.resetSessionState()` → 发 `end` → 撤遮罩 → 放锁。

**跟随方**

- 收到 `begin`：起遮罩并回执，然后以共享方式排队同一把锁。拿到锁说明独占段已结束或发起页已消失，此时放锁并读 `status()`。遮罩的生命周期绑在锁上，不绑在 `end` 消息上，所以发起页被关掉或崩溃时遮罩不会卡住。
- 位置没变：重算计数，撤遮罩。
- 位置变了、本页没有未保存输入：关闭并重开空间库（`TeamTasks.detach()` 再打开），重挂页面，清撤销栈，显示常驻提示，撤遮罩。重开是因为平台不通知别的连接「当前分支已变」，本连接内存里的实体缓存与撤销会话仍是旧位置的。
- 位置变了、本页有未保存输入：不重开，本页记住的位置也不改（页面出口的键用的是它，所以表单不被重挂），遮罩换成 `moved` 原因，给出两个动作。「切回」是本页发起的一次独占段，把库切回原分支；「放弃输入并跟随」二次确认后按上一条处理。
- 发起页消失时库可能停在主干镜像上：第一个拿到独占锁的页面执行位置自检。
- 新开的标签页错过了 `begin`：进入空间时用 `navigator.locks.query()` 看这把锁是否被独占持有，是则先起遮罩再排队。
- 页面回到前台、每次本页发命令之前，也读一次 `status()` 与记住的位置比对，补上漏收的消息。
- 首次载入的等待方不在空间页面里，没有遮罩可起，也不起 `busy`：它停在载入页（阶段 1 是 ADMIN-US-237 的「载入中」，阶段 2 起是 ADMIN-US-239 的进度页 `space-loading`），排队等同一把锁，订阅空间级记录显示同一进度，不另起下载。拿到锁时读「已载入完成」标记：有则进入页面；没有（发起页被关掉或崩溃）则显示载入已暂停并给「重试」，点了才从断点续传。拿到锁本身不触发续传，C07 不允许由重连导入版本（ADMIN-US-239）。

**遮罩**

- 一份原生 DOM：用 `showModal()` 打开的原生 `dialog`。浏览器把它之外的全部内容置为不可交互，包括实体页的表单对话框，表单的 DOM 与输入不动。Esc 不关闭它。标识 `space-gate`，带 `data-reason`。它是平台缺口「EntityList 外部只读入参」交付前的替身，ADMIN-US-238 在「写入的前提」里用的是同一个。
- 顶栏也在遮罩之外，空间切换器与账号菜单同样不可点。所以不会自动消失的原因（`moved`、`mirror-dirty`、`misplaced`）都在遮罩里给出至少一个出路，不让页面停在没有任何可点之处。
- 原因表可扩展，本故事交付以下四种：

| 原因码         | 何时                                     | 文案要点                                                                                               | 动作                                                                    |
| -------------- | ---------------------------------------- | ------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------- |
| `busy`         | 本页或另一个标签页在独占段里             | 哪个动作在进行，取占用表的动作名（拉取、切换分支、拆分修改、更新分支、从本机数据导入、搬入本机数据等） | 无，结束后自动消失                                                      |
| `moved`        | 另一个标签页换了位置，本页有未保存输入   | 表单是在哪条分支上打开的，现在在哪条分支                                                               | 切回原分支；放弃输入并跟随                                              |
| `mirror-dirty` | 进入自检发现主干镜像上有本机修改         | 本机副本需要修复，修改没有丢                                                                           | 离开此空间（回到空间列表，副本与修改原样保留）；ADMIN-US-236 再接入修复 |
| `misplaced`    | 事后核对发现本页刚才的保存落在了别的分支 | 哪一条记录保存到了哪条分支                                                                             | 知道了（保存不回退）                                                    |

- 之后的故事在同一张表里登记：ADMIN-US-235 的 `merged`（检测到合并、或停在或切到已合并的分支时，每台设备每条分支起一次；动作为「拉取」，本页有未保存输入时停用，以及「继续编辑」。额外工作树的标签页里（ADMIN-US-260），所挂的分支被合并时同样起这个遮罩，只盖本标签页；拉取在那里按 `worktree` 停用，所以「拉取」换成「在主工作树打开此页面」与「移除此工作树…」，「继续编辑」保留）；ADMIN-US-236 的 `repairing`（重修复中断后重新进入空间、修复包还在时由本页起，写明修复未完成、导出的修改仍在本机；动作为「继续修复」与「离开此空间」）。修复进行期间其他标签页显示的是 `busy`，动作名取占用表的「本机副本修复」，不是 `repairing`。
- 三端的表单对话框在遮罩下输入不丢、键盘到不了保存按钮，在本故事自己的双标签页用例里对三端各断言一次（AC#2、AC#9）。ADMIN-US-226 的 V3 跑在没有产品界面的测试专用页上，只给出写错分支的结论与广播回执的往返耗时，后者用来定「独占段的固定步骤」第 2 步的等待上限。

**保存的事后核对**

- 遮罩挡不住已经在途的保存。内核在每次本页写入之后读 `status().branchId`：与本页记住的位置不同，说明这次保存落在了别的分支，立即起 `misplaced` 遮罩；落在主干镜像上则交给 ADMIN-US-236 的检测。AC#6 的「没有一条落到别的分支」以它为底线：出现一次即用例失败。
- 这是检测，不是预防；预防要等平台的分支级写保护。

**进入空间的位置自检**

- 由 ADMIN-US-249 的进入步骤调用，也在独占段的第 5 步调用。读 `status()`：
  - 停在本机记录认识的工作分支上：通过。
  - 停在主干镜像上、镜像没有本机修改：在独占段里切回本机记录里「结束后要回到」的那条分支；没有记录时按 ADMIN-US-249 新建未命名的工作分支。
  - 停在主干镜像上、镜像有本机修改（`entryCount` 大于 0）：起 `mirror-dirty` 遮罩，不切走、不放弃、不推送。阶段 1 唯一的出路是离开此空间，修复入口随 ADMIN-US-236 在阶段 2 交付。

**计数与列表的跟随**

- 列表：另一个标签页保存的记录由平台的多标签页网关送到本页（团队库没有关闭 `multiInstance`），活查询随之刷新。
- 计数：不依赖网关的转发细节。内核在本页每次写入、每轮命令结束后发 `changed`，其他页收到后重读 `status()` 并重算 ↑N；↓N 各页自己按 ADMIN-US-230 的时机重算。
- 本机记录（`client/task-ledger.ts`）里改变位置与分支改指的写入都在独占段里。名称与归档标记不进独占段：ADMIN-US-249 的得名与改名、ADMIN-US-253 对仅在此设备的分支的改名、归档与恢复，只写那条分支自己的键，不改变位置；进段会让其他标签页起一次遮罩，并按第 5 步清掉撤销栈。ADMIN-US-249 把本机记录改为每条分支一个键，不同分支的写互不覆盖。`TaskLedger` 每次读都直接读 `localStorage`，其他页监听 `storage` 事件重算内核快照，不再各写各的。

**撤销边界**

- 调用点：导入之后（ADMIN-US-230 的拉取第 6 步）、推送成功之后（ADMIN-US-229 的推送第 6 步）、每次切换分支之后（独占段第 5 步）、每次打开空间库之后（含跟随时的重开）。
- `resetSessionState()` 调的是 `HistoryManager.clearAllUndoHistory()`（`packages/rxdb-plugin-history/src/HistoryManager.ts`），清的是内存里各分支的撤销会话。撤销边界默认取 `rxdb.firstConnectedAt`，多标签页时这个时间由网关在标签页之间共享。所以刷新之后、或另一个标签页一直开着时，被清掉的会话会不会又露出来，没有证据，由 ADMIN-US-226 的 V7 验证；「每次打开空间库之后也清一次」是针对它的做法，同样要 V7 验证。
- 原因的呈现：`EntityList` 的撤销按钮只在「被子分支继承」时有停用说明（`packages/rxdb-model/src/entity-list/history-barrier.ts`），清栈后的停用没有说明，也没有入参可加。AC#7 的原因写在 ADMIN-US-227 的结果提示与切换后的常驻提示里；按钮自身的说明属平台缺口。
- 保存、删除、放弃修改（ADMIN-US-231）是边界之后的本机操作，不清栈，可以撤销。
- V7 通过时：清撤销栈即代替撤销开关，AC#7 照常交付。
- V7 不通过时：按 ADMIN-US-226 对 V7 的处置在根需求立平台故事；三端 `EntityList` 没有撤销开关，团队空间内停用撤销要等平台缺口「EntityList 外部只读入参、撤销开关与行装饰位」交付，在那之前 AC#7 标有保留，其余 AC 照常交付。产品不自造开关。ADMIN-US-239 与 ADMIN-US-267 导入之后的撤销按同一结论处理。

**面板输入**

- 变更请求页的评论、回复等输入由 `client/form-drafts.ts` 的 `FormDrafts` 在重绘时保留。它的保留键今天含当前任务（`client/mount.ts` 调 `formDrafts.restore()` 时传入的五项），位置一变键就变，未发送的文字被清掉。改为不含当前分支：这些输入属于变更请求，不属于位置。
- 跟随时重开空间库不卸载这些面板：它们读的是服务端投影，不读空间库。

**V3 的结论与降级**

- V3 通过：按本笔记交付。
- V3 在两个标签页时出现哪怕一例写错分支：改为同一空间同一时刻只有一个标签页可编辑。进入空间时申请一把长期持有的编辑锁，拿不到的标签页整页遮罩并写明「此空间正在另一个标签页编辑」，提供「在此标签页编辑」（对方没有未保存输入时让出）。AC#1～AC#4 随之改写；这一降级形态已按推荐登记在计划的「待产品负责人确认的决策」。
- V4（单个标签页的拉取窗口）不通过：ADMIN-US-230 与本故事保持 Blocked，等平台交付分支级写保护。
- 随 V3 一并观测：`moved` 的「切回」走的是没有重开的连接。`versionManager.switchBranch()` 在目标等于它读到的当前分支时直接返回，要确认另一个标签页切走之后这条连接读到的是库里的真实值；读到旧值时切回静默不生效，随后的保存落到另一条分支（事后核对会起 `misplaced`）。不成立时按上面第二条降级。

**三端对称**

- 锁、通道、跟随、自检与遮罩都在协作包内核里，遮罩与常驻提示是一份原生 DOM。三端只负责一件事：空间布局以「库实例加当前平台分支」为键重建页面出口（ADMIN-US-249 已要求），跟随时重开库换了实例，页面随之重挂。双标签页用例一份，用 ADMIN-US-225 的「同一上下文的第二个页面」助手，延长落地与上传时间用内核的测试注入点，不靠计时。

## 实现文件

- `rxdb-admin-template/packages/collaboration/src/client/space-lock.ts`（新增）—— 空间级的锁与通道：独占段、推送段、跟随方的排队、`release` 的 `reopen` 与 `leave`；没有 `navigator.locks` 时报不可进入
- `rxdb-admin-template/packages/collaboration/src/client/space-gate.ts`（新增）—— 遮罩与常驻提示的原生 DOM、原因表
- `rxdb-admin-template/packages/collaboration/src/client/space-unavailable.ts`（ADMIN-US-237 新增）—— 增加原因 `locks-unavailable`
- `rxdb-admin-template/packages/collaboration/src/client/team-tasks.ts` —— 位置自检；切换带 `expectedActivationRevision`；`branchStatus()` 的「其他页面已修改草稿」报错改为触发跟随；跟随时关闭并重开空间库
- `rxdb-admin-template/packages/collaboration/src/client/team-database.ts` —— `TeamDatabase` 交出清撤销栈的出口，`switchBranch()` 接受前置条件
- `rxdb-admin-template/packages/collaboration/src/client/task-ledger.ts` —— 记下「结束后要回到的平台分支」；监听 `storage` 事件刷新副本
- `rxdb-admin-template/packages/collaboration/src/client/controller.ts` —— 命令进入独占段或推送段；写入后的事后核对；发 `changed`
- `rxdb-admin-template/packages/collaboration/src/client/sync-workbench.ts`（ADMIN-US-227 新增）—— 推送与拉取命令进入对应的占用；另一个标签页占用时给出 `running` 原因
- `rxdb-admin-template/packages/collaboration/src/client/form-drafts.ts` —— 保留键不含当前分支
- `rxdb-admin-template/packages/collaboration/src/client/mount.ts` —— `formDrafts.restore()` 的入参去掉当前任务
- `rxdb-admin-template/packages/collaboration/src/client/unsaved-input.ts` —— 跟随前读未保存状态，决定跟随还是 `moved`
- `rxdb-admin-template/packages/collaboration/src/messages.ts` —— 遮罩、常驻提示、撤销边界说明的中英文词条
- `rxdb-admin-template/packages/collaboration/src/client/team-tasks.spec.ts` —— 位置自检、切换前置条件、事后核对
- `rxdb-admin-template/packages/collaboration/src/client/form-drafts.spec.ts` —— 位置变化后面板输入保留
- `rxdb-admin-template/packages/collaboration/e2e/collaboration.spec.ts` —— 双标签页用例：跟随、未保存输入、独占段、推送段、发起页关闭、撤销边界

## References

- [同步、空间与分支体验重做：方案与实施计划](../../plans/sync-workbench-redesign-tasks.md)
- [协作共享契约](../../collaboration-contract.md)：C07「显式边界」、C11
- [决策 D-14～D-24](../../decisions.md#d-14单一数据通道)：D-16
- [ADMIN-EPIC-008](../../epics/ADMIN-EPIC-008.md)
- 前置：[ADMIN-US-249 工作分支：保存即有分支与顶栏分支芯片](ADMIN-US-249-working-branch-and-branch-chip.md)
- 同批：[ADMIN-US-229 顶栏显式推送](ADMIN-US-229-explicit-push.md)（推送段）、[ADMIN-US-230 顶栏显式拉取：主干落地并立即可见](ADMIN-US-230-explicit-pull-visible.md)（独占段、导入后清撤销栈）、[ADMIN-US-238 团队空间的实体页](ADMIN-US-238-team-space-entity-pages.md)（未保存输入的定位、同一个遮罩）、[ADMIN-US-227 同步工作台内核、三端同名绑定与顶栏同步组](ADMIN-US-227-sync-workbench-kernel-bindings-header.md)（停用原因、结果提示）
- 使用本故事的锁、遮罩或通道：[ADMIN-US-235 合并之后的本机落地](ADMIN-US-235-after-merge-local-landing.md)、[ADMIN-US-236 本机副本自检与修复](ADMIN-US-236-local-copy-self-check-repair.md)、[ADMIN-US-234 只在此设备的内容：退出拦截、导出与移除](ADMIN-US-234-device-only-content-protection.md)、[ADMIN-US-231 同步中心](ADMIN-US-231-sync-center.md)（放弃修改能否撤销）、[ADMIN-US-232 需要处理：分叉、结果不确定与会话过期](ADMIN-US-232-needs-attention-divergence-uncertain-session.md)、[ADMIN-US-237 空间切换器、空间路由与上下文恢复](ADMIN-US-237-space-switcher-routes-restore.md)（首次载入、不可进入的说明页）、[ADMIN-US-239 首次载入、离线浏览与从本机数据导入](ADMIN-US-239-first-load-offline-import-local.md)、[ADMIN-US-251 升级不丢工作](ADMIN-US-251-upgrade-existing-tasks-ledger-pending.md)、[ADMIN-US-256 更新分支：把主干新版本并进仅在此设备或未送审的分支](ADMIN-US-256-update-branch-local-or-unreviewed.md)、[ADMIN-US-258 版本历史、对比与恢复](ADMIN-US-258-version-history-compare-restore.md)、[ADMIN-US-261 直接推送到主干](ADMIN-US-261-direct-push-to-main.md)、[ADMIN-US-267 旧本机数据搬入个人空间与工作台库下线](ADMIN-US-267-migrate-local-data-into-personal-space.md)、[ADMIN-US-268 备份恢复与云端对账](ADMIN-US-268-backup-restore-cloud-reconcile.md)
- 相关：[ADMIN-US-260 工作树：为另一条分支开独立编辑位并集中管理](ADMIN-US-260-worktree-parallel-editing-management.md)（工作树标签页不受遮罩、响应 `release`）
- 验证：[ADMIN-US-226 阶段 0 技术验证与平台缺口立项](ADMIN-US-226-tech-validation-platform-gap-stories.md)（V3、V4、V7）
- 平台能力：[US-306 工作树与提交操作](../../../../requirements/stories/collaboration/US-306-working-tree-commits.md)
- 平台能力：[US-308 分支隔离与跨 realm 冲突检测](../../../../requirements/stories/collaboration/US-308-branch-isolation-conflict.md)
- 平台能力：[US-302 撤销/重做](../../../../requirements/stories/collaboration/US-302-undo-redo.md)
- 相关平台能力：[US-315 撤销子分支已继承的变更之后，切回父分支写错数据](../../../../requirements/stories/collaboration/US-315-undo-inherited-change-switch-corruption.md)（撤销按钮现有的停用说明）
