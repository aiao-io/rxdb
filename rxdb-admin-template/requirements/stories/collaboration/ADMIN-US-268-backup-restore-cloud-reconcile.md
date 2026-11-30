---
id: ADMIN-US-268
title: 备份恢复与云端对账
status: Backlog
priority: Low
epic: ADMIN-EPIC-010
created: 2026-11-29
updated: 2026-11-29
tags: [admin, backup, restore, reconcile, space, sync, collaboration]
dependsOn: [ADMIN-US-267, ADMIN-US-236]
capabilities: [rxdb:US-217, rxdb:US-040]
---

# 用户故事：备份恢复与云端对账

## 作为/我想要/以便

**作为** 想给空间在这台设备上的副本留一份文件、并在换设备或清过浏览器数据之后用它恢复的成员
**我想要** 导出的文件里带着还没推送的修改；恢复之后先和云端对一次账，看清哪些已经在云端、哪些还只在我这里、哪些和云端分叉了，再决定推送什么
**以便** 备份里的旧数据不会把云端的新数据冲掉，没推送的修改也不会因为换设备而丢

## 背景

- 交付阶段：阶段 8，顺序与出口见[计划](../../plans/sync-workbench-redesign-tasks.md#分阶段交付)；归属 [ADMIN-EPIC-010](../../epics/ADMIN-EPIC-010.md)。整个 Epic 需产品负责人单独确认（计划「待产品负责人确认的决策」第 4 项）。本故事另受一项平台缺口阻塞：计划登记的「working-tree 库的备份恢复组合验收」，由 [ADMIN-US-226](ADMIN-US-226-tech-validation-platform-gap-stories.md) 的第 9 项验证（V9）给结论；结论为不通过时本故事保持 Blocked，空间的备份页只有 [ADMIN-US-267](ADMIN-US-267-migrate-local-data-into-personal-space.md) 交付的说明「空间数据以云端为准」。
- 承接的旧验收：ADMIN-US-222 AC#7（扩展为空间副本）。旧故事保持 Done 留档，本故事交付时在对应旧 AC 旁注明接替关系。[ADMIN-US-222](ADMIN-US-222-identity-bound-local-databases.md) AC#7 对仍保留在设备上的旧本机数据继续成立。ADMIN-US-267 把既有备份恢复用例（ADMIN-US-003 AC#5、ADMIN-US-101 AC#3 的备份恢复步骤）在个人空间上的复验留给本故事。
- 现状：备份恢复只认工作台库。三端 `pages/backup-page.*` 对工作台库的本地适配器调用 `backup()` 与 `restore()`（`backup/backup-ops.ts`；React 在页面里写状态机，Angular 与 Vue 共用 `backup/backup-controller.ts`）。恢复必须在连接之前、只写从未使用过的空库，别的账号的归档被平台拒绝（[US-040](../../../../requirements/stories/core/US-040-restore-identity-binding.md)）。空间库没有任何备份恢复入口：协作包 `client/team-database.ts` 的 `openTeamDatabase()` 拿到实例就连接并启用版本能力，没有「连接前恢复」的位置。
- 为什么需要对账：恢复出来的是备份那一刻的副本——主干镜像停在当时的主干头，各分支停在当时的头，未推送的修改原样在工作树里。此后云端可能已经前进：主干有新版本，同一条分支被另一台设备推送过、被合并或改名。单通道下服务端不会让旧副本覆盖云端（上传带预期云端头，陈旧即拒；契约 C03、C06），但恢复后界面上的 ↑N、↓N 与分支状态都是旧的，直接推送只会撞上一串拒绝。所以恢复后先拉取一次，按[共享契约的下一版规则](../../collaboration-contract.md#下一版规则) C07 的落地规则与 C03、C09 的分叉和已合并处置，把每条分支归到明确的状态。
- 平台归档不够用的两处：其一，归档只绑定账号身份，不记它属于哪个空间；平台的兼容判定只比适配器、系统表版本与实体结构指纹（`packages/rxdb/src/backup/backup-manifest.ts` 的 `assertRxDBBackupCompatible()`），同一账号两个空间注册的实体相同，按源码它不会拒绝把甲空间的归档恢复进乙空间的库（实测并入 V9）。其二，本机分支记录（`client/task-ledger.ts` 的 `TaskLedger`）存在 `localStorage`，不在库里，平台归档不含它；「仅在此设备」的分支名称只在这份记录里。两处都由产品在归档之外补一段清单。
- 方向：[决策 D-14～D-24](../../decisions.md#d-14单一数据通道) 中的 D-14（个人与团队数据同一条通道）、D-15（业务数据进出本机由用户显式触发）。恢复是用户显式发起的「进」；恢复后的拉取与推送仍由用户点。

## 范围边界

### In Scope

- 空间内的备份页：说明云端不能替代备份；导出此空间在此设备上的副本，文件包含未推送的修改与本机分支记录；离线可导出
- 恢复：只恢复到此设备上还没有副本的空间，只恢复本账号、本空间、数据模式与当前应用一致的备份；需要联网
- 恢复后的闸门：完成一次拉取之前，推送、送审、合并停用并写明原因；保存照常
- 对账：第一次拉取把主干跟上，并把每条分支归到明确的状态——未变、云端已前进、分叉、已合并、已不存在；分支名称与状态以云端为准，仅在此设备的分支取自备份；上传结果不确定的版本按云端实际情况确认
- 拒绝与失败：别的账号、别的空间、数据模式不一致、文件损坏、副本不为空、空间在其他标签页开着、离线、无权；恢复中断后的清理与重试
- 既有备份恢复用例在个人空间上三端复验

### Out of Scope

- 云端快照、定时备份、把备份上传到云端：不在本轮
- 跨账号迁移、把一个空间的备份恢复进另一个空间：不做，一律拒绝
- 覆盖或合并已有副本：不做。已有副本时先在「此设备上的数据」移除（[ADMIN-US-234](ADMIN-US-234-device-only-content-protection.md)），再恢复
- 用备份回退云端主干到某个旧状态：不做。恢复旧版本用历史页（[ADMIN-US-258](ADMIN-US-258-version-history-compare-restore.md)）
- 备份文件加密、流式落盘到本地文件：不在本轮；文件未加密在页面写明
- 分叉、已合并、结果不确定各条目的处置界面：[ADMIN-US-232](ADMIN-US-232-needs-attention-divergence-uncertain-session.md)、[ADMIN-US-235](ADMIN-US-235-after-merge-local-landing.md)，本故事只负责在对账时把它们登记出来
- 对账时导入被拒（本机副本与云端对不上）的修复：[ADMIN-US-236](ADMIN-US-236-local-copy-self-check-repair.md)
- 旧本机数据的备份与「从升级前的备份恢复」：[ADMIN-US-267](ADMIN-US-267-migrate-local-data-into-personal-space.md)
- 未推送修改的可读清单导出：[ADMIN-US-234](ADMIN-US-234-device-only-content-protection.md)；它给人看，本故事的文件给恢复用

### 前置的平台能力

- 已有并直接使用：本机库的一致性备份与恢复（[US-217](../../../../requirements/stories/adapter/US-217-local-database-backup-restore.md)）：浏览器端只支持 sqlite-wasm 主线程加 IndexedDB；恢复只写从未使用过的空库，已初始化的库即使没有业务记录也不算空；归档与目标的实体结构指纹必须相等；中断后给出可清理的未完成状态。恢复时核对身份（[US-040](../../../../requirements/stories/core/US-040-restore-identity-binding.md)）：别的身份的归档在恢复提交之前被拒，目标保持空库，之后照常以本账号连接。
- 缺口「working-tree 库的备份恢复组合验收」：启用了版本能力的库做备份恢复在 Admin 没有任何验收。由 ADMIN-US-226 的 V9 验证并在根需求立项；V9 通过之前本故事不开工。
- 平台不提供、由产品补：归档所属空间的记录与校验；本机分支记录随备份带走。

## 验收标准

| #   | 前置条件                                                                                                                                                                                                                   | 操作                                                                                                             | 预期结果                                                                                                                                                                                                                                                                                                                                                                | 状态 |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| 1   | 编辑者在一个团队空间与自己的个人空间各有 3 项未推送修改，分在两条分支上：一条已推送过，一条仅在此设备；在线与离线各一次；同一空间另开着一个标签页                                                                          | 在空间内打开备份页，点「导出备份」                                                                               | 页面写明三件事：云端保存的只是已推送的版本，不能替代备份；未推送的修改只在此设备，导出的文件包含它们；文件含此空间在此设备上的全部数据，没有加密，请妥善保管。下载一个文件，文件名含空间名与时间，页面显示大小与校验值。导出不改变 ↑N、分支与版本，不发出云端命令；离线同样可以导出；导出期间另一个标签页显示进行中、不能保存，导出结束后不刷新即恢复，未保存的输入不丢 | ⬜   |
| 2   | 在线；同一账号在一个全新的浏览器环境登录，此设备没有该空间的副本；云端主干在备份之后前进了 2 个版本                                                                                                                        | 在「此设备上的数据」对该空间点「从备份恢复…」，选择第 1 条导出的文件；完成后进入该空间并刷新一次                 | 恢复成功并显示校验值。进入后不重新下载主干，实体页显示备份时的数据，页面常驻写明「来自备份，尚未与云端对账」与备份的导出时间；↓N 为 2；「推送」「送审」「合并到主干」保留、停用并读出原因「先拉取一次」；保存照常并计入 ↑N。刷新后提示与停用状态仍在                                                                                                                    | ⬜   |
| 3   | 接第 2 条；备份之后我已推送过的那条分支在云端没有新版本，但被我在另一台设备改了名                                                                                                                                          | 点「拉取」；查看同步中心、分支芯片与分支列表；随后推送                                                           | 主干落地 2 个版本，提示消失，推送恢复可用。备份里的 3 项未推送修改仍是未推送修改，↑N 为 3，字段取值与备份前逐一相同；已推送过的分支显示云端当前的名称与状态；仅在此设备的分支仍是「仅在此设备」，名称取自备份；云端没有因恢复多出任何版本。之后推送成功                                                                                                                 | ⬜   |
| 4   | 分三个场景，都是恢复后尚未拉取：备份之后我在另一台设备向同一条分支推送了新版本，备份里该分支还有未推送修改；备份之后该分支已合并进主干，备份里它还有未推送修改；备份时有一个上传已发出但没有收到回执的版本，云端其实已接受 | 各自点「拉取」，查看「需要处理」；再拉取一次                                                                     | 第一个：出现一条分叉条目，给出「另存为新分支」与「放弃本机修改并跟上」，云端的版本与备份里的修改都保留，该分支的推送停用，其他分支不受影响。第二个：条目写明原分支已合并和这些修改的去向，修改没有丢。第三个：该版本不重复上传，不计入 ↑N，没有结果不确定的条目残留。三个场景再拉取一次都不重复产生条目                                                                 | ⬜   |
| 5   | 在线；此设备没有该空间的副本；四份文件：另一个账号导出的备份、同一账号另一个空间的备份、数据模式与当前应用不同时导出的备份、被截断的文件；另有一次在恢复途中关闭页面                                                       | 分别选择恢复；关闭页面的那次重新打开「此设备上的数据」                                                           | 四份都被拒，各有可读原因：属于另一个账号；属于另一个空间并写出那个空间的名称；备份的数据模式与当前应用不一致；文件不完整或已损坏。被拒后此设备仍没有该空间的副本，之后进入时照常从云端首次载入。中途关闭的那次显示上次恢复没有完成，清理后可以重试，清理之前该空间不能进入并写明原因                                                                                    | ⬜   |
| 6   | 分四个场景：此设备已有该空间的副本，其中有 2 项未推送修改；另一个标签页正开着该空间；设备离线；账号已被移出该空间，此设备的副本处于锁定                                                                                    | 分别尝试恢复；被移出的账号另尝试导出                                                                             | 已有副本：恢复被拒，写明恢复只能写入空的副本，并给出先导出、再从此设备移除副本的入口，移除确认写明将丢失 2 项；不提供覆盖或合并，已有副本与 ↑N 不变。另一个标签页开着：被拦下并指出该标签页。离线：恢复入口保留、停用并写明需要联网核对。已被移出：列表里该空间没有恢复入口，直达备份页地址显示无权访问页，锁定的副本不能导出                                           | ⬜   |
| 7   | 恢复完成、尚未拉取；备份里有一条已推送过的分支，云端该分支与主干在备份之后都已前进；另有一个非成员账号的有效会话                                                                                                           | 以页面里的会话绕过界面直接向命令入口发送：带着备份时云端分支头的上传命令、直接推送命令；非成员账号发送同样的命令 | 上传被服务端按陈旧上传拒绝并返回当前的分支头；直接推送与主干有同字段冲突时整笔被拒，没有冲突时主干上别人在备份之后的修改全部保留；非成员的命令全部被拒。云端没有任何版本被覆盖或删除，主干头与分支头只前进不后退                                                                                                                                                        | ⬜   |
| 8   | ADMIN-US-267 的下线已交付；现有的备份恢复浏览器用例（备份成功并下载、写入失败可重试、全新环境恢复后继续编辑、处理中互斥、损坏文件、已有数据时被拒、planning 的项目与里程碑恢复、恢复错误随语言重新翻译）                   | 以个人空间为对象在三端运行；另以账号甲导出、账号乙恢复运行一次                                                   | 逐条通过：备份写入失败时写明空间不足，可重试且原数据可继续编辑；全新环境恢复并拉取后可继续查询与编辑，刷新后数据仍在；恢复处理中不能再次选择文件或导出；项目、里程碑与它们的关联恢复后都在并可继续新建；已发生的恢复错误在切换语言后重新显示为当前语言。乙恢复甲的备份被拒并写明属于另一个账号，乙在此设备的副本与云端都没有变化                                        | ⬜   |
| 9   | 三端（Angular / React / Vue）                                                                                                                                                                                              | 以三个应用为目标运行同一份导出、恢复与对账用例，界面语言中文与英文各一遍                                         | 备份页与恢复入口的位置、文案、停用原因与 testid 一致；导出、恢复与对账的结果一致；任一端缺入口即失败                                                                                                                                                                                                                                                                    | ⬜   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据：尚未实现。交付时按 AC 编号补测试文件与复验命令，三端各有同层证据。

## 技术笔记

未带前缀的路径相对协作包源码 `rxdb-admin-template/packages/collaboration/src/`；`apps/*` 指 `rxdb-admin-template/apps/{react,angular,vue}`；以 `packages/` 开头的是仓库根路径。

**开工条件与 V9 要补的项**

- V9 今天的做法是「空间库有多条分支、已推送与未推送的修改；备份后恢复到空库，再保存、推送、拉取各一次」。本故事另需五项结论，交付前在 V9 的同一套件里补上：同一账号甲空间的归档恢复进乙空间的库，平台是否如源码所示不拒绝（决定产品清单与根版本核对是不是唯一防线）；同一空间多个标签页开着时 `backup()` 是否给出一致的快照（或被拒，拒绝时导出要先让其他标签页离开）；恢复目标与导出时装的插件集合必须相同到什么程度（版本能力、history，以及 ADMIN-US-247 交付后的全文搜索及其影子表）；恢复出来的库再次打开时 `enableIfEmpty()` 返回 `already_enabled` 且不改动任何分支；归档大小与导出时的内存占用（`apps/*/src/app/backup/backup-ops.ts` 的 `collectBackup()` 今天把整份归档收进内存再下载）。任一项不通过按 V9 的处置：本故事保持 Blocked。

**文件里有什么**

- 一个文件，两部分：平台归档原样在内，不改平台格式；另加一段产品清单。容器格式实现时定，要求带格式版本、可边读边交给 `adapter.restore()`、清单在归档之前读到。
- 产品清单：空间标识、应用标识、导出时的空间名、数据模式版本号、导出时间、导出时本机主干头，以及这个空间的本机分支记录（每条分支的名称、起点、本机分支标识、云端已确认的头、待确认的上传）。清单不含任何记录内容。
- 清单不是安全凭据：它可以被改。空间归属的最终判定在恢复之后做一次——恢复出的库里主干镜像的根版本必须等于云端该空间的根（只读投影 `public.admin_workspaces` 的 `root`）；不等即视为别的空间的归档，立刻用 ADMIN-US-234 的移除函数删掉刚恢复的副本并报「属于另一个空间」。清单用来在写入之前早拒并给出空间名。
- 归档里有什么由平台决定：全部表（业务表、版本图、分支、工作树条目、变更日志、授权快照、身份绑定）。不含：`localStorage` 里的本机记录（由清单补）、ADMIN-US-236 的修复包、已关闭的首次说明等界面偏好。

**导出**

- 入口在空间路由下的备份页（团队空间与个人空间同一个页面组件；个人空间的地址由 ADMIN-US-267 从原 `/backup` 指过来）。只要求查看权：导出的是成员已经能读到的本机副本。锁定的副本不导出（契约 C01：锁定期间不展示内容），与 ADMIN-US-234 一致。
- 在 ADMIN-US-250 的跨标签页锁内执行：读本机分支记录 → 对已连接的空间库调用本地适配器的 `backup()`。锁保证两者是同一时刻的状态，也挡住期间的保存、切换分支与拉取。平台对「备份源的存储还被其他连接持有」可以报 `target_busy`（`packages/rxdb/src/backup/backup-error.ts`）；sqlite-wasm 加 IndexedDB 下多个标签页连着同一个库时是否触发，由 V9 的补充项给结论：触发则导出前经同一通道让其他标签页先释放连接、结束后重连，用户看到的都是「进行中」。不切换分支、不存版本、不发云端命令。
- 文件未加密，含全体成员可读的主干与已拉取的分支内容。成员被移出空间后，他手里的旧文件仍然读得到当时的数据；这与「不承诺远程抹除已缓存的数据」（C01）同一边界，页面写明。

**恢复**

- 入口在 ADMIN-US-234 的「此设备上的数据」对话框：对「我是成员、此设备没有副本」的空间给出「从备份恢复…」；对已有副本的空间显示需先移除。空间内的备份页只导出并指向这个入口——进入空间路由就会开库并触发首次载入（ADMIN-US-237），副本就不再是空的。空间清单取自 237 的切换器缓存并在线刷新。
- 顺序：在线核对会话与成员关系（读一次 `admin_workspaces`）→ 读清单，核对空间、应用与格式版本 → 经其他标签页通道确认没有标签页开着该空间 → 按与 `openTeamDatabase()` 相同的步骤备好一个未连接的实例（应用的 `createTeamDatabase(scope, identity)`，装上版本能力插件与授权来源）→ `getAdapter()` 取本地适配器，`restore()` → 核对根版本 → 写回清单里的本机分支记录，把空间级本机记录标为「首次载入已完成、来自备份、尚未对账」→ 进入空间。
- 「备好未连接的实例」要从 `openTeamDatabase()` 里拆出来共用：恢复目标与平时打开的库必须装同一组插件，否则平台按结构不一致拒绝。
- 平台的拒绝直接映射成可读原因：`incompatible_archive` 且 `details.field` 为 `identity` 是另一个账号；`details.field` 为 `schemaFingerprint` 或 `constraintFingerprint` 是数据模式不一致；`corrupt_archive`、`truncated_archive` 是文件损坏或不完整；`target_not_empty` 是副本不为空，`target_busy` 是被其他连接占用，`restore_in_progress` 是已有恢复在进行；`restore_incomplete`、`cleanup_pending` 进入清理流程（`cleanupIncompleteRestore()`）。产品自己在调用平台之前先判副本是否存在与是否被其他标签页占用，平台的这几个码是第二道。错误文案在三端 `i18n/page-messages.ts` 已有一套，随控制器移进协作包的词条目录。
- 恢复之后立刻做三件事，都在放行界面之前：`refreshGrants()` 重读授权快照（归档里的快照是备份时的，可能已过期；读不到则写入口全关）；清撤销栈（`versionManager.resetSessionState()`）；全文索引（ADMIN-US-247 交付后才有）是否随归档恢复、要不要重建，以 V9 补充项的结论为准。

**闸门**

- 空间级本机记录里的「尚未对账」是唯一依据。ADMIN-US-227 的停用原因表加一个原因码（适用于推送、送审、合并到主干、更新分支），文案「先拉取一次」。第一次拉取成功结束后清除，不论它登记了多少条「需要处理」。拉取中途失败不清除。
- 闸门只在界面层。绕过界面的命令由服务端按原有规则裁决（AC#7），本故事不新增服务端命令与迁移。

**对账**

- 对账就是第一次拉取（ADMIN-US-230）加一轮分支元数据比对，不新造一条数据通路。主干：从备份时的主干头导入到云端当前头；备份时的主干头一定在云端主干的第一父链上（版本只增不删，C09），接不上说明副本与云端对不上，按 ADMIN-US-236 的归类进入「本机副本需要修复」。当前位置怎样跟上，按 C07「拉取的落地」的三行判定，与平时相同。
- 分支：读云端的分支投影，与清单里的记录逐条比对，只比元数据、只登记条目，不替用户搬动或丢弃任何修改。结果五种：云端头等于记录的已确认头，不动；云端已前进而本机没有未推送内容，按 C03 修订第 ③ 项在拉取时快进；云端已前进且本机有未推送内容，登记分叉（ADMIN-US-232）；云端已合并、已归档、已被接替，按 C09 与 ADMIN-US-235 登记去向；云端查不到（已删除，或它当时仅在此设备），前者登记条目并给出另存为新分支，后者保持「仅在此设备」。名称与状态一律取云端当前值，「仅在此设备」的分支取清单里的名称。
- 待确认的上传：清单里带着备份时未收到回执的上传。对账时先看云端分支头是否已包含那批版本：对云端分支头调用现有读取函数 `admin_commit_lineage()`（沿第一父走到主干上的版本为止），那批版本的最后一个在这条链上即视为成功并清除；未包含则转成该分支的一条「结果不确定」，按 C07 处置——回执保留期（`model.ts` 的 `receiptRetentionMs`，30 天）之内可按原幂等键确认或重试，超过后出路是重新发送与放弃，不自动重发。
- 个人空间与直接推送的空间：备份里的修改停在主干位置（没有名字的工作分支）。拉取后无冲突则自动带入，有同字段冲突则常驻提示加一键更新（C07），不需要额外规则。
- 重复拉取不重复登记：条目按「分支 × 类别」去重，沿用 232 的落盘来源。

**三端对称**

- 今天 React 的备份状态机写在页面里，Angular 与 Vue 共用 `BackupController`。本故事把导出、恢复与清理的状态机收进协作包（与框架无关），三端页面只做宿主；旧本机数据的备份页（ADMIN-US-267 保留的那一个）改用同一个控制器，行为不变。
- 备份页的导出区与「此设备上的数据」里的恢复流程是协作包的一份原生 DOM；testid 登记进 ADMIN-US-227 的契约，现有的 `backup-start`、`backup-result`、`restore-input`、`restore-result`、`restore-cleanup` 沿用。
- 用例：全新浏览器环境用新的浏览器上下文表示（`apps/react-e2e/src/account-isolation.spec.ts` 的 AC#7 已是这个做法）；云端在备份之后前进由第二个上下文完成；截断文件与中途关闭沿用 `backup-restore.spec.ts` 的手法。

## 实现文件

- `rxdb-admin-template/packages/collaboration/src/client/space-backup.ts`（新增）—— 导出、恢复、清理的状态机；产品清单的读写与校验；根版本核对；备份页导出区与恢复流程的原生 DOM
- `rxdb-admin-template/packages/collaboration/src/client/team-database.ts` —— 从 `openTeamDatabase()` 拆出「备好未连接的实例」，供打开与恢复共用
- `rxdb-admin-template/packages/collaboration/src/client/task-ledger.ts` —— 按空间导出与写回本机分支记录；空间级记录增加「来自备份、尚未对账」
- `rxdb-admin-template/packages/collaboration/src/client/team-tasks.ts` —— 第一次拉取之后的分支元数据比对与条目登记
- `rxdb-admin-template/packages/collaboration/src/client/controller.ts` —— 清单里待确认上传的确认与转换
- `rxdb-admin-template/packages/collaboration/src/client/sync-reasons.ts`（由 ADMIN-US-227 新增）—— 停用原因「先拉取一次」
- `rxdb-admin-template/packages/collaboration/src/client/device-data.ts`（由 ADMIN-US-234 新增）—— 「从备份恢复…」入口与已有副本时的提示
- `rxdb-admin-template/packages/collaboration/src/messages.ts` —— 备份页说明、恢复原因、对账提示的中英文词条
- `rxdb-admin-template/apps/react/src/app/backup/backup-ops.ts`、`rxdb-admin-template/apps/angular/src/app/backup/backup-ops.ts`、`rxdb-admin-template/apps/vue/src/app/backup/backup-ops.ts` —— 归档收集与下载并入协作包的控制器
- `rxdb-admin-template/apps/angular/src/app/backup/backup-controller.ts`、`rxdb-admin-template/apps/vue/src/app/backup/backup-controller.ts` —— 由协作包的控制器取代
- `rxdb-admin-template/apps/react/src/app/pages/backup-page.tsx`、`rxdb-admin-template/apps/angular/src/app/pages/backup-page.ts`、`rxdb-admin-template/apps/vue/src/app/pages/backup-page.vue` —— 空间内备份页的宿主
- `rxdb-admin-template/apps/react/src/app/i18n/page-messages.ts`、`rxdb-admin-template/apps/angular/src/app/i18n/page-messages.ts`、`rxdb-admin-template/apps/vue/src/app/i18n/page-messages.ts` —— 备份错误词条移交协作包后的清理
- `rxdb-admin-template/apps/react/src/app/router.tsx`、`rxdb-admin-template/apps/angular/src/app/app.routes.ts`、`rxdb-admin-template/apps/vue/src/app/router.ts` —— 空间路由下的备份页地址
- `rxdb-admin-template/packages/collaboration/src/client/team-exchange.integration.spec.ts` —— 真实库上的备份、恢复、根版本核对与五种分支比对结果
- `rxdb-admin-template/apps/react-e2e/src/backup-restore.spec.ts`、`rxdb-admin-template/apps/react-e2e/src/planning-domain.spec.ts`、`rxdb-admin-template/apps/react-e2e/src/i18n.spec.ts`、`rxdb-admin-template/apps/react-e2e/src/account-isolation.spec.ts` —— 既有备份恢复步骤改以个人空间为对象
- `rxdb-admin-template/packages/collaboration/e2e/shell/`（由 ADMIN-US-225 新增的目录）—— 恢复后对账、拒绝与绕过界面的三端用例

## References

- [同步、空间与分支体验重做：方案与实施计划](../../plans/sync-workbench-redesign-tasks.md)：平台缺口「working-tree 库的备份恢复组合验收」、可裁剪项
- [协作共享契约](../../collaboration-contract.md)：C01（锁定的副本不展示内容、不承诺远程抹除）、C03 及其修订（陈旧上传被拒、分叉的两条出路）、C06、C07（拉取的落地、待确认请求、需要处理）、C09（已合并的分支、版本只增不删）
- [决策 D-14～D-24](../../decisions.md#d-14单一数据通道)：D-14、D-15
- [ADMIN-EPIC-010](../../epics/ADMIN-EPIC-010.md)
- 前置：[ADMIN-US-267 旧本机数据搬入个人空间与工作台库下线](ADMIN-US-267-migrate-local-data-into-personal-space.md)（个人空间的备份页地址与说明；既有备份恢复用例的移交）
- 前置：[ADMIN-US-236 本机副本自检与修复](ADMIN-US-236-local-copy-self-check-repair.md)（对账时导入被拒的归类与修复）
- 相关：[ADMIN-US-226 阶段 0 技术验证与平台缺口立项](ADMIN-US-226-tech-validation-platform-gap-stories.md)（V9）、[ADMIN-US-230 顶栏显式拉取：主干落地并立即可见](ADMIN-US-230-explicit-pull-visible.md)、[ADMIN-US-232 需要处理：分叉、结果不确定与会话过期](ADMIN-US-232-needs-attention-divergence-uncertain-session.md)、[ADMIN-US-234 只在此设备的内容：退出拦截、导出与移除](ADMIN-US-234-device-only-content-protection.md)（移除副本与「此设备上的数据」）、[ADMIN-US-235 合并之后的本机落地](ADMIN-US-235-after-merge-local-landing.md)、[ADMIN-US-237 空间切换器、空间路由与上下文恢复](ADMIN-US-237-space-switcher-routes-restore.md)、[ADMIN-US-250 本机一致性保护：多标签页、切换与导入期间不写错分支、撤销边界](ADMIN-US-250-local-consistency-multi-tab-undo-boundary.md)、[ADMIN-US-266 个人空间：每个账号自带、推送即上云](ADMIN-US-266-personal-space.md)
- 旧故事：[ADMIN-US-222 本机库按账号隔离：工作台库与团队库按身份命名并绑定](ADMIN-US-222-identity-bound-local-databases.md)（AC#7 由本故事扩展到空间副本）、[ADMIN-US-003 完整客户端国际化接入](../platform/ADMIN-US-003-client-i18n.md)（AC#5）、[ADMIN-US-101 示例实体替换与元数据贯通](../domain/ADMIN-US-101-replace-sample-domain.md)（AC#3 的备份恢复步骤）
- 平台能力：[US-217 本地数据库一致性备份与恢复](../../../../requirements/stories/adapter/US-217-local-database-backup-restore.md)
- 平台能力：[US-040 恢复归档时核对身份绑定：别的身份的备份恢复不进当前身份的库，没有绑定的旧备份照常恢复](../../../../requirements/stories/core/US-040-restore-identity-binding.md)
- 相关平台能力：[US-527 工作台备份恢复闭环：失败语义与数据保留](../../../../requirements/stories/domain/US-527-admin-backup-restore.md)（现有备份页与用例的出处）、[US-306 工作树与提交操作](../../../../requirements/stories/collaboration/US-306-working-tree-commits.md)
