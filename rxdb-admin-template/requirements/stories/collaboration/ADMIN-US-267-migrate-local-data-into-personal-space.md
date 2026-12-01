---
id: ADMIN-US-267
title: 旧本机数据搬入个人空间与工作台库下线
status: Backlog
priority: Medium
epic: ADMIN-EPIC-010
created: 2026-11-29
updated: 2026-12-01
tags: [admin, space, personal, import, migration, local-first, collaboration]
dependsOn:
  [
    ADMIN-US-204,
    ADMIN-US-222,
    ADMIN-US-234,
    ADMIN-US-239,
    ADMIN-US-246,
    ADMIN-US-247,
    ADMIN-US-266,
    ADMIN-US-237,
    ADMIN-US-242,
    ADMIN-US-250
  ]
capabilities: [rxdb:US-306, rxdb:US-217, rxdb:US-040, rxdb:US-313]
---

# 用户故事：旧本机数据搬入个人空间与工作台库下线

## 作为/我想要/以便

**作为** 升级前就在用本机工作台、数据都存在这台设备上的用户
**我想要** 升级后看得到这台设备上原来的数据还在，由我决定何时把它带进个人空间，带之前先看清会带什么；带完之后原来的那份留到我确认不要为止
**以便** 升级不丢数据，也不会在我不知情时被上传；之后只用个人空间这一处，不再有两份个人数据

## 解锁条件

价值待证（根 [CONVENTIONS「价值待证」](../../../../requirements/CONVENTIONS.md#价值待证)）：产品尚未上线，还没有用户的本机工作台数据需要搬进个人空间；留在 Backlog，阶段 2 之后的试用验证点之前不排期（[计划](../../plans/sync-workbench-redesign-tasks.md#阶段-2同步中心与出错路径)）。[ADMIN-US-266](ADMIN-US-266-personal-space.md) 解锁且产品负责人确认阶段 8 开工后，本故事随之提请解锁；步骤二另以 ADMIN-US-246、ADMIN-US-247 交付为开工条件（见背景「下线的前提」）。

## 背景

- 交付阶段：阶段 8，顺序与出口见[计划](../../plans/sync-workbench-redesign-tasks.md#分阶段交付)；归属 [ADMIN-EPIC-010](../../epics/ADMIN-EPIC-010.md)。整个 Epic 需产品负责人单独确认（计划「待产品负责人确认的决策」第 4 项）：本故事要退役工作台库并重跑既有验收，未确认前不开工，工作台库与「本机数据（未同步）」保持现状。
- 承接的旧验收：ADMIN-US-222 AC#1（工作台库的定位改为个人空间库；按身份分库保留）。这一条只被接替一部分：「打开工作台并录入」改由个人空间承载（本故事 AC#7），「库名由身份派生、库记下身份」继续成立，所以旧验收对照表里记为「保留」，去向列写明被本故事接替的部分（D-23）；旧故事保持 Done 留档，接替注记在步骤二交付时加。[ADMIN-US-222](ADMIN-US-222-identity-bound-local-databases.md) 的 AC#2～#6、#8 保留；其中 AC#6 所说 222 之前的设备共用库（库名就是应用配置的 `admin-workbench` 等）仍然不打开、不迁移、不删除。本故事说的「旧本机数据」是 222 之后按账号派生的工作台库里的数据。
- 现状：外壳的全部既有页面都读工作台库。三端 `apps/{react,angular,vue}/src/app/rxdb/setup_rxdb.ts` 的 `createWorkbenchDatabase()` 在应用启动时建出实例并注入根组件：库名是 `getRxDBIdentityDatabaseName(基础名, 身份)`，注册 `entities/workbench-entities.ts` 的 `ENTITIES`（资产样例三个加 planning 夹具两个），装 history、活动索引与全文搜索，`context.userId` 是常量 `'userId'`，库级同步为 `SyncType.None`。首页、概览、实体页、搜索、命令面板与备份页（三端路由表 `router.tsx`、`app.routes.ts`、`router.ts`）都在它上面。[ADMIN-US-266](ADMIN-US-266-personal-space.md) 交付后，同一账号在一台设备上有两份互不相通的个人数据。
- 为什么只能「导入」，不能把旧库原地变成个人空间库：空间库要启用版本能力并接上云端主干。平台的 `enableIfEmpty()` 以变更日志为空判定空库，旧库有内容时返回 `not_empty`，`client/team-database.ts` 的 `openTeamDatabase()` 据此拒绝打开；即使手动启用，平台的 `importCommits()` 也只在受版本控制的业务表一行都没有时才接受以云端根为起点的版本链（`packages/rxdb-plugin-working-tree/src/working-tree/import-command.ts`）。备份文件同样搬不过去：恢复要求归档与目标的实体结构指纹相等（`packages/rxdb/src/backup/backup-manifest.ts` 的 `assertRxDBBackupCompatible()`），今天工作台库注册五个实体、空间库注册三个；即使实体对齐后恢复得进去，得到的也是一个有内容却没有启用版本能力的库，回到前面的 `not_empty`。所以旧数据只能作为普通修改写进个人空间。
- 规则依据：[共享契约的下一版规则](../../collaboration-contract.md#下一版规则) C01 修订第 ① 项（登录与进入空间都不自动导入或上传本机数据；显式发起、先预览、确认后成为当前分支的修改、不自动推送）、C08（本机数据是按身份派生的另一个库，不属于任何空间；处理过的本机数据只读，直到用户在「此设备上的数据」清除；仅本机实体留在这个库里照常读写）；[决策 D-14～D-24](../../decisions.md#d-14单一数据通道) 中的 D-15、D-17。预览、写入与超限分批复用 [ADMIN-US-239](ADMIN-US-239-first-load-offline-import-local.md) 的「从本机数据导入」，[ADMIN-US-204](ADMIN-US-204-local-context-explicit-import.md) AC#1、AC#2 的「不自动上传、预览后确认」继续成立。
- 下线的前提：工作台库今天承载的能力要先在个人空间里有着落——实体页（[ADMIN-US-238](ADMIN-US-238-team-space-entity-pages.md)）、planning 等实体进空间（[ADMIN-US-246](ADMIN-US-246-entity-space-declaration-schema-rollout.md)，它把「工作台库下线后仅本机实体放在哪里」留给本故事）、搜索与概览（[ADMIN-US-247](ADMIN-US-247-team-space-search-dashboard.md)，受平台组合验收阻塞）。因此本故事分两步交付：先搬入，246、247 都交付后再下线；247 长期 Blocked 时不下线（D-17）。备份恢复不是下线的前提：[ADMIN-US-268](ADMIN-US-268-backup-restore-cloud-reconcile.md) 标 Blocked 时，既有用例里的备份恢复断言在旧验收对照表登记为暂无承载。

## 范围边界

### In Scope

- 引导卡：此设备的本机数据里有记录时，进入个人空间出现；三个动作「预览并导入」「以后再说」「不需要」；不自动导入、不自动上传
- 预览：按实体的条数、不进个人空间因而不导入的实体与条数、同标识记录的覆盖或跳过、完整性问题；写明不搬的内容（操作历史、最近活动、原创建者与创建时间）与导入后的状态（未推送的修改）
- 导入：记录成为个人空间当前位置的未推送修改，保留记录标识与关联；超过单个版本上限自动分批并显示进度；中断后可以接着导；离线可用
- 旧数据的保留与清除：处理之后（已导入或选了不需要）旧数据在「本机数据」入口只读保留，可以导出备份；用户明确确认后才从此设备清除，清除前写明还有多少条没有导入
- 「以后再说」之后可以从账号菜单重新打开引导；空间切换器保留「本机数据」直到清除
- 下线：原工作台的地址（首页、概览、实体页、搜索、备份）指向个人空间的对应页面；此设备没有旧数据的账号不再新建工作台库；仍有旧数据的账号经切换器进入「本机数据」
- 个人空间的备份页：本故事在空间路由下注册 `/s/:空间/backup` 与侧栏「空间」组的「备份」，在功能权限表登记「备份页」一行（read，只限个人空间）；页面只有说明、「从升级前的备份恢复…」与旧数据清除之前的本机数据备份导出。扩到团队空间并加入空间副本的导出与恢复归 ADMIN-US-268
- 只持有升级前备份文件的用户（例如换了设备）：仍能把备份恢复成此设备的本机数据，再走引导卡
- 「仅本机」实体的去处：继续放在按身份派生的本机库里，应用声明了这类实体时「本机数据」入口长期保留，清除旧数据之后只承载它们
- 既有工作台用例改在个人空间上三端复验；三端应用用例改跑带命令入口的全栈基座

### Out of Scope

- 自动导入、自动上传、导入后自动推送：不做（C01、D-15）
- 把旧库原地改造成空间库、把旧库的备份文件直接恢复进个人空间：不做，平台限制见背景
- 旧库的操作历史、撤销栈与最近活动的迁移：不做，只搬记录
- ADMIN-US-222 之前的设备共用库：不打开、不迁移、不删除（222 AC#6 保留）
- 把另一台设备上的旧数据搬过来：每台设备各自处理；两台设备有同标识记录时，后导入的一台在预览里按同标识记录处置
- 把旧本机数据导入团队空间：[ADMIN-US-239](ADMIN-US-239-first-load-offline-import-local.md) 的「从本机数据导入…」，旧数据清除之前照常可用，清除之后入口不出现
- 把个人空间的数据带进团队空间（跨空间导入）：不在本轮
- 空间副本的导出、从备份恢复与云端对账，以及团队空间的备份页：[ADMIN-US-268](ADMIN-US-268-backup-restore-cloud-reconcile.md)。本故事只保证旧数据清除之前可以导出备份，并在个人空间的备份页写明「空间数据以云端为准」
- 搜索、概览与命令面板在空间里的实现：[ADMIN-US-247](ADMIN-US-247-team-space-search-dashboard.md)；哪些实体进空间：[ADMIN-US-246](ADMIN-US-246-entity-space-declaration-schema-rollout.md)
- 预览对话框、同标识比对与分批写入的机制本身：[ADMIN-US-239](ADMIN-US-239-first-load-offline-import-local.md)，本故事指定来源、目标与引导
- 「此设备上的数据」列表与移除空间副本：[ADMIN-US-234](ADMIN-US-234-device-only-content-protection.md)，本故事在其中增加「本机数据」一行的清除

### 前置的平台能力

- 已有并直接使用：工作树与版本操作（[US-306](../../../../requirements/stories/collaboration/US-306-working-tree-commits.md)）；本机库的备份与恢复（[US-217](../../../../requirements/stories/adapter/US-217-local-database-backup-restore.md)，Admin 固定的 sqlite-wasm 主线程加 IndexedDB 在支持范围内，OPFS 与 Worker 传输报不支持；恢复只写从未使用过的空库）；恢复时核对身份（[US-040](../../../../requirements/stories/core/US-040-restore-identity-binding.md)）；只读实例 `RxDBOptions.readOnly` 与适配器的 `dropStorage()`（[US-313](../../../../requirements/stories/collaboration/US-313-read-only-checkout.md)），三端 `EntityList` 已按 `rxdb.readOnly` 收起写入口。
- 缺口「超限拆分」：单个版本的上限是协作包自己的两条限制（`records.ts` 的 `maxChanges` 10000 项、`commit.ts` 的 `requestBodyLimit` 单个请求体 4 MiB），不是平台限制；平台缺的是选择性提交，存版本作用于整棵工作树（根 epic-006 把选择性提交列为非目标，立项只立「超限拆分」）。超限导入不存版本，只按批写进工作树（做法在 ADMIN-US-239），超限的部分在推送时分批（ADMIN-US-261）。
- 缺口「适配器 dropStorage 登记为受支持的移除入口」：在根需求登记前仍调用该入口；若被撤，清除保持未交付，不自写按库名删除。
- 缺口「EntityList 外部只读入参、撤销开关与行装饰位」：只影响声明了「仅本机」实体的应用配置。实例级只读会把仅本机实体一起挡住，三端 EntityList 也只认「只读实例」与「授权未知」两种停写原因，没有按实体只读的入参；平台交付前按计划的替代做法处理，见技术笔记「只读保留与清除」。
- 缺口「不建库判断本机库是否存在」（非阻塞，由 ADMIN-US-226 在根需求立项）：平台交付前连接一次、为空再删，见技术笔记「旧数据的状态与探测」。

## 验收标准

| #   | 前置条件                                                                                                                                                                                         | 操作                                                                                                                                                                                                                                         | 预期结果                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | 状态 |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| 1   | 在线；账号甲的个人空间已可用；甲在此设备的本机数据里有升级前录入的记录；账号乙的本机数据里没有记录                                                                                               | 甲进入个人空间；不点引导卡上的任何动作，刷新页面，断网再恢复，在个人空间新增一条记录并推送；乙进入自己的个人空间                                                                                                                             | 甲看到引导卡：写明此设备有多少条升级前的本机数据、它们不会自动上传，并给出「预览并导入」「以后再说」「不需要」三个动作；引导卡不遮挡实体页与同步组，读屏可读。全程个人空间里没有出现本机数据的记录，推送只带走新增的那一条，命令入口没有收到本机数据的内容；本机数据照常可用。乙不出现引导卡                                                                                                                                                                                                                                                                                                                                                        | ⬜   |
| 2   | 甲的本机数据里有三类记录：进个人空间的实体的记录、与个人空间当前数据同标识的记录、不进个人空间的实体的记录；其中一条不满足完整性检查                                                             | 点「预览并导入」，查看预览；先取消，再打开                                                                                                                                                                                                   | 预览按实体列出将导入的条数；列出不进个人空间因而不导入的实体与条数；逐条列出同标识的记录并让我选覆盖或跳过，不选不能确认；列出完整性问题并写明不处理的话推送会被拦下；写明只搬记录本身，操作历史与最近活动不搬，创建者与创建时间会记为当前账号与导入时刻；写明导入后是未推送的修改、不会自动上传。取消后个人空间的 ↑N、本机数据与引导卡都没有变化                                                                                                                                                                                                                                                                                                   | ⬜   |
| 3   | 同第 2 条；在线与离线各一次，离线时此设备已载入过个人空间                                                                                                                                        | 确认导入；之后在线点「推送」并确认；另一台设备同账号拉取                                                                                                                                                                                     | 确认后记录出现在个人空间的实体页，记录标识与关联保持不变，创建者是当前账号；它们是未推送的修改，↑N 的增量等于预览写明的条数；导入过程没有发出云端请求，主干与另一台设备的 ↓N 不变；本机数据里的原记录没有被改动或删除。推送成功后另一台设备拉取可见。离线时同样可以导入，推送停用并写明离线，联网后不自动推送                                                                                                                                                                                                                                                                                                                                       | ⬜   |
| 4   | 分三个场景：可导入的记录超过单个版本的上限（协作包的 10000 项或单个请求体 4 MiB）；同样的数据量，导入中途关闭页面；个人空间的剩余配额不足以容纳这批记录                                          | 确认导入；关闭页面的那次重新进入个人空间并继续；第一个场景导入完成后在线点推送，选分批推送并确认，上传途中断网，联网后点重试；另一台设备随后拉取                                                                                             | 预览写明将分几批写入、导入的修改可以用「放弃修改」整体撤回；条数超过直接推送单次上限时写明推送会分几次；导入期间显示当前是第几批、共几批与已导入的条数。中途关闭后再进入，引导卡写明已导入与剩余的条数，继续只补剩余的记录，不产生重复记录；完成后 ↑N 等于导入的记录数，没有自动推送。推送走 [ADMIN-US-261](ADMIN-US-261-direct-push-to-main.md) 的分批：期间芯片写明尚未进入主干的总项数与其中已上传的项数，断网后重试不重复上传已上传的批次；全部上传后进入主干，主干只多出 1 个版本，↑N 归零，另一台设备拉取后能看到全部导入的记录。配额不足的那次，预览写明当前用量、配额、推送会被拒，以及个人空间的上限由部署者设置；仍可导入，修改留在此设备 | ⬜   |
| 5   | 分两个账号：甲已完成导入，本机数据里还有 3 条因选了跳过而没有导入的记录；丙在引导卡上选了「不需要」。同一浏览器另一个标签页开着本机数据                                                          | 查看空间切换器与本机数据的页面；在界面上与绕过界面各尝试一次向本机数据写入；在本机数据的备份页导出；在「此设备上的数据」对本机数据点清除，先取消再确认                                                                                       | 引导卡消失；切换器仍有「本机数据」，标明已处理、只读；实体页没有新增、编辑、删除入口，页面顶部常驻写明这些数据已处理、只读保留，要修改请到个人空间，并给出进入个人空间的入口；绕过界面调用写入口被本机拒绝，记录不变；备份页可以导出备份。清除的确认框写明将从此设备永久删除的记录条数、其中没有导入个人空间的条数（甲是 3 条，丙是全部）、清除不影响个人空间与云端、将离开本机数据的其他标签页数（1 个），并可先导出备份；取消后零变化。确认后另一个标签页先离开本机数据并写明原因，随后本机数据从此设备删除，切换器不再有「本机数据」，个人空间的数据与 ↑N 不变。删除失败时提示清除未完成，数据与入口保持原样、可重试                             | ⬜   |
| 6   | 甲的本机数据里有记录，尚未处理；甲在同一浏览器开着两个标签页，都在个人空间                                                                                                                       | 在一个标签页选「以后再说」；之后在本机数据新增一条记录；从账号菜单重新打开引导并预览；两个标签页同时确认导入                                                                                                                                 | 选「以后再说」后两个标签页的引导卡都收起，本机数据照常可读写，切换器保留「本机数据（未同步）」；账号菜单里有「搬入本机数据…」并显示待处理的条数；重新打开后的预览包含新增的那条记录。两个标签页同时确认时只有一个执行导入，另一个显示进行中并在完成后不刷新即更新，没有重复写入                                                                                                                                                                                                                                                                                                                                                                     | ⬜   |
| 7   | 下线已交付，默认应用配置；三种账号：此设备上从没有过本机数据的账号、本机数据尚未处理的账号、已清除本机数据的账号                                                                                 | 各自在线打开原工作台的地址（首页、概览、一个实体页、搜索、备份）并在实体页录入一条记录；第一种账号另在离线时打开原实体页地址，此设备载入过个人空间与没有载入过各一次；第二种账号在此设备从没有载入过个人空间，离线首次打开应用与原实体页地址 | 三种账号打开原地址都进入个人空间的对应页面，地址变为空间地址；录入的记录进入个人空间并计入 ↑N，个人空间库按身份、空间与应用派生并记下该账号的身份。第一种与第三种账号在此设备没有工作台库，切换器没有「本机数据」；尚未处理的账号只能从切换器进入「本机数据（未同步）」，引导卡仍在。离线时，载入过则原地址可打开并可编辑；没有载入过显示首次使用个人空间需要联网，不空白、不报错。第二种账号离线时同样看到需要联网的说明，同页给出「本机数据（未同步）」的入口，进入后原来的数据可读可编辑，与升级前相同                                                                                                                                           | ⬜   |
| 8   | 下线已交付；账号甲在此设备没有本机数据，持有一份自己升级前导出的本机数据备份，另有账号乙的同类备份；甲另是一个团队空间的成员；另有一份声明了一个「仅本机」实体的应用配置，账号丙在其下已完成导入 | 甲查看个人空间与团队空间的侧栏，从个人空间侧栏的「备份」进入备份页，点「从升级前的备份恢复…」，先选乙的备份，再选自己的；丙在「本机数据」里录入该实体的一条记录，再查看其余实体，然后清除旧数据                                              | 个人空间侧栏「空间」组有「备份」，地址为该空间路由下的 backup，页面写明空间数据以云端为准；ADMIN-US-268 交付之前团队空间的侧栏没有「备份」。乙的备份被拒并写明属于另一个账号，此设备仍没有本机数据。甲的备份被恢复为此设备的本机数据：切换器出现「本机数据（未同步）」，进入个人空间时出现引导卡，记录不直接进入个人空间，↑N 不变。丙的配置下切换器长期保留「本机数据」：该实体可读写，其余实体只读并写明已处理；该实体的记录不出现在预览与个人空间里；清除只删其余实体的记录，该实体的记录与「本机数据」入口仍在                                                                                                                                   | ⬜   |
| 9   | 三端（Angular / React / Vue）；下线已交付；ADMIN-US-002、ADMIN-US-003、ADMIN-US-101、ADMIN-US-102 现有的浏览器用例与 ADMIN-US-222 的换账号隔离用例已改在带命令入口的全栈基座上                   | 以三个应用为目标运行同一份搬入与下线用例（界面语言中文与英文各一遍），以及以个人空间为数据面的上述既有用例；运行需求门禁                                                                                                                     | 搬入与下线用例：引导卡、预览、分批进度、只读说明与清除确认的文案、出现时机与 testid 一致，原地址在三端落到相同的个人空间页面，任一端缺入口即失败。既有用例：导航与实体可见性、录入与校验、关联选择与筛选、列设置与排序分组、刷新后数据仍在、搜索与命令面板、概览统计卡、语言切换、自定义页面与偏好、换账号隔离在三端逐条通过，断言不变，只换地址与定位；三类断言不在此列，已在旧验收对照表里逐行登记去向：首页的两个入口（首页下线）、概览的最近活动（空间概览不提供，见 ADMIN-US-247）、备份恢复（由 ADMIN-US-268 在个人空间上复验，268 标 Blocked 时登记为暂无承载）。ADMIN-US-001、ADMIN-US-004 的需求门禁照常通过                               | ⬜   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据：尚未实现。交付时按 AC 编号补测试文件与复验命令，三端各有同层证据。

## 交付阶段

1. 步骤一，搬入：引导卡、预览、导入、只读保留、清除与账号菜单入口。对应 AC#1～AC#6 与 AC#9 里的搬入用例。依赖 ADMIN-US-266、ADMIN-US-239、ADMIN-US-234（清除用它的移除入口）与 ADMIN-US-250（导入在它的独占段里执行，并在它的占用表加「搬入本机数据」一行）。这一步之后原工作台的地址与菜单不变，空间切换器里同时有「个人空间」与「本机数据」。
2. 步骤二，下线：原地址指向个人空间、没有旧数据的账号不再新建工作台库、个人空间备份页的注册与升级前备份的恢复入口、「仅本机」实体、既有用例复验与用例基座切换。对应 AC#7、AC#8 与 AC#9 里的下线用例和既有用例。开工条件：[ADMIN-US-246](ADMIN-US-246-entity-space-declaration-schema-rollout.md) 已交付（planning 夹具已声明进空间或仅本机）；[ADMIN-US-247](ADMIN-US-247-team-space-search-dashboard.md) 已交付。247 长期 Blocked 时本步骤不执行（D-17）：下线会让个人数据失去搜索与概览，工作台库与「本机数据」入口保持步骤一之后的样子。ADMIN-US-268 不是开工条件。故事在步骤二之后才能标 Done。

## 技术笔记

未带前缀的路径相对协作包源码 `rxdb-admin-template/packages/collaboration/src/`；以 `apps/`、`packages/`、`rxdb-admin-template/` 开头的是仓库根路径，其中 `apps/*` 指 `rxdb-admin-template/apps/{react,angular,vue}`。

**旧数据的状态与探测**

- 状态按账号记在此设备的 `localStorage`（按用户分键，存法同 `client/task-ledger.ts` 的 `TaskLedger`）：未处理、以后再说、导入中（已完成的批次与条数）、已导入、不需要、已清除。它只决定界面，不是数据来源；丢了可以从旧库重新数出来。跨标签页用 `storage` 事件同步；导入期间的占用另走 ADMIN-US-250 的独占段（见「写入与分批」）。
- 步骤一期间工作台库仍随外壳打开，引导卡在进入个人空间时对已连接的工作台库逐实体计数，只数进个人空间的实体。
- 步骤二之后工作台库不再随外壳打开，没有状态记录的设备要探测一次。平台没有不建库的存在性判断（适配器只有 `dropStorage()` 与 `canDropStorage()`）。做法：连接一次并计数，为空就断开并 `dropStorage()`，结果记进状态。副作用是全新账号在此设备会短暂建出一个空库再删掉；AC#7「没有工作台库」在探测结束后断言。计划的缺口表已登记「不建库判断本机库是否存在」（非阻塞），平台交付后改用它。

**读取与预览（复用 ADMIN-US-239）**

- 读取沿用 `client/import-anonymous.ts` 的读取函数（239 改名并让它同时返回被跳过的实体与条数）：入参是工作台库、`ENTITIES` 与个人空间的数据模式清单。它只读清单里的实体与记录字段；系统字段（创建者、创建时间等，`schema.ts` 的 `system`）不读，所以导入后这些字段由个人空间库按真实账号与当时时间写入，工作台库里的 `'userId'` 常量（`ANONYMOUS_LOCAL_USER_ID`）不带过来。预览必须写明这一点（AC#2）。
- 比对对象是个人空间库的当前位置，含未推送的修改（239 的做法），离线可用。完整性检查沿用 `checks.ts` 的 `checkRecords()`。个人空间是直接推送：检查不通过会让整笔推送被拒（契约 C10），所以预览里把完整性问题写成「不处理推送会被拦下」，仍不拦确认。
- 预览对话框沿用 `client/workspace-view.ts` 的 `importPreview()`（239 重写后的版本），本故事只加三段说明文字：不搬的内容、推送会分几次、配额提示。在线时读 ADMIN-US-248 的用量与配额（工作区投影）估算；离线时不显示配额提示。

**写入与分批**

- 写入走 `client/controller.ts` 的 `importRecords()`（239 改造后写进当前位置，经 `TeamDatabase.writeRecords()`）。个人空间里本人有合并权，位置显示为「主干」，修改记为尚未进入主干（C09、C10），↑N 按记录计。
- 超过单个版本上限（`records.ts` 的 `maxChanges` 10000 项、`commit.ts` 的 `requestBodyLimit` 4 MiB）时用 239 的切批函数逐批写进工作树，不存版本。直接推送的单次上限默认 5000 条，取值以 ADMIN-US-226 V6 的结论为准（C10），小于单个版本上限：超过 5000 条的导入在推送时走 [ADMIN-US-261](ADMIN-US-261-direct-push-to-main.md) 的分批推送与「已上传、尚未进入主干」，预览据此写明推送会分几次。
- 导入的修改与手工修改都在工作树里，「放弃修改」对它们一并有效（239），停在主干位置导入时同样可以整体撤回；不另做「撤回导入」命令。
- 导入全程在 ADMIN-US-250 的独占段里进行，动作名「搬入本机数据」（250 的占用表要加这一行）：共用主工作树的其他标签页显示遮罩并写明正在搬入，结束后不刷新即更新；另一个标签页同时确认时拿不到锁，按停用原因 `running` 拒绝并写明另一个标签页正在搬入（AC#6）。完成后清撤销栈。ADMIN-US-226 的 V7 通过时清撤销栈即生效，导入之前的步骤不能再撤销；V7 不通过时，三端 EntityList 没有撤销开关，在平台交付撤销开关（缺口「EntityList 外部只读入参、撤销开关与行装饰位」）之前，导入之后的撤销按 ADMIN-US-250 AC#11（刷新之后的撤销边界）的保留处理，本故事不断言。记录标识稳定，再次导入时与当前内容完全相同的记录不写入（239），状态里的批次只用来显示进度。
- 个人空间的授权快照从未取到过时（此设备从未在线进入过个人空间）写入口全关，引导卡的导入动作停用并写明需要先联网进入一次。
- 额外工作树（ADMIN-US-260）：搬入写进主工作树的当前位置并占独占段，而工作树标签页不发 `begin`（C11）。工作树标签页里不出现引导卡，账号菜单的「搬入本机数据…」保留、停用并写明回主工作树搬入，带 ADMIN-US-227 的 `worktree-goto-main` 链接。

**只读保留与清除**

- 处理之后的工作台库以 `RxDBOptions.readOnly: true` 打开：公开写入口抛 `RxDBReadOnlyError`，三端 `EntityList` 按 `rxdb.readOnly` 收起新增、编辑、删除。`createWorkbenchDatabase()` 增加只读入参，由状态决定。EntityList 自带的停写说明是平台词条 `list.writeBlocked.readOnly`（「只读实例：不能新增、编辑或删除」），不说明原因也不给出路；本机数据子树的布局顶部另加一条常驻说明：已导入或已选「不需要」、只读保留到清除为止、要修改请到个人空间，带进入个人空间与清除两个入口（AC#5）。
- 先核对（本故事第一条用例，真实库）：只读实例上搜索插件与活动索引的装载是否被只读拦下；`adapter.backup()` 在只读实例上是否可用。装载被拦下时，只读保留期的本机数据不装搜索与活动索引，只留实体页与备份页。
- 备份沿用现有备份页与 `apps/*/src/app/backup/backup-ops.ts`，归档仍绑定本账号（ADMIN-US-222 AC#7）。
- 清除走 ADMIN-US-234 交出的「断开并移除工作台库」入口（`setup_rxdb.ts`：先断开再对本地适配器调用 `dropStorage()`），顺序与失败处理同 234 移除空间副本：询问开着本机数据的标签页、确认、其他标签页先离开、本页断开、删除成功后才改状态。入口放在 234 的「此设备上的数据」里「本机数据」一行，与只读保留期本机数据页的页眉。
- 本机数据的页面今天不加载内核，不应答 234 按账号派生的询问通道（234 技术笔记「拦不住的两条路径」）。本故事给本机数据的页面加一个不依赖内核的轻量应答：回执是否开着本机数据、有没有未保存输入。确认框据此写明将离开本机数据的标签页数，任一有未保存输入即拦下并指出（C07 显式边界的例外按同一做法：确认框写明受影响的标签页数）；确认后经同一通道请它们断开工作台库、转到个人空间并写明原因，全部回执或等待超时后本页才断开并删除。删除被占用而失败时按 AC#5 的失败处理。
- 应用声明了「仅本机」实体（ADMIN-US-246）时不能用实例级只读：它会把仅本机实体一起挡住，而三端 EntityList 没有按实体只读的入参（计划缺口「EntityList 外部只读入参、撤销开关与行装饰位」）。平台交付前按该缺口的替代做法：库照常可写打开，已处理的进空间实体的实体页加遮罩并写明已处理、只读，本机数据子树的写入函数对这些实体拒绝写入；仅本机实体照常读写（AC#8）。这种配置下绕过界面直接调用 RxDB 写入口挡不住，属界面层（C08），本机库不是安全边界。
- 同一配置下清除不删库：在旧库里逐实体删除已进空间实体的记录，仅本机实体的记录不动。默认模板在 246 之后没有这类实体，走删库。

**下线**

- 路由：三端路由表把首页、`/dashboard`、`/entities/:namespace/:name`、`/search`、`/backup` 改为重定向到个人空间子树里的对应地址（ADMIN-US-237 的空间路由）。其中 `/backup` 的目标 `/s/:空间/backup` 由本故事注册（见下文「个人空间的备份页」），`/dashboard`、`/search` 的目标由 ADMIN-US-247 注册。个人空间的标识取自 237 的切换器缓存；没有缓存且离线时落到 ADMIN-US-266 的「首次使用需要联网」说明页。此设备还有未处理的旧数据时，这一页同时给出「本机数据（未同步）」的入口：个人空间第一次载入完成之前，旧数据始终可读可编辑，下线不会让升级用户在离线首启时两边都用不了（AC#7）。本机数据的页面搬到单独的子树（前缀实现时定），懒加载；子树守卫：此设备没有旧数据、应用也没有「仅本机」实体时重定向到个人空间。ADMIN-US-237 里切换器「本机数据（未同步）」没有上次地址时落到 `/`，下线后改为本机数据子树的首页。
- 根上的库：今天 React 在 `app.tsx` 顶层、Angular 在 `main.ts`、Vue 在 `App.vue` 调用 `setup_rxdb()` 并注入。下线后根上不再注入工作台库，本机数据子树自己提供（与 237 在空间子树里换库同一手法）。命令面板的记录来源（`shell/record-search.ts`）与菜单计数徽标不再绑工作台库，个人空间里用 247 的空间版本。
- 身份跟随：登录门禁 `shell/auth-gate.ts` 与三端根组件今天拿工作台库的 `config.identity.subject` 与会话比对来发现换号（ADMIN-US-222）。根上没有工作台库之后改为与内核持有的身份比对，222 AC#4 的行为不变。
- 菜单：`shell/workbench-menu.*` 的 `buildWorkbenchMenu()` 只用于本机数据子树；个人空间用 237 的空间菜单。首页 `pages/start-page.*` 下线，它的「打开工作台」并入默认落点，「从备份恢复」并入备份页。
- 个人空间的备份页由本故事注册，步骤二交付：在 ADMIN-US-237 的空间路由清单（`client/space-directory.ts`）加 `backup` 段，菜单分组为「空间」，三端路由表从清单生成并各挂现有的备份页组件作宿主（`pages/backup-page.*`）；在 ADMIN-US-242 的功能权限表（`space-features.ts`）登记「备份页」一行：所需权限 read，适用空间只限个人空间，无权时同「浏览」一行（C08）。242 的适用空间一列今天只有「全部」与「只限团队空间」两种取值，本故事给它和判定函数加第三种取值「只限个人空间」，契约测试随之覆盖。团队空间里侧栏没有「备份」，直达地址按适用空间不符处理（ADMIN-US-242）。ADMIN-US-268 交付时把这一行的适用空间改为全部、改称「备份页与导出备份」，并加入空间副本的导出；268 因 V9 标 Blocked 时，这一页在个人空间照常存在。
- 个人空间的备份页（ADMIN-US-268 交付之前）只有三样：一段说明（空间数据以云端为准，未推送的修改只在此设备，可在同步中心导出修改清单）、「从升级前的备份恢复…」、旧数据清除之前的「导出本机数据备份」。恢复升级前的备份走现有流程：对未连接的工作台库调用 `adapter.restore()`，成功后状态记为未处理，引导卡出现。归档的实体结构与当前应用不一致时平台报 `incompatible_archive`，页面给出可读原因。
- 离线：ADMIN-US-237 起原工作台地址（本机数据的路由）已在离线外壳的导航应答范围内，在线打开过的页面离线冷启动可用；下线后这些地址重定向到个人空间的空间路由，同样在离线外壳的范围内，个人空间完成首次载入后离线冷启动可用（AC#7）。
- 文档：应用 README「这是单人、本地优先的 Web 应用」一段、产品 README 的运行说明与部署手册的最小部署面随之改写——下线后模板必须部署协作迁移与命令入口才能使用（计划「风险」）。升级说明写明「先导入再升级」：实体结构变化（ADMIN-US-246）之后，升级前的备份恢复时被平台以 `incompatible_archive` 拒绝，本轮不保留旧版实体集的恢复通道（计划「待产品负责人确认的决策」的「个人空间与备份」组）。

**用例**

- 基座：模拟认证服务 `apps/react-e2e/auth/e2e-auth-server.mjs` 对只读投影一律返回空、没有命令入口，撑不起个人空间。`apps/react-e2e/src/` 的用例文件改跑 ADMIN-US-225 的全栈基座，三个应用用例项目照旧指向同一目录（`apps/angular-e2e/e2e.config.ts`、`apps/vue-e2e/e2e.config.ts`）。D-10 第 5 条「三端 app e2e 没有协作后端」在步骤二交付时随之修订。
- 复验范围：`workbench.spec.ts`、`list-view.spec.ts`、`entity-table-layout.spec.ts`、`planning-domain.spec.ts`、`dashboard.spec.ts`、`i18n.spec.ts`、`admin-shell.spec.ts`、两份无障碍用例与 `account-isolation.spec.ts` 逐条改定位。三类断言按 AC#9 登记去向：`workbench.spec.ts` 与 `dashboard.spec.ts` 里首页入口的断言、`dashboard.spec.ts` 的最近活动两条、`backup-restore.spec.ts` 全部与 `planning-domain.spec.ts`、`i18n.spec.ts` 里的备份恢复步骤。
- 搬入用例需要「升级前的本机数据」：由用例直接向工作台库写入记录，不经界面；AC#4 的万条记录同样直接写入。两设备用两个互不共享存储的浏览器上下文表示。

**三端对称**

- 引导卡、清除确认、账号菜单入口在协作包里用一份原生 DOM 实现，挂在三端同一位置（引导卡在 ADMIN-US-238 的实体页上下文区，账号菜单入口随 `mountAccount()`）；预览沿用 239 的对话框。三端各自只做三件事：向内核登记读取工作台库的函数（今天在 `pages/collaboration-page.*` 里以 `importAnonymous` 传入）、`createWorkbenchDatabase()` 的只读入参、路由表的重定向与本机数据子树。testid（建议，登记进 ADMIN-US-227 的契约）：引导卡 `local-data-card`（带 `data-state`，取值同上文的状态）与三个动作 `local-data-import`、`local-data-later`、`local-data-dismiss`；只读保留期的常驻说明 `local-data-readonly`；清除确认 `local-data-clear-confirm`（带 `data-unimported`、`data-tabs`）；账号菜单入口 `account-local-data-migrate`（带 `data-pending`）。预览与分批进度沿用 239 的标识。文案进 `messages.ts` 的词条目录。
- 不新增服务端命令，不新增迁移。

## 实现文件

- `rxdb-admin-template/packages/collaboration/src/client/local-data-migration.ts`（新增）—— 旧数据状态、探测、引导卡、只读保留期的常驻说明与清除确认的原生 DOM、续做；本机数据页面对按账号询问通道的轻量应答
- `rxdb-admin-template/packages/collaboration/src/client/import-anonymous.ts` —— 读取函数供搬入复用（改名与返回被跳过的实体由 ADMIN-US-239 完成）
- `rxdb-admin-template/packages/collaboration/src/client/workspace-view.ts` —— `importPreview()` 增加不搬的内容、推送次数与配额三段说明
- `rxdb-admin-template/packages/collaboration/src/client/controller.ts` —— 搬入的入口、导入中状态的记录与续做
- `rxdb-admin-template/packages/collaboration/src/client/account-menu.ts` —— 「搬入本机数据…」入口与待处理条数
- `rxdb-admin-template/packages/collaboration/src/client/device-data.ts`（由 ADMIN-US-234 新增）—— 「本机数据」一行的清除
- `rxdb-admin-template/packages/collaboration/src/messages.ts` —— 引导卡、预览说明、只读说明、清除确认的中英文词条
- `rxdb-admin-template/apps/react/src/app/rxdb/setup_rxdb.ts`、`rxdb-admin-template/apps/angular/src/app/rxdb/setup_rxdb.ts`、`rxdb-admin-template/apps/vue/src/app/rxdb/setup_rxdb.ts` —— `createWorkbenchDatabase()` 的只读入参；下线后不再随根组件创建
- `rxdb-admin-template/apps/react/src/app/router.tsx`、`rxdb-admin-template/apps/angular/src/app/app.routes.ts`、`rxdb-admin-template/apps/vue/src/app/router.ts` —— 原地址重定向到个人空间；空间路由下的备份页 `/s/:空间/backup` 挂备份页宿主；本机数据子树
- `rxdb-admin-template/packages/collaboration/src/client/space-directory.ts`（由 ADMIN-US-237 新增）—— 空间路由清单加 `backup` 段，菜单分组为「空间」
- `rxdb-admin-template/packages/collaboration/src/space-features.ts`（由 ADMIN-US-242 新增）—— 登记「备份页」一行（read，只限个人空间）；适用空间增加「只限个人空间」取值
- `rxdb-admin-template/packages/collaboration/src/server/space-features.contract.spec.ts`（由 ADMIN-US-242 新增）—— 「只限个人空间」的判定与菜单集合
- `rxdb-admin-template/apps/react/src/app/app.tsx`、`rxdb-admin-template/apps/angular/src/main.ts`、`rxdb-admin-template/apps/angular/src/app/app.ts`、`rxdb-admin-template/apps/vue/src/app/App.vue`、`rxdb-admin-template/apps/vue/src/app/app-layout.vue` —— 根上不再注入工作台库；换号判定改读内核身份
- `rxdb-admin-template/apps/react/src/app/shell/auth-gate.ts`、`rxdb-admin-template/apps/angular/src/app/shell/auth-gate.ts`、`rxdb-admin-template/apps/vue/src/app/shell/auth-gate.ts` —— 身份比对不再依赖工作台库
- `rxdb-admin-template/apps/react/src/app/pages/start-page.tsx`、`rxdb-admin-template/apps/angular/src/app/pages/start-page.ts`、`rxdb-admin-template/apps/vue/src/app/pages/start-page.vue` —— 下线
- `rxdb-admin-template/apps/react/src/app/pages/backup-page.tsx`、`rxdb-admin-template/apps/angular/src/app/pages/backup-page.ts`、`rxdb-admin-template/apps/vue/src/app/pages/backup-page.vue` —— 个人空间下的说明、从升级前的备份恢复、旧数据备份导出
- `rxdb-admin-template/apps/react/src/app/shell/workbench-menu.tsx`、`rxdb-admin-template/apps/angular/src/app/shell/workbench-menu.ts`、`rxdb-admin-template/apps/vue/src/app/shell/workbench-menu.ts` —— 只服务本机数据子树
- `rxdb-admin-template/apps/react/src/app/pages/collaboration-page.tsx`、`rxdb-admin-template/apps/angular/src/app/pages/collaboration-page.ts`、`rxdb-admin-template/apps/vue/src/app/pages/collaboration-page.vue` —— 读取工作台库的函数改向内核登记（文件若已由 ADMIN-US-237 移除，则在其接替位置登记）
- `rxdb-admin-template/apps/react-e2e/src/` —— 既有用例改定位并改跑全栈基座；新增搬入与下线用例
- `rxdb-admin-template/apps/react-e2e/playwright.config.ts`、`rxdb-admin-template/apps/angular-e2e/e2e.config.ts`、`rxdb-admin-template/apps/vue-e2e/e2e.config.ts` —— 用例项目接到一次性栈
- `rxdb-admin-template/apps/react/README.md`、`rxdb-admin-template/README.md`、`rxdb-admin-template/deploy/README.md` —— 个人数据的去向、最小部署面、搬入步骤

## References

- [同步、空间与分支体验重做：方案与实施计划](../../plans/sync-workbench-redesign-tasks.md)：待确认决策第 4 项、阶段 8、平台缺口「超限拆分」「适配器 dropStorage 登记为受支持的移除入口」「EntityList 外部只读入参、撤销开关与行装饰位」「不建库判断本机库是否存在」、风险「阶段 8 退役工作台库是一次集中切换」
- [协作共享契约](../../collaboration-contract.md)：C01 修订第 ① 项、C07（显式边界）、C08「本机库与空间上下文」、C10（直接推送的单次上限与配额）
- [决策 D-14～D-24](../../decisions.md#d-14单一数据通道)：D-15、D-17、D-23；D-03（数据库名与偏好前缀）、D-10 第 5 条（应用用例的认证服务）
- [ADMIN-EPIC-010](../../epics/ADMIN-EPIC-010.md)
- 前置：[ADMIN-US-266 个人空间：每个账号自带、推送即上云](ADMIN-US-266-personal-space.md)
- 前置：[ADMIN-US-204 本地数据上下文隔离与显式导入](ADMIN-US-204-local-context-explicit-import.md)（不自动上传、预览后确认）
- 前置：[ADMIN-US-222 本机库按账号隔离：工作台库与团队库按身份命名并绑定](ADMIN-US-222-identity-bound-local-databases.md)（AC#1 由本故事接替；AC#6 的设备共用库不受影响）
- 前置：[ADMIN-US-239 首次载入、离线浏览与从本机数据导入](ADMIN-US-239-first-load-offline-import-local.md)（预览、写入与超限分批）
- 前置：[ADMIN-US-234 只在此设备的内容：退出拦截、导出与移除](ADMIN-US-234-device-only-content-protection.md)（移除工作台库的入口、「此设备上的数据」与按账号询问通道）
- 下线的开工条件（前置）：[ADMIN-US-246 实体接入空间：声明、启动期校验与数据模式升级](ADMIN-US-246-entity-space-declaration-schema-rollout.md)、[ADMIN-US-247 团队空间的搜索、概览与命令面板](ADMIN-US-247-team-space-search-dashboard.md)
- 前置：[ADMIN-US-250 本机一致性保护：多标签页、切换与导入期间不写错分支、撤销边界](ADMIN-US-250-local-consistency-multi-tab-undo-boundary.md)（独占段与占用表，步骤一）、[ADMIN-US-237 空间切换器、空间路由与上下文恢复](ADMIN-US-237-space-switcher-routes-restore.md)（空间路由清单，步骤二加 `backup` 段）、[ADMIN-US-242 按角色显隐：菜单、路由、顶栏与页面入口同一口径](ADMIN-US-242-role-based-visibility.md)（功能权限表与契约测试，步骤二登记「备份页」一行）
- 相关：[ADMIN-US-253 分支管理：列表、改名、归档、恢复与删除](ADMIN-US-253-branch-management.md)（超限导入进新分支后可整体删除）、[ADMIN-US-226 阶段 0 技术验证与平台缺口立项](ADMIN-US-226-tech-validation-platform-gap-stories.md)（V6 的单次上限、V7 的撤销边界、V8 的搜索结论、缺口立项）、[ADMIN-US-227 同步工作台内核、三端同名绑定与顶栏同步组](ADMIN-US-227-sync-workbench-kernel-bindings-header.md)（停用原因与 testid 契约）、[ADMIN-US-260 工作树：为另一条分支开独立编辑位并集中管理](ADMIN-US-260-worktree-parallel-editing-management.md)、[ADMIN-US-238 团队空间的实体页](ADMIN-US-238-team-space-entity-pages.md)、[ADMIN-US-248 空间规模、配额与保留](ADMIN-US-248-space-scale-quota-retention.md)、[ADMIN-US-261 直接推送到主干](ADMIN-US-261-direct-push-to-main.md)、[ADMIN-US-225 三端全栈验收基座、角色预置账号与旧验收证据连续性](ADMIN-US-225-fullstack-acceptance-base-evidence-continuity.md)（全栈基座）、[ADMIN-US-269 旧 AC 连续性对照表与证据入口校验](ADMIN-US-269-ac-continuity-table-evidence-check.md)（旧验收对照表）
- 后续：[ADMIN-US-268 备份恢复与云端对账](ADMIN-US-268-backup-restore-cloud-reconcile.md)（把本故事注册的备份页扩到团队空间；备份恢复用例在个人空间上的复验）
- 复验的旧故事：[ADMIN-US-001 应用需求管理与结构门禁](../platform/ADMIN-US-001-application-requirements.md)、[ADMIN-US-002 应用标识与存储配置](../platform/ADMIN-US-002-application-configuration.md)、[ADMIN-US-003 完整客户端国际化接入](../platform/ADMIN-US-003-client-i18n.md)、[ADMIN-US-004 三端共用产品根需求与统一门禁](../platform/ADMIN-US-004-product-requirements.md)、[ADMIN-US-101 示例实体替换与元数据贯通](../domain/ADMIN-US-101-replace-sample-domain.md)、[ADMIN-US-102 自定义页面与导航扩展路径](../domain/ADMIN-US-102-custom-pages-navigation.md)
- 平台能力：[US-306 工作树与提交操作](../../../../requirements/stories/collaboration/US-306-working-tree-commits.md)
- 平台能力：[US-217 本地数据库一致性备份与恢复](../../../../requirements/stories/adapter/US-217-local-database-backup-restore.md)
- 平台能力：[US-040 恢复归档时核对身份绑定：别的身份的备份恢复不进当前身份的库，没有绑定的旧备份照常恢复](../../../../requirements/stories/core/US-040-restore-identity-binding.md)
- 平台能力：[US-313 只读检出位](../../../../requirements/stories/collaboration/US-313-read-only-checkout.md)（只读实例与 `dropStorage()`）
