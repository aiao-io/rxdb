---
id: ADMIN-US-248
title: 空间规模、配额与保留
status: Backlog
priority: High
epic: ADMIN-EPIC-007
created: 2026-11-29
updated: 2026-11-29
tags: [admin, space, performance, quota, retention, collaboration]
dependsOn: [ADMIN-US-229, ADMIN-US-217, ADMIN-US-218]
capabilities: []
---

# 用户故事：空间规模、配额与保留

## 作为/我想要/以便

**作为** 部署者与空间管理员
**我想要** 有数据证明空间在长期高频推送之后各项操作仍在预算之内；用量接近上限时提前看到提示，超限时推送被明确拒绝并说明原因
**以便** 直接推送不会把空间拖慢或撑爆，也有依据决定直接推送与个人空间能不能上线

## 背景

- 交付阶段：阶段 4，顺序与出口见[计划](../../plans/sync-workbench-redesign-tasks.md#分阶段交付)；归属 [ADMIN-EPIC-007](../../epics/ADMIN-EPIC-007.md)。承接的旧验收：无；复验 [ADMIN-US-217](ADMIN-US-217-production-deployment-operations.md) AC#6 与 [ADMIN-US-218](ADMIN-US-218-delta-commits-bounded-cost.md) AC#1 的预算。本故事是 [ADMIN-US-261](ADMIN-US-261-direct-push-to-main.md)（直接推送）与 [ADMIN-US-266](ADMIN-US-266-personal-space.md)（个人空间）的前置：契约 C10 写明两者以技术验证与本故事的规模复测都在预算之内为前提。
- 已有的测量都停在 1000 个版本。ADMIN-US-218 AC#1：1 万条主干记录、1000 个版本，普通命令 4.6～14.6 毫秒（预算 50 毫秒）。[ADMIN-US-220](ADMIN-US-220-supabase-only-deployment.md) AC#3：同一规模，Edge Function 限额为 CPU 硬限 2 秒、内存 256 MB，改动 1 万条记录的合并用掉约 1.07 秒 CPU。ADMIN-US-217 AC#6：回执 2 万、审计 5 万、通知 1 万。直接推送把合并从偶尔一次变成每次推送一次，主干版本数的增长快一到两个量级，这个规模没有任何数据。
- 今天有三处成本随历史增长：
  1. 下发函数 `admin_commit_exchange()`（迁移 `202611180002_exchange_commits.sql`）先递归展开「客户端已知版本的全部祖先」，再从分支头往回走到已知集合。返回的内容只有新增版本，但每次调用的读取量与主干历史长度成正比；首次载入按页取（每页至多 100 个版本），每一页都重算一遍。
  2. 合并预览的共同起点靠「从主干头反向应用各合并版本的修改」推回去（`packages/collaboration/src/server/merge-inputs.ts` 的 `revert()`），成本与分支起点落后主干的版本数成正比。
  3. 每次合并在服务端留下一份合并预览（`candidates.changes` 存结果相对主干的全部字段级修改）、两个版本及其修改单元、主干变更表 `admin_changes` 的逐记录前后整行、审计与保留 30 天的回执；直接推送还要加一条隐式分支与一条隐式变更请求。这些表只增不减，只有审计有归档（`server/audit-archive.ts`）。
- 没有总量上限。服务端只有单次上限（单个版本 10000 项、请求 4 MiB、一次上传 100 个版本），没有每空间的配额与用量统计。自助创建空间之后（D-21），任何已验证邮箱的账号都能建空间，总量必须有界。
- 计划登记的平台缺口「导入支持已知浅边界」：新设备首次进入空间必须下载主干全部历史。本故事不解决它，只让下发成本与历史长度脱钩，并在历史较长时提示。
- 相关规则：契约 C09（版本只增不删；直接推送的隐式记录可归档）、C10（配额、单次上限与前提）；D-09（有界命令成本）、D-19（服务端只有命令事务，没有后台任务）。

## 范围边界

### In Scope

- 目标规模下的复测与预算表，结论决定 ADMIN-US-261 与 ADMIN-US-266 是否进入本轮。
- 主干位置序号，下发按序号增量读取；↓N、分支的落后数与首次载入总数改读序号。
- 每空间配额（版本数与存储）、用量统计、设置页用量区、接近上限的提示、超限拒绝及其出路。
- 直接推送隐式记录（隐式分支、隐式变更请求及其合并预览）的保留期与归档。
- 部署手册：配额配置、归档的定期执行、规模边界与提高配额前的复测。

### Out of Scope

- 自动扩容、按用量计费：不做。
- 跨空间或按账号的总量配额：不在本轮。每个账号可建的空间数由 [ADMIN-US-244](ADMIN-US-244-self-serve-team-space-lifecycle.md) 限制。
- 删除或压缩已接受的版本：不做（C09）。浅历史载入等平台交付「导入支持已知浅边界」。
- 普通变更请求的历史合并预览、已合并分支的清理：不在本轮。分支的归档与删除只改可变状态，属 [ADMIN-US-253](ADMIN-US-253-branch-management.md)。
- 审计归档：已由 ADMIN-US-217 交付，本故事只复验。
- 直接推送的复合命令与单次上限（默认 5000 条）：ADMIN-US-261。它的 Edge 余量首次测量是 [ADMIN-US-226](ADMIN-US-226-tech-validation-platform-gap-stories.md) 的第 6 项验证，本故事在目标规模上复测。
- 首次载入的进度与续传界面：[ADMIN-US-239](ADMIN-US-239-first-load-offline-import-local.md)。
- 本机副本的体积治理：不在本轮，只在测量里记录体积。
- 管理员在界面里修改配额：不做，配额由部署者配置。
- 通知铃铛里的「用量接近上限」通知：等 [ADMIN-US-265](ADMIN-US-265-review-inbox-notifications-presence-in-shell.md) 的通知类型；本故事的提示在设置页与侧栏。

## 验收标准

| #   | 前置条件                                                                                                                                                | 操作                                                                                                                                                            | 预期结果                                                                                                                                                                                                                                                                                                          | 状态 |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| 1   | 按目标规模造出的空间：主干 5 万个版本、1 万条记录、每个版本改 5 条，隐式分支、隐式变更请求与合并预览各 5 万条；命令入口是 Edge Function，限额与线上相同 | 运行规模基准：普通命令、推送上传、直接推送复合请求（改动 5、100、5000 条）、落后 1 个与 100 个版本的拉取、首次载入、起点落后 100 个版本的分支生成合并预览并合并 | 每一项有实测值并对照技术笔记的预算表；与 1000 个版本的规模相比，普通命令、单页下发与直接推送的服务端耗时增幅不超过 20%；Edge CPU 与内存不超过预算表的门槛；结果文件登记进计划的证据目录；任一门槛项超出时结论为不通过，ADMIN-US-261 与 ADMIN-US-266 标为 Blocked，不进入本轮                                      | ⬜   |
| 2   | 已有本机副本的成员；一个空间的主干有 5 万个版本，另一个有 1000 个版本；两处的云端都比本机多 3 个版本                                                    | 分别拉取，记录服务端读取量与返回体积                                                                                                                            | 下载到的恰好是这 3 个版本及其带入的分支版本；两个空间的服务端读取量与返回字节数相同，只与新增版本数有关；↓N、分支的「落后 n」与首次载入的「共 m 个版本」都与沿父链逐个计数的结果相等                                                                                                                              | ⬜   |
| 3   | 升级前已有版本的空间，有成员的本机副本停在升级前的主干头                                                                                                | 连续执行两次迁移；该成员拉取；另一台新设备首次载入                                                                                                              | 主干上每个版本都有连续的位置序号，第二次迁移不产生变更；拉取与首次载入得到的版本与升级前的下发结果逐个相同；迁移的回滚与前向修复说明已登记，目录快照复验通过                                                                                                                                                      | ⬜   |
| 4   | 管理员；空间的版本数用量达到配额的 80%                                                                                                                  | 打开空间设置；断网后再打开一次；另以编辑者查看侧栏                                                                                                              | 用量区显示版本数与存储各自的用量、配额与百分比，数字带单位，并有上次读取时间；达到 80% 的一项用文字标明「接近上限」，侧栏「空间设置」菜单项带同样的文字标记；主干版本数超过提示阈值时写明新设备首次进入需要下载全部历史；断网后显示上次读到的值与时间，不发请求；编辑者的侧栏没有「空间设置」                     | ⬜   |
| 5   | 空间已达版本数配额；编辑者有 3 条未推送的修改；同一空间另开着一个标签页                                                                                 | 点「推送」；随后发表一条评论并拉取；部署者用部署命令提高配额后再点「推送」                                                                                      | 第一次推送被拒：结果提示写明哪一项超限、当前用量与配额，并指向联系管理员；云端没有新增分支、版本或变更请求；3 条修改保留并仍计入 ↑N；「需要处理」出现一条超过配额的条目，可导出修改清单，另一个标签页不刷新即出现同一条；评论与拉取照常成功。提高配额留一条审计，执行者为部署身份；之后推送成功，条目消失         | ⬜   |
| 6   | 空间已达配额；编辑者、只读成员与非成员各有一个有效会话                                                                                                  | 编辑者与只读成员绕过界面直接向命令入口发送上传命令；三个会话分别尝试发送设置配额的命令并读取该空间的用量                                                        | 编辑者的上传被服务端以超过配额拒绝，只读成员的被以没有编辑权拒绝，版本数与用量都不变；命令入口没有设置配额的命令，三个会话的尝试都被拒绝；非成员读不到该空间的用量                                                                                                                                                | ⬜   |
| 7   | 空间有直接推送产生的隐式分支、隐式变更请求与合并预览，其中一部分早于保留期                                                                              | 运行归档两次；查看历史与审计；再把空间调到已达配额后做一次直接推送                                                                                              | 第一次归档只移走早于保留期的隐式记录，第二次无变化；归档后历史页仍能打开对应的主干版本并看到改动、合并人与合并预览，审计分页与归档前逐条相同，主干版本数与各版本内容不变，拉取、推送与合并照常；隐式记录归档前后都不出现在分支与变更请求列表里；已达配额时直接推送被整笔拒绝，云端没有半成品，提示与条目同第 5 条 | ⬜   |
| 8   | 部署环境的三种配置：配额取值不合法（负数、小数或非数字）；隐式记录保留期没有给出或不合法；没有给出配额                                                  | 分别启动命令入口、运行归档命令、打开空间设置                                                                                                                    | 配额不合法时命令入口启动即报配置错误并指出变量名，不带着错误取值运行；保留期缺失或不合法时归档命令报配置错误，不归档任何记录；没有给出配额时按部署手册写明的默认值生效，设置页显示的就是这个值                                                                                                                    | ⬜   |
| 9   | 三端                                                                                                                                                    | 以 Angular、React、Vue 三个应用为目标运行同一份用例：设置页用量区、接近上限的标记、超限时的结果提示与「需要处理」条目                                           | 位置、文案、testid 与结果一致，任一端缺入口即失败；服务端、迁移与规模基准与框架无关，注明只跑一份                                                                                                                                                                                                                 | ⬜   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据：尚未实现。交付时按 AC 编号补测试文件与复验命令，三端各有同层证据。

## 交付阶段

本故事与 ADMIN-US-261 互为前后：261 要等本故事的复测结论才能开工，而归档要处理的隐式记录由 261 的复合命令产生。因此分两步交付。

- 第一步（ADMIN-US-261 开工之前）：AC#1～AC#6、AC#8、AC#9。直接推送的负载用 ADMIN-US-226 第 6 项验证留下的测量专用入口，隐式记录按约定的形状批量造数。结论决定 ADMIN-US-261 与 ADMIN-US-266 是否进入本轮。
- 第二步（与 ADMIN-US-261 同批）：AC#7。归档只认 261 写入的隐式标记，在真实直接推送产生的记录上验收，并用正式的复合命令复跑 AC#1 的直接推送三档。

## 技术笔记

**目标规模与造数**

- 主干 5 万个版本：按每天 50 次直接推送算约 1000 天，按每天约 137 次算一年。每个主干版本对应 1 个分支版本、1 条隐式分支、1 条隐式变更请求、1 份合并预览；主干记录 1 万条；每个版本改 5 条（与现有基准的 `changedPerCommit` 一致）；回执、审计、通知沿用 ADMIN-US-217 AC#6 的规模。
- 逐个经命令造 5 万次合并不现实。历史经迁移所有者连接批量写入，只造规模、不经命令，做法同 `deploy/scripts/retention-check.mjs` 的 `seed()`；被测请求全部经 Edge Function。测量之前先 `VACUUM ANALYZE`（基准已有 `BENCH_VACUUM=1`），否则毫秒级命令的差异会被统计信息过期主导（ADMIN-US-218 AC#1 的结论）。

**预算表（提案，产品负责人确认后生效；调整时同步改 AC#1）**

| 指标                                                       | 门槛（目标规模下）                                                               | 口径与出处                                       | 是否决定 261、266 |
| ---------------------------------------------------------- | -------------------------------------------------------------------------------- | ------------------------------------------------ | ----------------- |
| 普通命令（评论、审核、已读、成员变更）                     | 服务端耗时 p95 不超过 50 毫秒；相对 1000 个版本增幅不超过 20%                    | 沿用收敛计划第 3 节与 ADMIN-US-217 AC#6          | 是                |
| 推送上传、直接推送复合请求，改动 5 条与 100 条             | 服务端耗时不超过 300 毫秒；增幅不超过 20%                                        | 沿用「改动 100 条的上传或合并在 300 毫秒以内」   | 是                |
| 直接推送复合请求，改动 5000 条                             | Edge CPU 不超过 1.5 秒，内存不超过 128 MB                                        | ADMIN-US-226 第 6 项验证的门槛，在目标规模上复测 | 是                |
| 拉取下发，落后 1 个与 100 个版本                           | 单次调用服务端耗时不超过 100 毫秒；读取量只与返回的版本数有关；增幅不超过 20%    | 新定                                             | 是                |
| 起点落后 100 个版本的分支：生成合并预览并合并，改动 100 条 | 服务端耗时不超过 500 毫秒，Edge CPU 不超过 1.5 秒                                | 新定；成本与落后的版本数成正比                   | 是                |
| 团队页读取                                                 | 不超过 50 KB，不随版本数与隐式记录数增长                                         | ADMIN-US-217 AC#6                                | 是                |
| 一次直接推送（改动 5 条）的存储增量                        | 记录实测值                                                                       | 新定；用来换算存储配额的默认值                   | 否                |
| 首次载入 5 万个版本                                        | 每页耗时不随已载入的页数增长（首末页相差不超过 20%）；总时长与本机副本体积记实测 | 新定；总时长受平台缺口「导入支持已知浅边界」限制 | 否                |

- 门槛项超出时的处置顺序：先用本故事范围内的手段（索引、位置序号、调低默认配额与单次上限）；仍不达标，ADMIN-US-261 与 ADMIN-US-266 标 Blocked，由产品负责人确认不进入本轮（C10）。本故事的增量下发、配额与用量显示照常交付，它们不依赖直接推送。
- 「起点落后的分支」一项不达标时不改合并算法，改为限制：起点落后超过 n 个版本的分支必须先更新分支才能生成合并预览（更新分支由 [ADMIN-US-256](ADMIN-US-256-update-branch-local-or-unreviewed.md) 提供），n 取实测达标的最大值。

**主干位置序号与增量下发**

- `admin_private.commits` 加一个可空列（建议 `mainline_seq`）：只有主干第一父链上的版本有值，根为 0，每次合并加一。合并事务写合并版本时填入（`server/pg-workspace.ts` 的写回）。合并已经持有主干引用的排他锁（固定锁顺序里的共享引用），序号取「当前主干头的序号加一」，不需要新锁。非空部分上建唯一索引。
- 已有的 `commits.seq` 是全表写入序（自增标识列），分支版本也占号，不能代替主干位置。
- 下发函数：读主干时按「序号大于已知头的序号」取一页；合并版本带入的分支版本沿第二父往回走，遇到带序号的版本即停，随它的合并版本一起下发。读分支时，已知集合的展开在遇到带序号的版本时停止。函数签名与返回形状 `{ head, more, commits }` 不变，客户端 `CollaborationReader.exchange()` 与 `client/team-tasks.ts` 的 `pull()` 不用改。ADMIN-US-239 给返回值加的「剩余版本数」字段保留，取值改为头的序号减已知头的序号。
- ↓N、落后数、首次载入的总数：[ADMIN-US-230](ADMIN-US-230-explicit-pull-visible.md) 的待拉取计数读取函数、ADMIN-US-239 的剩余版本数、[ADMIN-US-249](ADMIN-US-249-working-branch-and-branch-chip.md) 的落后数都先于本故事交付，届时沿第一父链逐个计数（成本与距离成正比）。本故事把它们改为两个序号相减，口径与行为不变，AC#2 用对照断言。
- 迁移：新增一个迁移文件。存量空间从根沿第一父链回填，已有值不动，可重复执行。按 ADMIN-US-217 的规则登记进 `deploy/migrations.json`（不登记则 `deploy-test` 不通过），回滚说明为「列可以留着，下发函数换回上一版」；`migration-check` 的目录快照随之更新。
- 证据口径：AC#2 的「读取量」取 `EXPLAIN (ANALYZE, BUFFERS)` 的读取块数，读取经与 PostgREST 等价的读取源（`server/pg-read.ts`）。

**配额与用量**

- 口径。版本数：该空间云端已接受的版本个数，分支版本与主干版本都算。存储：已接受版本的修改单元内容字节数累计，写入时累加，不扫表，不含索引、审计与回执。两个计数放在版本行 `public.admin_workspace_versions`：每个写事务的最后一步本来就更新它（修订号与审计条数），用量在同一条语句里累加。
- 配额值。部署级默认值经函数环境给出（变量名实现时定，读取与校验放 `server/config.ts`）；按空间的覆盖值存在工作区行上，由部署命令设置（`server/bootstrap.ts` 新增模式），写审计，执行者记部署身份。命令入口的专用角色对这一列只读（列级授权），[ADMIN-US-220](ADMIN-US-220-supabase-only-deployment.md) AC#4 的权限清单复验。设置配额是不经命令产生的审计动作，要进 [ADMIN-US-259](ADMIN-US-259-space-audit-log.md) 的事件文案登记表。默认值提案：版本数 10 万（对应 AC#1 的规模：5 万个主干版本加同样数量的分支版本），存储 1 GiB（按 AC#1 实测的单次增量换算后定）。配额不得高于已复测通过的规模；提高之前先在更大的规模上复跑基准，写进部署手册。
- 判定点。上传（`server/tasks.ts`）与直接推送的复合命令（ADMIN-US-261）在事务内读版本行判定；超限沿用现有错误码 `limit`，`details` 写明超限项、用量与配额。合并已上传的分支不判定：它不带入新的上传内容，也不让在途的变更请求卡死；用量因此可以略超 100%，设置页如实显示。这一取舍待产品负责人确认。
- 接近上限。设置页用量区与侧栏标记读工作区投影（`admin_workspaces` 加用量与配额列），随元数据自动刷新（C07）。通知表 `admin_private.notifications` 的 `pr_id` 今天是非空列，通知只为变更请求而生；空间级的「用量接近上限」通知等 ADMIN-US-265 放开通知类型后再加，本故事不改通知表。
- 超限后的客户端：服务端拒绝 → 结果提示（[ADMIN-US-229](ADMIN-US-229-explicit-push.md)）→ 一条「需要处理」（[ADMIN-US-232](ADMIN-US-232-needs-attention-divergence-uncertain-session.md) 的条目类型里加「超过配额」，C07 的入口分工表已列出）。出路是导出修改清单与联系管理员；配额提高后推送成功，条目消失。
- 设置页由 [ADMIN-US-243](ADMIN-US-243-space-settings-protection-stages.md) 建立（阶段 3）：`client/settings-view.ts` 与一张分区登记表（分区键、标题、所需的功能键、渲染函数）。本故事登记「用量与配额」分区，只读，所需功能与设置页其余分区相同（管理）。

**隐式记录归档**

- 标记。隐式分支与隐式变更请求由 ADMIN-US-261 的复合命令写入时带标记；分支登记表只追加（D-20），标记的落点（加列或另建标记表）由 261 定，本故事的归档只认这个标记。
- 做法沿用审计归档：冷表与热表同列，一条语句里删除再插入，每批一个短事务；由运维命令执行（`server/bootstrap.ts` 新增模式与对应的 Nx 目标），命令入口不参与（D-19）。保留期必须显式给出，缺失或不合法即报配置错误，与 `auditArchivePolicy()` 的规则一致。默认建议 90 天，与 `retention-check` 里审计归档的预演值相同。
- 归档对象：隐式变更请求行、它的合并预览行（含 `changes`）、隐式分支的登记行与引用行。不动：版本与修改单元、主干变更表、审计（审计有自己的归档）、回执（30 天后由写事务清理）。
- 外键顺序：合并预览行引用变更请求行，变更请求行引用分支登记行，移动时按这个顺序。合并版本上的 `candidate_id` 没有外键（`commits_exchange_shape` 只要求非空），预览行移走不破坏约束。
- 读面：历史页按主干版本的合并预览标识读预览，读取要合并冷热两表。分页读取用带上限的读取函数，不经 `UNION ALL` 视图排序——ADMIN-US-217 首轮预演踩过：归档视图分页的读取量随总量线性增长，后来改为冷热两表各自限量再合并（`admin_audit_page()`）。

**复测脚本与证据**

- `packages/collaboration/scripts/workspace-growth-benchmark.mjs`（`admin-collaboration:benchmark-growth`）：检查点今天默认 10、50、100、200 个版本（`BENCH_CHECKPOINTS`），加 5 万一档与批量造数；新增下发与首次载入两项测量。
- `packages/collaboration/scripts/edge-resource-benchmark.mjs`（`admin-collaboration:benchmark-edge`）：`BENCH_COMMITS` 默认 1000，提高到目标规模；直接推送复合请求那一档由 ADMIN-US-226 第 6 项验证加入，本故事复用。
- `deploy/scripts/retention-check.mjs`（`rxdb-admin-template:retention-check`）：加上隐式记录的规模与归档前后的对照，ADMIN-US-217 AC#6 复验。
- 结果数据放 `requirements/plans/evidence/`；结论与预算表的对照写进一份验证记录（新增 `requirements/plans/space-scale-verification.md`，并在 `plans/README.md` 登记）。

**三端对称**

- 服务端、迁移与规模基准与框架无关，只有一份。界面只有两处：设置页的用量区与侧栏标记，随 ADMIN-US-243 的设置页走同一份用例与 testid；超限时的结果提示与「需要处理」条目来自内核与同步中心（[ADMIN-US-227](ADMIN-US-227-sync-workbench-kernel-bindings-header.md)、[ADMIN-US-231](ADMIN-US-231-sync-center.md) 的三端同名绑定），本故事只加一种条目类型与文案（中英文）。

## 实现文件

- `rxdb-admin-template/supabase/migrations/`（新增一个迁移）—— 主干位置序号列、索引与回填；下发函数改写；版本行的用量列；工作区行的配额覆盖值；工作区投影加用量与配额；隐式记录的冷表、归档函数与合并冷热两表的读取函数
- `rxdb-admin-template/packages/collaboration/src/server/pg-workspace.ts` —— 合并写回时填主干位置序号；版本行累加用量
- `rxdb-admin-template/packages/collaboration/src/server/tasks.ts` —— 上传之前判定配额
- `rxdb-admin-template/packages/collaboration/src/server/config.ts` —— 配额默认值的读取与校验
- `rxdb-admin-template/packages/collaboration/src/server/bootstrap.ts` —— 新增两种模式：归档隐式记录、设置某个空间的配额
- `rxdb-admin-template/packages/collaboration/src/server/audit-archive.ts` —— 归档策略解析的写法供隐式记录归档复用
- `rxdb-admin-template/packages/collaboration/project.json` —— 隐式记录归档与设置配额的 Nx 目标
- `rxdb-admin-template/packages/collaboration/src/reader.ts`、`rxdb-admin-template/packages/collaboration/src/rows.ts` —— 工作区行带用量与配额；合并预览的读取覆盖已归档的
- `rxdb-admin-template/packages/collaboration/src/client/settings-view.ts`（由 ADMIN-US-243 新增）—— 登记「用量与配额」分区
- `rxdb-admin-template/packages/collaboration/src/server/repository.integration.spec.ts` —— 序号连续、配额判定与并发合并的集成用例
- `rxdb-admin-template/packages/collaboration/scripts/workspace-growth-benchmark.mjs`、`rxdb-admin-template/packages/collaboration/scripts/edge-resource-benchmark.mjs` —— 目标规模一档、批量造数、下发与首次载入测量
- `rxdb-admin-template/deploy/scripts/retention-check.mjs` —— 隐式记录的规模与归档对照
- `rxdb-admin-template/deploy/migrations.json`、`rxdb-admin-template/deploy/README.md` —— 新迁移的回滚说明；配额配置、归档的定期执行、规模边界
- `rxdb-admin-template/packages/collaboration/README.md` —— 存储表说明与容量边界
- `rxdb-admin-template/requirements/plans/space-scale-verification.md`（新增）、`rxdb-admin-template/requirements/plans/evidence/`、`rxdb-admin-template/requirements/plans/README.md` —— 复测结论、数据与登记
- `rxdb-admin-template/packages/collaboration/e2e/shell/`（由 ADMIN-US-225 新增的目录）—— AC#4～AC#7 的三端共用用例

## References

- [同步、空间与分支体验重做：方案与实施计划](../../plans/sync-workbench-redesign-tasks.md)（风险「直接推送把合并变成高频」、平台缺口「导入支持已知浅边界」）
- [协作共享契约](../../collaboration-contract.md#下一版规则)：C07（需要处理与通知的分工）、C09（可见性与保留）、C10（单次上限、配额与前提）
- [决策记录](../../decisions.md)：D-09、D-12、D-19、D-21
- [ADMIN-EPIC-007](../../epics/ADMIN-EPIC-007.md)
- 前置：[ADMIN-US-229 顶栏显式推送](ADMIN-US-229-explicit-push.md)
- 前置：[ADMIN-US-217 协作服务生产部署与运维闭环](ADMIN-US-217-production-deployment-operations.md)（AC#6 保留期与预算、AC#1 与 AC#8 的迁移规则）
- 前置：[ADMIN-US-218 差量提交与有界命令成本](ADMIN-US-218-delta-commits-bounded-cost.md)（AC#1、AC#3）
- 既有测量：[ADMIN-US-220 协作服务只部署 Supabase 即可运行](ADMIN-US-220-supabase-only-deployment.md)（AC#3）、[协作后端收敛实施计划](../../plans/collaboration-convergence-tasks.md)（第 3 节预算）
- 以本故事为前提：[ADMIN-US-261 直接推送到主干](ADMIN-US-261-direct-push-to-main.md)、[ADMIN-US-266 个人空间：每个账号自带、推送即上云](ADMIN-US-266-personal-space.md)
- 相关：[ADMIN-US-226 阶段 0 技术验证与平台缺口立项](ADMIN-US-226-tech-validation-platform-gap-stories.md)、[ADMIN-US-230 顶栏显式拉取](ADMIN-US-230-explicit-pull-visible.md)、[ADMIN-US-232 需要处理](ADMIN-US-232-needs-attention-divergence-uncertain-session.md)、[ADMIN-US-239 首次载入、离线浏览与从本机数据导入](ADMIN-US-239-first-load-offline-import-local.md)、[ADMIN-US-243 空间设置](ADMIN-US-243-space-settings-protection-stages.md)、[ADMIN-US-244 自助创建团队空间与空间生命周期](ADMIN-US-244-self-serve-team-space-lifecycle.md)、[ADMIN-US-253 分支管理](ADMIN-US-253-branch-management.md)、[ADMIN-US-256 更新分支](ADMIN-US-256-update-branch-local-or-unreviewed.md)、[ADMIN-US-265 变更请求收件箱、通知与在线成员进入外壳](ADMIN-US-265-review-inbox-notifications-presence-in-shell.md)
- 文档：[协作包运行说明](../../../packages/collaboration/README.md)、[部署手册](../../../deploy/README.md)
