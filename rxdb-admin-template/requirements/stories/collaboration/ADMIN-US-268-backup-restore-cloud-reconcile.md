---
id: ADMIN-US-268
title: 工作台的备份恢复与云端对账
status: Backlog
priority: Low
epic: ADMIN-EPIC-010
created: 2026-11-29
updated: 2026-12-01
tags: [admin, backup, restore, reconcile, workbench, sync, collaboration]
dependsOn: [ADMIN-US-226, ADMIN-US-234, ADMIN-US-236, ADMIN-US-242, ADMIN-US-246]
capabilities: [rxdb:US-217, rxdb:US-040, rxdb:US-306]
---

# 用户故事：工作台的备份恢复与云端对账

## 作为/我想要/以便

**作为** 想给工作台在这台设备上的副本留一份文件、并在换设备或清过浏览器数据之后用它恢复的成员
**我想要** 导出的文件里带着还没推送的修改；恢复之后先和云端对一次账，看清哪些已经在云端、哪些还只在我这里、哪些和云端分叉了，再决定推送什么
**以便** 备份里的旧数据不会把云端的新数据冲掉，没推送的修改也不会因为换设备而丢；本机工作台库的备份恢复在工作台里有了着落，本机库因此可以下线

## 背景

- **D-28 评估项（2026-12-03）**：[D-28](../../decisions.md#d-28线上同步与实体页减负) 确认共享工作台走线上同步，首次载入与重新载入从服务端拉取版本。产品内从备份文件恢复副本的取舍由本故事单独评估（文件恢复与从云端重建副本的范围），结论同步到 ADMIN-US-267 的下线前置。
- **D-25、D-26 改写（2026-12-01）**：改为工作台的备份恢复与云端对账，是本机工作台库下线（[ADMIN-US-267](ADMIN-US-267-migrate-local-data-into-personal-space.md)）的前提（D-25 第 6 项）；阶段 0 的 V9（含五项补充）已通过，不再是价值待证，删去解锁条件；交付后 `/backup` 是工作台的备份页，此前这个地址重定向到本机库子树的 `/local/backup`；备份页的路由、侧栏「备份」与功能权限表的两行改由本故事登记（原计划由 ADMIN-US-267 先为个人空间登记），因此 dependsOn 去掉 267（267 反过来以本故事为前提）、加上 242 与 246；没有个人空间与多个空间，「属于另一个空间」改为属于另一个工作台（例如工作台重新初始化之前导出的备份），本机库导出的备份不能恢复进工作台（旧数据不迁移）；直接推送取消，恢复后的闸门与绕过界面的负例里删去直接推送；「空间」读作工作台。依据 [D-25](../../decisions.md#d-25废除空间统一进共享工作台取消直接推送以压缩合并进入主干)、[D-26](../../decisions.md#d-26外壳减负顶栏只留全局入口分支进底部状态栏推送与拉取合成一个按钮修改独立成页)、[C12](../../collaboration-contract.md#c12统一工作台主干写入与压缩合并)，处置见[改动清单](../../plans/unified-workbench-tasks.md)。
- 交付阶段：阶段 8，顺序与出口见[计划](../../plans/sync-workbench-redesign-tasks.md#分阶段交付)；归属 [ADMIN-EPIC-010](../../epics/ADMIN-EPIC-010.md)。开工前提是计划登记的平台缺口「working-tree 库的备份恢复组合验收」，由 [ADMIN-US-226](ADMIN-US-226-tech-validation-platform-gap-stories.md) 的第 9 项验证（V9）给结论，V9 与五项补充结论都已通过（[阶段 0 技术验证记录](../../plans/sync-workbench-validation-verification.md)）。
- 承接的旧验收：ADMIN-US-222 AC#7（扩展为工作台副本）。[ADMIN-US-222](ADMIN-US-222-identity-bound-local-databases.md) AC#7 对本机工作台库（下线之前）继续成立，所以旧验收对照表里记为「保留」，去向列写明扩展到工作台副本的部分由本故事承担（D-23）；旧故事保持 Done 留档，注记在本故事步骤二交付时加。既有备份恢复用例（ADMIN-US-003 AC#5、ADMIN-US-101 AC#3 的备份恢复步骤）在工作台上的复验由本故事承担（AC#8）；本机工作台库下线时（ADMIN-US-267）原用例不再跑本机库。
- 现状：备份恢复只认本机工作台库。三端 `pages/backup-page.*` 对本机库的本地适配器调用 `backup()` 与 `restore()`（`backup/backup-ops.ts`；三端各有一份内容相同的 `backup/backup-controller.ts`，页面只做接线）。恢复必须在连接之前、只写从未使用过的空库，别的账号的归档被平台拒绝（[US-040](../../../../requirements/stories/core/US-040-restore-identity-binding.md)）。工作台副本（团队库）没有任何备份恢复入口：协作包 `client/team-database.ts` 的 `openTeamDatabase()` 拿到实例就连接并启用版本能力，没有「连接前恢复」的位置。
- 为什么需要对账：恢复出来的是备份那一刻的副本——主干镜像停在当时的主干头，各分支停在当时的头，未推送的修改原样在工作树里。此后云端可能已经前进：主干有新版本，同一条分支被另一台设备推送过、被合并或改名。单通道下服务端不会让旧副本覆盖云端（上传带预期云端头，陈旧即拒；契约 C03、C06），但恢复后界面上的 ↑N、↓N 与分支状态都是旧的，不先拉取就推送只会撞上一串拒绝。所以恢复后先拉取一次，按[共享契约的下一版规则](../../collaboration-contract.md#下一版规则) C07 的落地规则与 C03、C09 的分叉和已合并处置，把每条分支归到明确的状态。
- 平台归档不够用的两处：其一，归档只绑定账号身份，不记它属于哪个工作台；平台的兼容判定只比适配器、系统表版本与实体结构指纹（`packages/rxdb/src/backup/backup-manifest.ts` 的 `assertRxDBBackupCompatible()`），同一账号在两个工作区注册的实体相同时（例如工作台重新初始化前后，或共用认证服务的两个部署），平台不拒绝把甲的归档恢复进乙的库（V9 实测：accepted）。其二，本机分支记录（`client/task-ledger.ts` 的 `TaskLedger`）存在 `localStorage`，不在库里，平台归档不含它；「仅在此设备」的分支名称只在这份记录里。两处都由产品在归档之外补一段清单。
- 方向：[决策 D-14～D-24](../../decisions.md#d-14单一数据通道) 中的 D-14（单一数据通道）、D-15（业务数据进出本机由用户显式触发）。恢复是用户显式发起的「进」：契约 C07 的显式边界把「从备份恢复」列进「进」的动作，并规定它只写空的副本、要求本人是有效成员且在线、不发出上传、完成一次拉取之前停用推送；恢复后的拉取与推送仍由用户点。

## 范围边界

### In Scope

- 工作台的备份页 `/backup`（侧栏「备份」，由本故事登记；此前 `/backup` 重定向到本机库的 `/local/backup`）：说明云端不能替代备份；导出此设备上的工作台副本，文件包含未推送的修改与本机分支记录；离线可导出；工作台概览的备份快捷入口指向它
- 恢复：只在此设备上还没有工作台副本时恢复，只恢复本账号、本工作台、数据模式与当前应用一致的备份；需要联网
- 恢复后的闸门：完成一次拉取之前，推送、送审、请求合并、合并到主干与更新分支保留、停用并写明「先拉取一次」；保存照常（契约 C07「从备份恢复」）
- 对账：第一次拉取把主干跟上，并把每条分支归到明确的状态——未变、云端已前进、分叉、已合并、已不存在；分支名称与状态以云端为准，仅在此设备的分支取自备份；上传结果不确定的版本按云端实际情况确认
- 拒绝与失败：别的账号、别的工作台、本机库导出的备份、数据模式不一致、文件损坏、副本不为空、工作台在其他标签页开着、离线、无权；恢复中断后的清理与重试
- 既有备份恢复用例在工作台上三端复验

### Out of Scope

- 云端快照、定时备份、把备份上传到云端：不在本轮
- 跨账号迁移、把一个工作台的备份恢复进另一个工作台：不做，一律拒绝
- 覆盖或合并已有副本：不做。已有副本时先在「此设备上的数据」移除（[ADMIN-US-234](ADMIN-US-234-device-only-content-protection.md)），再恢复
- 用备份回退云端主干到某个旧状态：不做。恢复旧版本用历史页（[ADMIN-US-258](ADMIN-US-258-version-history-compare-restore.md)）
- 备份文件加密、流式落盘到本地文件：不在本轮；文件未加密在页面写明
- 分叉、已合并、结果不确定各条目的处置界面：[ADMIN-US-232](ADMIN-US-232-needs-attention-divergence-uncertain-session.md)、[ADMIN-US-235](ADMIN-US-235-after-merge-local-landing.md)，本故事只负责在对账时把它们登记出来
- 对账时导入被拒（本机副本与云端对不上）的修复：[ADMIN-US-236](ADMIN-US-236-local-copy-self-check-repair.md)
- 本机工作台库的备份页（`/local/backup`）：下线之前照旧导出与恢复本机库，随 [ADMIN-US-267](ADMIN-US-267-migrate-local-data-into-personal-space.md) 删去；把本机库的备份或数据恢复、迁入工作台：D-25 取消（旧数据不迁移）
- 个人空间的备份页：D-25 取消（ADMIN-US-266 不交付），备份页的路由、侧栏入口与功能权限表的登记归本故事
- 未推送修改的可读清单导出：[ADMIN-US-234](ADMIN-US-234-device-only-content-protection.md)；它给人看，本故事的文件给恢复用

### 前置的平台能力

- 已有并直接使用：本机库的一致性备份与恢复（[US-217](../../../../requirements/stories/adapter/US-217-local-database-backup-restore.md)）：Admin 固定的 sqlite-wasm 主线程加 IndexedDB 在支持范围内，OPFS 与 Worker 传输报不支持；恢复只写从未使用过的空库，已初始化的库即使没有业务记录也不算空；归档与目标的实体结构指纹必须相等；中断后给出可清理的未完成状态。恢复时核对身份（[US-040](../../../../requirements/stories/core/US-040-restore-identity-binding.md)）：别的身份的归档在恢复提交之前被拒，目标保持空库，之后照常以本账号连接。
- 缺口「working-tree 库的备份恢复组合验收」：启用了版本能力的库做备份恢复，已由 ADMIN-US-226 的 V9 验证通过（结论见技术笔记「V9 的结论」）。
- 平台不提供、由产品补：归档所属工作台的记录与校验；本机分支记录随备份带走。

## 验收标准

| #   | 前置条件                                                                                                                                                                                                                                                                                                                                 | 操作                                                                                                                                                                       | 预期结果                                                                                                                                                                                                                                                                                                                                                                                                                                                              | 状态 |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| 1   | 编辑者在工作台（主干保护为需要审核）有 3 项未推送修改，分在两条分支上：一条已推送过，一条仅在此设备；在线与离线各一次；同一浏览器另开着一个工作台的标签页                                                                                                                                                                                | 从侧栏「备份」打开 `/backup`，点「导出备份」                                                                                                                               | 页面写明三件事：云端保存的只是已推送的版本，不能替代备份；未推送的修改只在此设备，导出的文件包含它们；文件含此设备上工作台副本的全部数据，没有加密，请妥善保管。下载一个文件，文件名含工作台名与时间，页面显示文件大小（字节）与校验值。导出不改变 ↑N、分支与版本，不发出云端命令；离线同样可以导出；导出期间另一个标签页显示进行中、不能保存，导出结束后不刷新即恢复，未保存的输入不丢                                                                               | ⬜   |
| 2   | 在线；同一账号在一个全新的浏览器环境登录，登录后自动载入的那份没有修改的工作台副本已按 AC#6 的出路移除，此设备没有工作台副本；云端主干在备份之后前进了 2 个版本                                                                                                                                                                          | 在「此设备上的数据」对工作台点「从备份恢复…」，选择第 1 条导出的文件；完成后进入工作台并刷新一次                                                                           | 恢复成功并显示校验值。进入后不重新下载主干，实体页显示备份时的数据，页面常驻写明「来自备份，尚未与云端对账」、备份的导出时间与下一步「先拉取一次」；↓N 为 2，同步按钮为「拉取 ↓2」；「我的修改」页底部的推送与分支菜单里的送审保留、停用并读出原因「先拉取一次」；保存照常并计入 ↑N。刷新后提示与停用状态仍在                                                                                                                                                         | ⬜   |
| 3   | 接第 2 条；备份之后我已推送过的那条分支在云端没有新版本，但被我在另一台设备改了名                                                                                                                                                                                                                                                        | 点同步按钮拉取；查看「我的修改」页、分支芯片与分支列表；随后推送                                                                                                           | 主干落地 2 个版本，提示消失，推送恢复可用。备份里的 3 项未推送修改仍是未推送修改，仍分在原来的两条分支上，各分支的「未推送 n」与备份前相同，字段取值逐一相同；已推送过的分支显示云端当前的名称与状态；仅在此设备的分支仍是「仅在此设备」，名称取自备份；云端没有因恢复多出任何版本。之后推送成功                                                                                                                                                                      | ⬜   |
| 4   | 分三个场景，都是恢复后尚未拉取：备份之后我在另一台设备向同一条分支推送了新版本，备份里该分支还有未推送修改；备份之后该分支已合并进主干，备份里它还有未推送修改；备份时有一个上传已发出但没有收到回执的版本，云端其实已接受                                                                                                               | 各自拉取，查看「需要处理」；再拉取一次                                                                                                                                     | 第一个：出现一条分叉条目，给出「另存为新分支」与「放弃本机修改并跟上」，云端的版本与备份里的修改都保留，该分支的推送停用，其他分支不受影响。第二个：条目写明原分支已合并和这些修改的去向，修改没有丢。第三个：该版本不重复上传，不计入 ↑N，没有结果不确定的条目残留。三个场景再拉取一次都不重复产生条目                                                                                                                                                               | ⬜   |
| 5   | 在线；此设备没有工作台副本；五份文件：另一个账号导出的备份、同一账号从另一个工作台导出的备份（工作台重新初始化之前导出的，或共用认证服务的另一个部署导出的）、数据模式与当前应用不同时导出的备份、被截断的文件、一份本机工作台库（`/local/backup`）导出的备份；另有一次在恢复途中关闭页面                                                | 分别选择恢复；关闭页面的那次重新打开「此设备上的数据」                                                                                                                     | 五份都被拒，各有可读原因：属于另一个账号；属于另一个工作台并写出那个工作台的名称；备份的数据模式与当前应用不一致；文件不完整或已损坏；这是本机工作台库的备份、不能恢复进工作台（旧数据不迁移），本机库下线之前另给出本机库备份页的入口。被拒后此设备仍没有工作台副本，之后进入时照常从云端首次载入。中途关闭的那次显示上次恢复没有完成，清理后可以重试，清理之前工作台不能进入并写明原因                                                                              | ⬜   |
| 6   | 分四个场景：此设备已有工作台副本，其中有 2 项未推送修改；此设备没有副本，但另一个标签页停在工作台的地址上（显示首次进入需要联网）；设备离线；账号已被移出工作台，此设备的副本处于锁定                                                                                                                                                    | 分别尝试恢复；被移出的账号另尝试导出                                                                                                                                       | 已有副本：恢复被拒，写明恢复只能写入空的副本，并给出先导出、再从此设备移除副本的入口，移除确认写明将丢失 2 项；不提供覆盖或合并，已有副本与 ↑N 不变。另一个标签页停在工作台：被拦下并指出该标签页，该标签页离开后可以恢复；恢复期间它再打开工作台只显示恢复进行中，不开始载入。离线：恢复入口保留、停用并写明需要联网核对。已被移出：「此设备上的数据」里工作台一行没有恢复入口，直达 `/backup` 显示无权访问页，锁定的副本不能导出                                    | ⬜   |
| 7   | 工作台恢复完成、尚未拉取；备份里有一条已推送过的命名分支，备份之后另一台设备向它推送过新版本；备份之前有一条已获批准、可以合并的变更请求，备份之后主干前进了一个版本；另有一个非成员账号的有效会话                                                                                                                                       | 以页面里的会话绕过界面直接向命令入口发送：以备份时的分支头为预期头向该分支上传；以备份时读到的合并预览合并那条变更请求；在主干位置发一次直接推送；非成员账号发送同样的命令 | 上传被服务端按陈旧上传拒绝并返回当前的分支头；合并被服务端拒绝（主干前进后这份合并预览待刷新，D-19），主干不变，云端不留半成品；直接推送被拒（D-25 取消，命令入口没有这条命令），主干不变；非成员的命令全部被拒，拒绝内容与工作台不存在时相同。云端没有任何版本被覆盖或删除，主干头与分支头只前进不后退                                                                                                                                                               | ⬜   |
| 8   | ADMIN-US-246 已把 planning 接入工作台；现有的备份恢复浏览器用例（备份成功并下载、写入失败可重试、全新环境恢复后继续编辑、处理中互斥、损坏文件、已有数据时被拒、planning 的项目与里程碑恢复、切换语言后恢复、恢复错误随语言重新翻译）的断言改以工作台为对象，放进全栈基座的三端用例；全新环境登录后进入工作台，会先载入一份没有修改的副本 | 以工作台为对象在三端运行，全新环境里先按 AC#6 的出路移除那份没有修改的副本再恢复；另以账号甲导出、账号乙恢复运行一次                                                       | 逐条通过：备份写入失败时写明存储空间不足，可重试且原数据可继续编辑；移除确认写明将丢失 0 项，移除与恢复期间本页关闭工作台副本、只显示恢复进行中，恢复后拉取之前推送停用，拉取后可继续查询与编辑，刷新后数据仍在；先切换语言再恢复照常成功，业务值不被翻译；恢复处理中不能再次选择文件或导出；项目、里程碑与它们的关联恢复后都在并可继续新建；已发生的恢复错误在切换语言后重新显示为当前语言。乙恢复甲的备份被拒并写明属于另一个账号，乙在此设备的副本与云端都没有变化 | ⬜   |
| 9   | 三端（Angular / React / Vue）                                                                                                                                                                                                                                                                                                            | 以三个应用为目标运行同一份导出、恢复与对账用例，界面语言中文与英文各一遍                                                                                                   | 备份页与恢复入口的位置、文案、停用原因与 testid 一致；导出、恢复与对账的结果一致；任一端缺入口即失败                                                                                                                                                                                                                                                                                                                                                                  | ⬜   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据：尚未实现。交付时按 AC 编号补测试文件与复验命令，三端各有同层证据。AC#7 的绕过界面调用在真栈（Supabase 加命令入口）上断言；AC#2～AC#6 的恢复与对账在 sqlite-wasm 加 IndexedDB 的真实浏览器存储上做，不用内存适配器代替。

## 交付阶段

1. 步骤一，导出与恢复：文件格式与产品清单、工作台备份页 `/backup` 的登记与导出、「此设备上的数据」里的恢复入口、拒绝与中断清理、恢复后的闸门；备份状态机移进协作包，三端页面只做宿主。对应 AC#1、AC#2、AC#5、AC#6 与 AC#9 里的这部分用例。开工条件 ADMIN-US-226 的 V9（含五项补充结论）已满足。
2. 步骤二，对账：第一次拉取后的分支归类、待确认上传的确认、绕过界面的负例、既有备份恢复用例在工作台上复验。对应 AC#3、AC#4、AC#7、AC#8 与 AC#9 的其余用例。AC#8 需要 ADMIN-US-246 已把 planning 接入工作台。故事在步骤二之后才能标 Done。

## 技术笔记

未带前缀的路径相对协作包源码 `rxdb-admin-template/packages/collaboration/src/`；`apps/*` 指 `rxdb-admin-template/apps/{react,angular,vue}`；以 `packages/` 开头的是仓库根路径。

**V9 的结论**

- V9 的做法是「库里有多条分支、已推送与未推送的修改；备份后恢复到空库，再保存、推送、拉取各一次」，结论为通过（[阶段 0 技术验证记录](../../plans/sync-workbench-validation-verification.md)）。本故事另需的五项补充结论都已给出：一、甲工作区的归档恢复进乙工作区的库，平台不拒绝（accepted），产品清单与根版本核对因此是唯一防线；二、另一个标签页开着同一个库时 `backup()` 给出快照，没有 `target_busy`；三、恢复目标多装搜索插件可用、数据一致；四、恢复出来的库再次打开时 `enableIfEmpty()` 返回 `already_enabled`、分支不变；五、300 条记录的归档 403800 字节，导出前后 JS 堆读数无变化（Chromium 给出的是粗粒度读数；`apps/*/src/app/backup/backup-ops.ts` 的 `collectBackup()` 今天把整份归档收进内存再下载）。

**文件里有什么**

- 一个文件，两部分：平台归档原样在内，不改平台格式；另加一段产品清单。容器格式实现时定，要求带格式版本、可边读边交给 `adapter.restore()`、清单在归档之前读到。
- 产品清单：工作区标识、应用标识、导出时的工作台名、数据模式版本号、导出时间、导出时本机主干头，以及工作台副本的本机分支记录（每条分支的名称、起点、本机分支标识、云端已确认的头、待确认的上传）。清单不含任何记录内容。
- 清单不是安全凭据：它可以被改。工作台归属的最终判定在恢复之后做一次——恢复出的库里主干镜像的根版本必须等于云端工作台的根（只读投影 `public.admin_workspaces` 的 `root`）；不等即视为别的工作台的归档，立刻用 ADMIN-US-234 的移除函数删掉刚恢复的副本并报「属于另一个工作台」。清单用来在写入之前早拒并给出工作台名。
- 归档里有什么由平台决定：全部表（业务表、版本图、分支、工作树条目、变更日志、授权快照、身份绑定）。不含：`localStorage` 里的本机记录（由清单补）、ADMIN-US-236 的修复包、已关闭的首次说明等界面偏好。

**导出**

- 入口是工作台的备份页 `/backup`，由本故事登记：在 ADMIN-US-237 的路由清单加 `backup` 段、侧栏加「备份」，三端路由表把 `/backup` 从重定向到本机库的 `/local/backup` 改为挂工作台的备份页（本机库子树里的 `/local/backup` 下线之前照旧）；在 ADMIN-US-242 的功能权限表（`space-features.ts`）登记「备份页与导出备份」一行，所需权限 read，导出的是成员已经能读到的本机副本，锁定的副本没有导出入口（C01 修订第 ⑥ 项，与 ADMIN-US-234 一致）。另登记「从备份恢复」一行（C08）：要求是工作台的有效成员且在线、此设备没有工作台副本，不是成员时没有入口，离线时保留、停用并写明需要联网。工作台概览（ADMIN-US-247）的备份快捷入口指向 `/backup`，两条故事谁后交付由谁接上（三端概览页里今天写死的 `/backup`）。
- 工作台的备份页不恢复本机库的备份：选中的文件是不带产品清单的平台归档（本机库导出的）时，在读清单这一步拒绝（AC#5）；本机库下线之前，`/local/backup` 照旧可以把它恢复成本机库。
- 在 ADMIN-US-250 的独占段里执行（250 的占用表已登记「导出备份；从备份恢复」）：读本机分支记录 → 对已连接的工作台副本调用本地适配器的 `backup()`。独占段保证共用主工作树的标签页在两步之间没有保存、切换分支与拉取，它们显示遮罩并写明正在导出备份。V9 实测多个标签页连着同一个库时导出照常给出快照、没有 `target_busy`（`packages/rxdb/src/backup/backup-error.ts`），所以导出前不需要让其他标签页关库；平台仍报 `target_busy` 时按「恢复」一节的拒绝原因映射处理。不切换分支、不存版本、不发云端命令。
- 额外工作树（ADMIN-US-260）：影子表与检出位登记都在同一个库里，随平台归档带走；本机记录里的工作树条目随产品清单带走。工作树标签页不发 `begin`（C11），所以工作树标签页里备份页的导出保留、停用并写明回主工作树导出，带 ADMIN-US-227 的 `worktree-goto-main` 链接。主工作树发起导出时，工作树标签页不被遮罩，期间仍可保存与推送：平台归档本身是一致的快照，但清单里记的云端已确认头可能早于归档里的分支头，对账因此以云端链为准（见「对账」）。恢复后平台连接期的启动清理只回收会话归属或没建完的检出位（`packages/rxdb-plugin-working-tree/src/checkout/worktree-startup-reclaim.ts` 的 `isPrunable()`），已建好的可写检出位保留。恢复后这些工作树照常出现在「工作树」分区、可以在新标签页打开（Web Locks 在新设备上没有人持有），由本故事步骤一的真实库用例证明，源码里没有对应用例。
- 文件未加密，含全体成员可读的主干与已拉取的分支内容。成员被移出工作台后，他手里的旧文件仍然读得到当时的数据；这与「不承诺远程抹除已缓存的数据」（C01）同一边界，页面写明。

**恢复**

- 入口在 ADMIN-US-234 的「此设备上的数据」对话框：工作台一行在「我是成员、此设备没有副本」时给出「从备份恢复…」，已有副本时显示需先移除。工作台的备份页只导出并指向这个入口——进入工作台的业务路由就会开库并触发首次载入（ADMIN-US-237），副本就不再是空的。
- 顺序：在线核对会话与成员关系（读一次 `admin_workspaces`）→ 读清单，核对工作区、应用与格式版本 → 经 ADMIN-US-234 按账号派生的询问通道确认此设备没有标签页开着工作台（含额外工作树的标签页；停在首次进入说明页的标签页没有开库，不在 250 的通道上，只有按账号的通道问得到）→ 按与 `openTeamDatabase()` 相同的步骤备好一个未连接的实例（应用的 `createTeamDatabase(scope, identity)`，装上版本能力插件与授权来源）→ `getAdapter()` 取本地适配器，`restore()` → 核对根版本 → 写回清单里的本机分支记录，把工作台级本机记录标为「首次载入已完成、来自备份、尚未对账」→ 进入工作台。
- 「备好未连接的实例」要从 `openTeamDatabase()` 里拆出来共用：恢复目标与平时打开的库必须装同一组插件，否则平台按结构不一致拒绝。
- 恢复期间持有工作台的独占段（ADMIN-US-250；锁名由工作台副本的库名派生，库还不存在时也能取），其他标签页这时进入工作台，首次载入排队等同一把锁，只显示恢复进行中，不开库。从工作台的页面发起时本页先关闭工作台副本、只显示恢复进行中，完成后再进入工作台。
- 工作台是登录后的默认落点（ADMIN-US-237），全新环境里登录即载入一份没有修改的副本，恢复入口因此显示「已有副本」。出路仍是 AC#6 的先移除再恢复（移除确认写明将丢失 0 项），不另开覆盖路径；没有修改的副本也按这两步做，不合并成一次确认（按推荐写成，原登记在计划「待产品负责人确认的决策」的备份一组）。
- 选中的文件不带产品清单（本机工作台库导出的备份）时在读清单这一步拒绝，写明这是本机库的备份、不能恢复进工作台；本机库下线之前另给出 `/local/backup` 的入口（AC#5）。
- 平台的拒绝直接映射成可读原因：`incompatible_archive` 且 `details.field` 为 `identity` 是另一个账号；`details.field` 为 `schemaFingerprint` 或 `constraintFingerprint` 是数据模式不一致；`corrupt_archive`、`truncated_archive` 是文件损坏或不完整；`target_not_empty` 是副本不为空，`target_busy` 是被其他连接占用，`restore_in_progress` 是已有恢复在进行；`restore_incomplete`、`cleanup_pending` 进入清理流程（`cleanupIncompleteRestore()`）。产品自己在调用平台之前先判副本是否存在与是否被其他标签页占用，平台的这几个码是第二道。错误文案在三端 `i18n/page-messages.ts` 已有一套，随控制器移进协作包的词条目录。
- 恢复之后立刻做三件事，都在放行界面之前：`refreshGrants()` 重读授权快照（归档里的快照是备份时的，可能已过期；读不到则写入口全关）；清撤销栈（`versionManager.resetSessionState()`）；全文索引（ADMIN-US-247 交付后才有）按 V9 第三项结论处理：恢复目标照常装搜索插件，数据一致，不另行重建。

**闸门**

- 工作台级本机记录里的「尚未对账」是唯一依据。在 ADMIN-US-227 的停用原因表（`client/sync-reasons.ts`）登记原因码 `restore-unreconciled`：情形「来自备份，尚未与云端对账」；适用于推送、送审、请求合并、合并到主干与更新分支，拉取不停用；位置在 `worktree` 之后、`running` 之前；文案的下一步是「先拉取一次」。第一次拉取成功结束后清除，不论它登记了多少条「需要处理」。拉取中途失败不清除。
- 闸门只在界面层。绕过界面的命令由服务端按原有规则裁决（AC#7），本故事不新增服务端命令与迁移。

**对账**

- 对账就是第一次拉取（ADMIN-US-230）加一轮分支元数据比对，不新造一条数据通路。主干：从备份时的主干头导入到云端当前头；备份时的主干头一定在云端主干的第一父链上（版本只增不删，C09），接不上说明副本与云端对不上，按 ADMIN-US-236 的归类进入「本机副本需要修复」。当前位置怎样跟上，按 C07「拉取的落地」的三行判定，与平时相同。
- 分支：读云端的分支投影，与清单里的记录逐条比对，只比元数据、只登记条目，不替用户搬动或丢弃任何修改。先校正已确认头：清单里记的云端已确认头可能早于归档里的分支头（导出时额外工作树的标签页仍可推送），本机分支头已在云端分支链上时，把已确认头前移到它。之后结果五种：云端头等于已确认头，不动；云端已前进而本机没有未推送内容，当前分支随这次拉取快进（C03 修订第 ③ 项），其他分支只标出云端有新版本，切换到它之后计入 ↓N、由拉取跟上，对账不导入它们的版本（C07「拉取的落地」只处理主干与当前分支）；云端已前进且本机有未推送内容，登记分叉（ADMIN-US-232 的 `diverged`）；云端已合并、已归档、已移交、已被接替，状态按 C09 推导，条目与停用原因由各自的故事给出——已合并且有未推送修改走 ADMIN-US-235 的修改去向，已归档按 `branch-closed` 停用推送并给出恢复入口（ADMIN-US-253），已移交走 ADMIN-US-254 的分支已移交，已被接替走 ADMIN-US-256、ADMIN-US-257 的跟随；云端查不到（已删除，或它当时仅在此设备），前者按 ADMIN-US-253 派生「分支已在另一台设备删除」的条目（出路另存为新分支或放弃修改），后者保持「仅在此设备」。名称与状态一律取云端当前值，「仅在此设备」的分支取清单里的名称。
- 待确认的上传：清单里带着备份时未收到回执的上传。对账时先看云端分支头是否已包含那批版本：对云端分支头调用现有读取函数 `admin_commit_lineage()`（沿第一父走到主干上的版本为止），那批版本的最后一个在这条链上即视为成功并清除；未包含则转成该分支的一条「结果不确定」（ADMIN-US-232 的 `uncertain`），按 C07 处置——回执保留期（`model.ts` 的 `receiptRetentionMs`，30 天）之内可按原幂等键确认或重试，超过后出路是重新发送与放弃，不自动重发。
- 备份里的修改都在分支上：保存第一条修改一律得到分支（D-25），没有停在主干位置、等着直接推送的修改，不需要额外规则。
- 本故事不新增「需要处理」的条目类型：条目的形状与存储由 ADMIN-US-227 的内核持有（`client/attention.ts`，按 用户 × 工作台 记进本机记录），类型由 ADMIN-US-232 与上面列出的各故事登记。备份时已有的条目不进清单，恢复后由对账按云端现状重新登记；待确认的上传进清单，按「待确认的上传」一条确认或转成 `uncertain`。重复拉取不重复登记：条目按「分支 × 类型」去重。

**三端对称**

- 今天三端各有一份内容相同的 `BackupController`。本故事把导出、恢复与清理的状态机收进协作包（与框架无关），三端页面只做宿主；本机工作台库子树的备份页（`/local/backup`，下线之前）改用同一个控制器，行为不变。
- 备份页的导出区与「此设备上的数据」里的恢复流程是协作包的一份原生 DOM；testid 登记进 ADMIN-US-227 的契约，现有的 `backup-start`、`backup-result`、`restore-input`、`restore-result`、`restore-cleanup` 沿用；新增（建议）：「此设备上的数据」里的恢复动作 `device-data-restore`（行仍是 234 的 `device-data-row`，`data-row-kind` 取 `restorable`），恢复后的常驻说明 `restore-unreconciled-notice`（带导出时间 `data-exported-at`），拒绝原因沿用 `restore-result` 并加 `data-reason`。
- 用例：全新浏览器环境用新的浏览器上下文表示（`apps/react-e2e/src/account-isolation.spec.ts` 的 AC#7 已是这个做法）；云端在备份之后前进由第二个上下文完成；截断文件与中途关闭沿用 `backup-restore.spec.ts` 的手法。

## 实现文件

- `rxdb-admin-template/packages/collaboration/src/client/workbench-backup.ts`（新增）—— 导出、恢复、清理的状态机；产品清单的读写与校验；根版本核对；备份页导出区与恢复流程的原生 DOM
- `rxdb-admin-template/packages/collaboration/src/client/team-database.ts` —— 从 `openTeamDatabase()` 拆出「备好未连接的实例」，供打开与恢复共用
- `rxdb-admin-template/packages/collaboration/src/client/task-ledger.ts` —— 按工作区导出与写回本机分支记录；工作台级记录增加「来自备份、尚未对账」
- `rxdb-admin-template/packages/collaboration/src/client/team-tasks.ts` —— 第一次拉取之后的分支元数据比对与条目登记
- `rxdb-admin-template/packages/collaboration/src/client/controller.ts` —— 清单里待确认上传的确认与转换
- `rxdb-admin-template/packages/collaboration/src/client/sync-reasons.ts`（由 ADMIN-US-227 新增）—— 登记原因码 `restore-unreconciled`（「先拉取一次」）
- `rxdb-admin-template/packages/collaboration/src/client/device-data.ts`（由 ADMIN-US-234 新增）—— 「从备份恢复…」入口与已有副本时的提示
- `rxdb-admin-template/packages/collaboration/src/space-features.ts`（由 ADMIN-US-242 新增）—— 登记「备份页与导出备份」（read）与「从备份恢复」（有效成员且在线）两行
- ADMIN-US-237 新增的路由清单（`client/space-directory.ts`，名称以 237 为准）—— 加 `backup` 段与侧栏「备份」
- `rxdb-admin-template/apps/react/src/app/router.tsx`、`rxdb-admin-template/apps/angular/src/app/app.routes.ts`、`rxdb-admin-template/apps/vue/src/app/router.ts` —— `/backup` 从重定向到 `/local/backup` 改为挂工作台的备份页；`/local/backup` 下线之前不变
- `rxdb-admin-template/packages/collaboration/src/messages.ts` —— 备份页说明、恢复原因、对账提示的中英文词条
- `rxdb-admin-template/apps/react/src/app/backup/backup-ops.ts`、`rxdb-admin-template/apps/angular/src/app/backup/backup-ops.ts`、`rxdb-admin-template/apps/vue/src/app/backup/backup-ops.ts` —— 归档收集与下载并入协作包的控制器
- `rxdb-admin-template/apps/angular/src/app/backup/backup-controller.ts`、`rxdb-admin-template/apps/react/src/app/backup/backup-controller.ts`、`rxdb-admin-template/apps/vue/src/app/backup/backup-controller.ts` —— 由协作包的控制器取代
- `rxdb-admin-template/apps/react/src/app/pages/backup-page.tsx`、`rxdb-admin-template/apps/angular/src/app/pages/backup-page.ts`、`rxdb-admin-template/apps/vue/src/app/pages/backup-page.vue` —— 工作台备份页的宿主；`/local/backup` 的同一组件下线之前照旧读本机库
- `rxdb-admin-template/apps/react/src/app/i18n/page-messages.ts`、`rxdb-admin-template/apps/angular/src/app/i18n/page-messages.ts`、`rxdb-admin-template/apps/vue/src/app/i18n/page-messages.ts` —— 备份错误词条移交协作包后的清理
- `rxdb-admin-template/apps/react/src/app/pages/dashboard-page.tsx`、`rxdb-admin-template/apps/angular/src/app/pages/dashboard-page.ts`、`rxdb-admin-template/apps/vue/src/app/pages/dashboard-content.vue` —— 工作台概览的备份快捷入口指向 `/backup`（与 ADMIN-US-247 谁后交付谁接上）
- `rxdb-admin-template/packages/collaboration/src/client/team-exchange.integration.spec.ts` —— 真实库上的备份、恢复、根版本核对与五种分支比对结果
- `rxdb-admin-template/apps/react-e2e/src/backup-restore.spec.ts`、`rxdb-admin-template/apps/react-e2e/src/planning-domain.spec.ts`、`rxdb-admin-template/apps/react-e2e/src/i18n.spec.ts`、`rxdb-admin-template/apps/react-e2e/src/account-isolation.spec.ts` —— 既有备份恢复步骤：本机库上的原断言留到本机工作台库下线（ADMIN-US-267），以工作台为对象的同名断言放进下一行的三端用例
- `rxdb-admin-template/packages/collaboration/e2e/shell/`（由 ADMIN-US-225 新增的目录）—— 恢复后对账、拒绝与绕过界面的三端用例；既有备份恢复用例在工作台上的版本（AC#8）

## References

- [同步、空间与分支体验重做：方案与实施计划](../../plans/sync-workbench-redesign-tasks.md)：平台缺口「working-tree 库的备份恢复组合验收」、可裁剪项
- [协作共享契约](../../collaboration-contract.md)：C01（锁定的副本不展示内容、不承诺远程抹除）、C03 及其修订（陈旧上传被拒、分叉的两条出路）、C06、C07（拉取的落地、待确认请求、需要处理）、C09（已合并的分支、版本只增不删）
- [决策 D-14～D-24](../../decisions.md#d-14单一数据通道)：D-14、D-15；[D-25](../../decisions.md#d-25废除空间统一进共享工作台取消直接推送以压缩合并进入主干)（第 6 项：本机工作台库先迁后下线）；[统一工作台改动清单](../../plans/unified-workbench-tasks.md)
- [ADMIN-EPIC-010](../../epics/ADMIN-EPIC-010.md)
- 以本故事为前提：[ADMIN-US-267 本机工作台库下线](ADMIN-US-267-migrate-local-data-into-personal-space.md)（下线时本机库的备份页与原备份恢复用例一并退役）
- 前置：[ADMIN-US-242 按角色显隐：菜单、路由、顶栏与页面入口同一口径](ADMIN-US-242-role-based-visibility.md)（功能权限表：「备份页与导出备份」「从备份恢复」两行）
- 前置：[ADMIN-US-246 实体接入工作台](ADMIN-US-246-entity-space-declaration-schema-rollout.md)（planning 接入工作台，AC#8 的项目与里程碑恢复）
- 前置：[ADMIN-US-236 本机副本自检与修复](ADMIN-US-236-local-copy-self-check-repair.md)（对账时导入被拒的归类与修复）
- 前置：[ADMIN-US-226 阶段 0 技术验证与平台缺口立项](ADMIN-US-226-tech-validation-platform-gap-stories.md)（V9 与五项补充结论，已通过）
- 前置：[ADMIN-US-234 只在此设备的内容：退出拦截、导出与移除](ADMIN-US-234-device-only-content-protection.md)（「此设备上的数据」、移除副本与按账号询问通道）
- 相关：[ADMIN-US-227 同步工作台内核、三端同名绑定与顶栏同步组](ADMIN-US-227-sync-workbench-kernel-bindings-header.md)（停用原因表、需要处理条目的存储、testid 契约）、[ADMIN-US-230 顶栏显式拉取：主干落地并立即可见](ADMIN-US-230-explicit-pull-visible.md)、[ADMIN-US-232 需要处理：分叉、结果不确定与会话过期](ADMIN-US-232-needs-attention-divergence-uncertain-session.md)、[ADMIN-US-235 合并之后的本机落地](ADMIN-US-235-after-merge-local-landing.md)、[ADMIN-US-253 分支管理：列表、改名、归档、恢复与删除](ADMIN-US-253-branch-management.md)、[ADMIN-US-254 团队分支：看见同事在改什么，并能移交](ADMIN-US-254-team-branches-transfer.md)、[ADMIN-US-256 更新分支：把主干新版本并进仅在此设备或未送审的分支](ADMIN-US-256-update-branch-local-or-unreviewed.md)、[ADMIN-US-257 接替已送审的分支并留痕](ADMIN-US-257-succeed-reviewed-branch-with-trace.md)、[ADMIN-US-260 工作树：为另一条分支开独立编辑位并集中管理](ADMIN-US-260-worktree-parallel-editing-management.md)、[ADMIN-US-237 进入共享工作台、路由与上下文恢复](ADMIN-US-237-space-switcher-routes-restore.md)（路由清单、本机库子树、登录后的默认落点）、[ADMIN-US-250 本机一致性保护：多标签页、切换与拉取期间不写错分支、撤销边界](ADMIN-US-250-local-consistency-multi-tab-undo-boundary.md)、[ADMIN-US-247 工作台的搜索、概览与命令面板](ADMIN-US-247-team-space-search-dashboard.md)（概览的备份快捷入口）
- 旧故事：[ADMIN-US-222 本机库按账号隔离：工作台库与团队库按身份命名并绑定](ADMIN-US-222-identity-bound-local-databases.md)（AC#7 由本故事扩展到工作台副本）、[ADMIN-US-003 完整客户端国际化接入](../platform/ADMIN-US-003-client-i18n.md)（AC#5）、[ADMIN-US-101 示例实体替换与元数据贯通](../domain/ADMIN-US-101-replace-sample-domain.md)（AC#3 的备份恢复步骤）
- 平台能力：[US-217 本地数据库一致性备份与恢复](../../../../requirements/stories/adapter/US-217-local-database-backup-restore.md)
- 平台能力：[US-040 恢复归档时核对身份绑定：别的身份的备份恢复不进当前身份的库，没有绑定的旧备份照常恢复](../../../../requirements/stories/core/US-040-restore-identity-binding.md)
- 平台能力：[US-306 工作树与提交操作](../../../../requirements/stories/collaboration/US-306-working-tree-commits.md)（恢复目标装版本能力插件，对账即一次导入）
- 相关平台故事：[US-527 工作台备份恢复闭环：失败语义与数据保留](../../../../requirements/stories/domain/US-527-admin-backup-restore.md)（现有备份页与用例的出处）、[US-314 可写检出位与从提交建分支](../../../../requirements/stories/collaboration/US-314-writable-worktrees.md)（检出位随归档恢复）
