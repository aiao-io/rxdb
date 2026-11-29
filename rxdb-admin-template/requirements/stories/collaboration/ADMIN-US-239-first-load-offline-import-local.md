---
id: ADMIN-US-239
title: 首次载入、离线浏览与从本机数据导入
status: Backlog
priority: Medium
epic: ADMIN-EPIC-007
created: 2026-11-29
updated: 2026-11-29
tags: [admin, space, offline, import, collaboration]
dependsOn: [ADMIN-US-238, ADMIN-US-204, ADMIN-US-229]
capabilities: [rxdb:US-319, rxdb:US-306]
---

# 用户故事：首次载入、离线浏览与从本机数据导入

## 作为/我想要/以便

**作为** 团队成员
**我想要** 首次进入空间时看得到载入进度，中断了能接着载；载完之后离线也能完整浏览和编辑；并能把本机数据里已有的记录带进空间
**以便** 大空间不会像卡死，断网不耽误工作，原有数据也不用重新录

## 背景

- 交付阶段：阶段 2，顺序与出口见[计划](../../plans/sync-workbench-redesign-tasks.md#分阶段交付)；归属 [ADMIN-EPIC-007](../../epics/ADMIN-EPIC-007.md)。
- 承接的旧验收：ADMIN-US-204 AC#1、AC#2。旧故事保持 Done 留档，本故事交付时在对应旧 AC 旁注明接替关系。
- 首次载入的现状：[ADMIN-US-237](ADMIN-US-237-space-switcher-routes-restore.md) 交付后，此设备首次进入空间时把主干载入本机，界面只有「载入中」。载入逐页调用下发函数 `admin_commit_exchange`（每页最多 100 个版本，`reader.ts` 的 `exchangePageSize`），每页交给平台的 `importCommits()`（`client/team-tasks.ts` 的 `pull()`）。函数只返回 `head`、`more`、`commits`，没有总数，所以给不出进度。平台导入不收浅历史（[US-319](../../../../requirements/stories/collaboration/US-319-remote-commit-import.md)），首次必须下载主干的全部版本。
- 续传的现状：`pull()` 以本机主干头为已知版本起步，已导入的页不会重下，但没有用例覆盖中断，也没有「载入是否完成」的记录；中断后本机主干停在中间某个版本。
- 离线的现状：离线外壳只缓存本次页面加载取过的资源（`client/offline-shell.ts` 取 `performance` 的资源条目），没访问过的懒加载分包离线时取不到；数据模式清单只缓存在内存（`client/controller.ts` 的 `schemas`）；变更请求、历史、通知、成员都直读服务端。
- 导入的现状：入口叫「预览匿名数据导入」（`client/workspace-view.ts` 的 `importPreview()`），阶段 1 由 [ADMIN-US-238](ADMIN-US-238-team-space-entity-pages.md) 移到实体页并换词。它在线读主干全部记录来比对同标识与完整性冲突，确认后新建一条分支并写入（`controller.importRecords()`）；超过 10000 条（`client/import-anonymous.ts` 的 `importLimit`，等于单个版本的变更上限）不能确认；空间里没有的实体被静默跳过。本机数据已按账号隔离（[ADMIN-US-222](ADMIN-US-222-identity-bound-local-databases.md)），不存在「匿名数据」。
- 规则依据：契约 C01 修订第 ① 项（登录与进入空间都不自动导入或上传本机数据；显式发起，先预览，确认后成为当前分支的修改，不自动推送）、C07 的显式边界（首次进入空间时的载入是「进」的一种）、C08（进入过的空间离线可浏览与编辑），见[下一版规则](../../collaboration-contract.md#下一版规则)；方向见 [D-14～D-24](../../decisions.md#d-14单一数据通道) 中的 D-15、D-17。

## 范围边界

### In Scope

- 首次载入进度「已载入 n / 共 m 个版本」，m 由服务端给出，按主干第一父链计
- 中断后续传；载入完成之前不展示记录，写入口与推拉不可用
- 载入完成后标明此空间可离线使用；空间子树的懒加载资源在此时预取并交给离线外壳
- 离线浏览：载入完成的空间离线可打开全部实体页、详情与关联选择；有编辑权时可保存并计入 ↑N；依赖云端的页面给出需要联网的说明
- 「从本机数据导入…」：预览（按实体的条数、不导入的实体、同标识记录、完整性冲突），确认后成为当前分支的修改，不推送；离线可用
- 超过单个版本上限的导入：自动分批存成版本并显示进度，可续做
- 登录、进入空间、联网恢复都不自动导入或上传本机数据

### Out of Scope

- 离线冷启动进入空间路由、离线外壳的接管范围、「从未进入的空间离线不可进入」的说明页（[ADMIN-US-237](ADMIN-US-237-space-switcher-routes-restore.md)）
- 离线新建命名分支、联网恢复后的待推送提示（[ADMIN-US-252](ADMIN-US-252-offline-start.md)）
- 推送超过上限时的分批上传（[ADMIN-US-229](ADMIN-US-229-explicit-push.md)）
- 浅历史载入：平台缺口「导入支持已知浅边界」，不在本轮；下发侧按主干位置增量读取与历史过长的提示（[ADMIN-US-248](ADMIN-US-248-space-scale-quota-retention.md)）
- 我在其他设备已推送的分支：首次载入只载主干，分支在切换到它时取回（[ADMIN-US-249](ADMIN-US-249-working-branch-and-branch-chip.md)、[ADMIN-US-230](ADMIN-US-230-explicit-pull-visible.md)）
- 本机副本损坏后的修复入口（[ADMIN-US-236](ADMIN-US-236-local-copy-self-check-repair.md)）与从此设备移除后的重新载入入口（[ADMIN-US-234](ADMIN-US-234-device-only-content-protection.md)）；两者调用本故事的载入
- 把本机数据整体搬进个人空间并下线工作台库（[ADMIN-US-267](ADMIN-US-267-migrate-local-data-into-personal-space.md)）
- 导入后删除本机数据（移动）、从文件导入、跨空间导入：不做
- 自动导入、自动推送：不做（D-15）

### 前置的平台能力

- `importCommits()`（[US-319](../../../../requirements/stories/collaboration/US-319-remote-commit-import.md)）、`commit()` 与工作树（[US-306](../../../../requirements/stories/collaboration/US-306-working-tree-commits.md)）：已有。
- 缺口「导入支持已知浅边界」：平台交付前首次载入下载全部主干版本，靠进度与续传让等待可接受。
- 缺口「选择性提交或超限拆分」：存版本作用于整棵工作树。平台交付前，超限导入由产品按批写入、逐批存成版本。
- 两项缺口由 [ADMIN-US-226](ADMIN-US-226-tech-validation-platform-gap-stories.md) 在根需求立项，不阻塞本故事。

## 验收标准

| #   | 前置条件                                                                                                                 | 操作                                                                                                                                       | 预期结果                                                                                                                                                                                                                                                                                                      | 状态 |
| --- | ------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| 1   | 在线；首次在此设备进入一个主干版本多于两页（每页 100 个）的空间                                                          | 等待载入                                                                                                                                   | 显示「已载入 n / 共 m 个版本」，n 只增不减，m 等于主干的版本数；完成之前不显示任何记录，写入口、推送与拉取不可用并写明正在载入；完成后实体页的记录与主干一致，↓N 为 0，并标明此空间可离线使用                                                                                                                 | ⬜   |
| 2   | 载入进行到一半；分两次：断网，关闭页面                                                                                   | 断网时先在离线状态下打开该空间；恢复联网后再次进入                                                                                         | 断网期间显示载入已暂停与原因，不显示半截数据；离线打开时说明需要联网完成首次载入。再次进入后进度从已载入的数量继续，已载入的版本不再下载；完成后的记录与一次载完相同                                                                                                                                          | ⬜   |
| 3   | 载入途中发生两件事：另一名成员的修改进入主干；同一账号在第二个标签页也打开该空间                                         | 继续等待                                                                                                                                   | 总数随之增加，载入到当时的主干头为止；第二个标签页显示同一进度，不另起一次下载；完成后两个标签页都进入页面，↓N 为 0，新进入主干的修改已在实体页                                                                                                                                                               | ⬜   |
| 4   | 离线；此设备已完成该空间的首次载入；编辑者与只读成员各一次                                                               | 关闭全部标签页后重新打开该空间；逐一打开每个实体页并筛选、排序、打开详情与关联选择；编辑者新增并保存一条；再打开变更请求、历史与审计、通知 | 实体页、详情与关联选择全部可用，包括联网时没有打开过的页面；没有发出云端请求；编辑者保存成功，↑N 加 1，刷新后仍在；只读成员没有写入口；依赖云端的页面显示需要联网的说明，不空白、不报错；恢复联网后不自动推送                                                                                                 | ⬜   |
| 5   | 有编辑权；本机数据里有三类记录：空间里有的实体的新记录、与当前分支同标识的记录、空间里没有的实体的记录；在线与离线各一次 | 在实体页点「从本机数据导入…」，查看预览；先取消，再打开并确认                                                                              | 预览按实体列出将导入的条数，列出不在此空间因而不导入的实体与条数，逐条列出同标识的记录并让我选覆盖或跳过，列出完整性冲突；取消后分支与 ↑N 无变化；确认后记录成为当前分支的修改，保留原记录标识与关联，↑N 的增量等于预览写明的条数；没有上传请求，主干、其他成员与本机数据都不变；界面与读屏文本不出现「匿名」 | ⬜   |
| 6   | 可导入的记录超过单个版本的上限（10000 项或 4 MiB）；另一次在导入中途让本机写入失败                                       | 确认导入；失败的那次再导入一遍                                                                                                             | 预览写明将分几批，并写明分批存下的部分不能用「放弃修改」撤回；导入期间显示当前是第几批、共几批与已导入的条数；完成后 ↑N 等于导入的记录数，没有自动推送。中途失败时已完成的批次保留，写明已导入与剩余的条数；再次导入只补剩余的记录，不产生重复记录                                                            | ⬜   |
| 7   | 只读成员的有效会话                                                                                                       | 查看实体页；绕过界面直接调用导入                                                                                                           | 没有「从本机数据导入…」入口；直接调用被本机写入口拒绝，分支上没有新增修改，↑N 不变，没有发出云端请求                                                                                                                                                                                                          | ⬜   |
| 8   | 账号的本机数据里有记录，从未进入过任何团队空间                                                                           | 登录，首次进入一个团队空间，断网后再恢复联网，全程不点导入                                                                                 | 没有任何自动导入或上传：空间的实体页里没有本机数据的记录，本机数据的实体页里没有空间的记录，命令入口没有收到带本机数据的请求；本机数据照常可用                                                                                                                                                                | ⬜   |
| 9   | 三端                                                                                                                     | 以 Angular、React、Vue 三个应用为目标运行同一份载入、离线与导入用例                                                                        | 结果一致                                                                                                                                                                                                                                                                                                      | ⬜   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据：尚未实现。交付时按 AC 编号补测试文件与复验命令，三端各有同层证据。

## 技术笔记

本节路径省略前缀 `rxdb-admin-template/`；`client/` 指 `packages/collaboration/src/client/`。

**服务端：下发函数给出剩余版本数**

- `public.admin_commit_exchange()`（`supabase/migrations/202611180002_exchange_commits.sql`）新增返回字段：从 `p_known` 之后到分支头，第一父链上还有多少个版本（含本页）。函数里的 `mainline` 递归已经走完这一段，现有的 `more` 也在数行数，新增字段不增加扫描量。口径与 ↓N 相同：主干按第一父链计，一次合并计 1 个版本，合并带进来的侧枝版本不计。
- 用一条新迁移 `CREATE OR REPLACE` 这个函数，登记进 `deploy/migrations.json`，按 [ADMIN-US-217](ADMIN-US-217-production-deployment-operations.md) 复验迁移幂等与目录快照。读取函数只读、不加锁，Node 与 Edge 两种命令入口都不涉及。
- 客户端：`reader.ts` 的 `exchange()` 与 `model.ts` 的 `CommitExchangePage` 带上这个字段。m = 已载入的主干版本数 + 本页返回的剩余数，每页重算，所以载入途中主干前进时 m 会变大（AC#3）。ADMIN-US-248 把下发改成按主干位置增量读取时保留这个字段。

**首次载入**

- 载入状态记在 ADMIN-US-237 的空间级本机记录里：未开始、进行中（已载入的主干版本数）、已完成（完成时的主干头）。空间守卫按它决定显示进度页还是放行；ADMIN-US-237 的「载入中」升级为带数字的进度页，沿用同一个宿主与 `space-unavailable` 的位置。
- 续传不另存游标：`pull()` 以本机主干头作为 `p_known`，重新进入时自然从断点继续。前提是一页导入要么整页生效、要么不生效；这一点在本故事第一条用例里对真实库核对（导入一页的中途关闭连接，重开后本机主干头停在上一页的头）。
- 载入期间库停在主干镜像上，页面不放行，所以没有写入口；完成后由 ADMIN-US-249 的工作分支接手。载入完成的那一刻 ↓N 为 0（[ADMIN-US-230](ADMIN-US-230-explicit-pull-visible.md) 的计数）。
- 首次载入是 C07 允许的「进」。载入完成之后再次进入不下载任何版本，由用户点拉取。
- 只载主干。我在其他设备推送过的分支不在首次载入里。
- 载入在跨标签页的锁下进行（与 ADMIN-US-237、ADMIN-US-250 同一把锁）；等待的标签页订阅空间级记录的变化来显示同一进度。
- 失败分两类呈现：网络中断显示「已暂停」，重新进入或点重试即续传；本机存储写入失败（例如空间不足）显示原因，不自动重试。两类都不放行到页面。

**离线浏览**

- 实体页本身不依赖数据模式清单：列表与表单的标签来自应用代码里的实体元数据。离线缺的是资源与清单两样。
- 资源：载入完成后，依次触发空间子树各懒加载路由的 `import()`（不渲染），再调用 `prepareOfflineShell()` 把它们交给离线外壳；全部缓存完成后空间布局的 `data-offline-ready` 才为 true，界面据此标明可离线使用。三端各自列出自己的懒加载路由，清单来自 ADMIN-US-237 的路由清单。
- 清单：数据模式清单随本机副本落盘（按版本号存，版本不可变），离线导入的预览与 [ADMIN-US-231](ADMIN-US-231-sync-center.md) 的字段标签都读它。两条故事先交付的一条实现，另一条复用。
- 依赖云端的页面（变更请求、历史与审计、通知、成员）在离线且没有已加载内容时显示一份统一的「需要联网」说明，不发请求。入口的离线停用原因归 [ADMIN-US-232](ADMIN-US-232-needs-attention-divergence-uncertain-session.md)。
- 授权沿用上次在线取到的快照（ADMIN-US-224 AC#4，保留）；会话按 C01 的矩阵判定（ADMIN-US-237）。

**从本机数据导入**

- 读取：沿用 `readAnonymousRecords(工作台库, 实体, 清单)`，只读、不改本机数据。它今天跳过清单里没有的实体而不报告；改为同时返回被跳过的实体与条数，供预览显示。代码标识随界面改名（`importAnonymous`、`import-anonymous.ts` 等改为 local），不留两套说法。
- 比对对象：今天在线读主干全部记录（`controller.loadSharedRecords()`）。改为读空间库的当前分支，即用户正在看的数据，含自己未推送的修改；离线可用，记录多时也不用整表下载。完整性检查沿用 `checks.ts` 的 `checkRecords()`。
- 同标识记录：今天一律采用本机数据的内容，只在预览里列出。改为由用户选「覆盖」或「跳过」，默认不选中，不选不能确认。完整性冲突只列出、不拦确认：它们进入分支后由服务端检查拦在合并之前（[ADMIN-US-210](ADMIN-US-210-diff-checks.md)），预览写明这一点。
- 写入：`controller.importRecords()` 今天先新建一条分支再写。改为写进当前分支（`TeamTasks.write()` → `TeamDatabase.writeRecords()`），不新建、不存版本、不上传；↑N 由内核重算。当前位置显示为「主干」时，按 ADMIN-US-249 的规则得到一条仅在此设备的分支。
- `writeRecords()` 用 `instantiate()` 新建实例后 `saveMany()`。库里已有同标识记录时它是更新还是主键冲突，现有用例只在桩上断言过文案，没有真实库证据。本故事先写这条用例；若报冲突，改为读出已有实体后赋值保存。
- 权限：入口读 `useSpaceAccess()` 的 `edit`。写入经 RxDB 写入口，没有 `edit` 时抛 `PermissionDeniedError`（ADMIN-US-224 AC#5）。导入不发云端请求，所以服务端一侧的负例在推送上（ADMIN-US-227 AC#8、ADMIN-US-238 AC#3）。

**超限分批**

- 上限来自 `records.ts` 的 `maxChanges`（10000 项）与请求体上限（`commit.ts` 的 `requestBodyLimit`，4 MiB）。按记录数与估算字节两个阈值切批，各留余量。
- 每批：写入一批记录，随即用 `TeamTasks.commit()` 存成一个版本，说明写「从本机数据导入」加批次，作者是当前用户；不上传。对用户仍是「修改（未推送）」，↑N 按记录计。
- 平台的存版本作用于整棵工作树：当前分支已有未推送修改时，第一批会把它们一并存进版本。预览在超限时写明这一点。
- 已存成版本的部分不能用「放弃修改」撤回（ADMIN-US-231 的放弃只作用于工作树）。预览明示；要整体撤回只能等分支管理（[ADMIN-US-253](ADMIN-US-253-branch-management.md)，阶段 5）。未超限的导入都在工作树里，可以放弃。
- 续做：记录标识稳定。再次导入时，与当前分支内容完全相同的记录不写入，所以只补剩余的批次。
- 导入是批量写入，会进入实体页的撤销栈。能否整体撤销、分批后撤销到哪一步，需在 ADMIN-US-226 的撤销验证（V7）之后定；结论出来前，导入完成后按 ADMIN-US-250 的做法清空撤销栈。

**三端对称**

- 进度页、预览对话框与分批进度是协作包里的一份原生 DOM（预览沿用 `importPreview()` 的 `modal()`）；入口按钮在 ADMIN-US-238 的实体页上下文区；预取懒加载路由的那几行各端原生。浏览器用例一份，放在 ADMIN-US-225 的三端外壳用例目录。
- AC#1～AC#3 需要一个主干版本多于两页的空间：由 ADMIN-US-225 的夹具服务直接造版本，不经界面逐个合并。AC#2 的断网用共享助手；关闭页面是在同一个浏览器上下文里关掉再重开。
- AC#6 需要一万条以上的本机记录：由用例直接写进本机数据库，不经界面录入。切批是纯函数，按上限参数另有单测。

**用例迁移**

- `packages/collaboration/e2e/collaboration.spec.ts` 的导入用例与 `e2e/date-import.spec.ts`（带日期字段的记录）承载 ADMIN-US-204 AC#2，阶段 1 由 ADMIN-US-238 换了入口，本故事改断言：导入到当前分支、可选覆盖或跳过。ADMIN-US-204 AC#1 由 AC#8 接替。

## 实现文件

- `rxdb-admin-template/supabase/migrations/`（新增一条迁移）—— `admin_commit_exchange()` 返回主干剩余版本数。
- `rxdb-admin-template/deploy/migrations.json` —— 登记新迁移。
- `rxdb-admin-template/packages/collaboration/src/reader.ts`、`rxdb-admin-template/packages/collaboration/src/model.ts` —— 下发结果带上剩余版本数。
- `rxdb-admin-template/packages/collaboration/src/client/team-tasks.ts` —— `pull()` 报告进度；首次载入的状态机与续传。
- `rxdb-admin-template/packages/collaboration/src/client/task-ledger.ts` —— 空间级记录增加载入状态。
- `rxdb-admin-template/packages/collaboration/src/client/controller.ts` —— 数据模式清单落盘；`importRecords()` 改为写进当前分支并支持分批。
- `rxdb-admin-template/packages/collaboration/src/client/import-anonymous.ts` —— 改名；返回被跳过的实体；按上限切批。
- `rxdb-admin-template/packages/collaboration/src/client/workspace-view.ts` —— `importPreview()` 重写：实体范围、覆盖或跳过、分批说明与进度。
- `rxdb-admin-template/packages/collaboration/src/client/team-database.ts` —— `writeRecords()` 对已有同标识记录的写入。
- `rxdb-admin-template/packages/collaboration/src/client/offline-shell.ts` —— 预取之后的缓存与就绪标记。
- `rxdb-admin-template/packages/collaboration/src/client/space-loading.ts`（新增）—— 首次载入的进度页。
- `rxdb-admin-template/packages/collaboration/src/messages.ts` —— 进度、离线说明与导入的中英文词条。
- `rxdb-admin-template/apps/react/src/app/shell/`、`rxdb-admin-template/apps/angular/src/app/shell/`、`rxdb-admin-template/apps/vue/src/app/shell/` —— 空间布局里预取懒加载路由；向内核登记读取本机数据的函数。
- `rxdb-admin-template/packages/collaboration/src/client/team-exchange.integration.spec.ts` —— 载入中断后的续传。
- `rxdb-admin-template/packages/collaboration/e2e/collaboration.spec.ts`、`rxdb-admin-template/packages/collaboration/e2e/date-import.spec.ts` —— 导入用例改断言。

## References

- [同步、空间与分支体验重做：方案与实施计划](../../plans/sync-workbench-redesign-tasks.md)：平台缺口与替代做法
- [协作共享契约](../../collaboration-contract.md)：C01 修订、C02 修订（单个版本上限）、C07（显式边界）、C08
- [Admin 产品决策](../../decisions.md)：D-15、D-17
- [ADMIN-EPIC-007](../../epics/ADMIN-EPIC-007.md)
- 前置：[ADMIN-US-238 团队空间的实体页](ADMIN-US-238-team-space-entity-pages.md)
- 前置：[ADMIN-US-204 本地数据上下文隔离与显式导入](ADMIN-US-204-local-context-explicit-import.md)
- 前置：[ADMIN-US-229 顶栏显式推送](ADMIN-US-229-explicit-push.md)
- 相关：[ADMIN-US-237 空间切换器、空间路由与上下文恢复](ADMIN-US-237-space-switcher-routes-restore.md)（首次载入的触发、空间级本机记录、离线外壳）、[ADMIN-US-230 顶栏显式拉取](ADMIN-US-230-explicit-pull-visible.md)（↓N）、[ADMIN-US-249 工作分支：保存即有分支与顶栏分支芯片](ADMIN-US-249-working-branch-and-branch-chip.md)（当前分支）、[ADMIN-US-231 同步中心](ADMIN-US-231-sync-center.md)（清单落盘、放弃修改）
- 边界相邻：[ADMIN-US-252 离线开工](ADMIN-US-252-offline-start.md)、[ADMIN-US-248 空间规模、配额与保留](ADMIN-US-248-space-scale-quota-retention.md)、[ADMIN-US-236 本机副本自检与修复](ADMIN-US-236-local-copy-self-check-repair.md)、[ADMIN-US-234 只在此设备的内容：退出拦截、导出与移除](ADMIN-US-234-device-only-content-protection.md)、[ADMIN-US-240 首次使用引导与空态](ADMIN-US-240-first-use-guidance-empty-states.md)、[ADMIN-US-267 旧本机数据搬入个人空间与工作台库下线](ADMIN-US-267-migrate-local-data-into-personal-space.md)、[ADMIN-US-226 阶段 0 技术验证与平台缺口立项](ADMIN-US-226-tech-validation-platform-gap-stories.md)
- 相关旧故事：[ADMIN-US-222 本机库按账号隔离](ADMIN-US-222-identity-bound-local-databases.md)、[ADMIN-US-210 数据差异展示与合并前检查](ADMIN-US-210-diff-checks.md)、[ADMIN-US-217 协作服务生产部署与运维闭环](ADMIN-US-217-production-deployment-operations.md)
- 平台能力：[US-319 导入远端提交：保留提交身份并快进分支头](../../../../requirements/stories/collaboration/US-319-remote-commit-import.md)
- 平台能力：[US-306 工作树与提交操作](../../../../requirements/stories/collaboration/US-306-working-tree-commits.md)
