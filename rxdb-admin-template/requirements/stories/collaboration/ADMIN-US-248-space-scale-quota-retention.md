---
id: ADMIN-US-248
title: 空间规模、配额与保留
status: Backlog
priority: High
epic: ADMIN-EPIC-007
created: 2026-11-29
updated: 2026-12-01
tags: [admin, space, performance, quota, retention, collaboration]
dependsOn:
  [
    ADMIN-US-217,
    ADMIN-US-218,
    ADMIN-US-226,
    ADMIN-US-229,
    ADMIN-US-230,
    ADMIN-US-232,
    ADMIN-US-239,
    ADMIN-US-243,
    ADMIN-US-271,
    ADMIN-US-233
  ]
capabilities: []
---

# 用户故事：空间规模、配额与保留

## 作为/我想要/以便

**作为** 部署者与空间管理员
**我想要** 有数据证明空间在长期高频推送之后各项操作仍在预算之内；用量接近上限时提前看到提示，超限时推送被明确拒绝并说明原因与该找谁；单个成员推不满整个空间
**以便** 直接推送不会把空间拖慢或撑爆，也有依据决定直接推送与个人空间能不能上线

## 背景

- 交付阶段：阶段 4，顺序与出口见[计划](../../plans/sync-workbench-redesign-tasks.md#分阶段交付)；归属 [ADMIN-EPIC-007](../../epics/ADMIN-EPIC-007.md)。承接的旧验收：无；复验 [ADMIN-US-217](ADMIN-US-217-production-deployment-operations.md) AC#6 与 [ADMIN-US-218](ADMIN-US-218-delta-commits-bounded-cost.md) AC#1 的预算。本故事是 [ADMIN-US-261](ADMIN-US-261-direct-push-to-main.md)（直接推送）与 [ADMIN-US-266](ADMIN-US-266-personal-space.md)（个人空间）的前置：契约 C10 写明两者以技术验证与本故事的规模复测都在预算之内为前提。本故事在 261 开工之前整条交付；直接推送产生的隐式记录由 261 产生，它们的保留与归档也随 261 交付，本故事不等 261。
- 已有的测量都停在 1000 个版本。ADMIN-US-218 AC#1：1 万条主干记录、1000 个版本，普通命令 4.6～14.6 毫秒（预算 50 毫秒）。[ADMIN-US-220](ADMIN-US-220-supabase-only-deployment.md) AC#3：同一规模，Edge Function 限额为 CPU 硬限 2 秒、内存 256 MB，改动 1 万条记录的合并用掉约 1.07 秒 CPU。ADMIN-US-217 AC#6：回执 2 万、审计 5 万、通知 1 万。直接推送把合并从偶尔一次变成每次推送一次，主干版本数的增长快一到两个量级，这个规模没有任何数据。
- 今天有三处成本随历史增长：
  1. 下发函数 `admin_commit_exchange()`（迁移 `202611180002_exchange_commits.sql`）先递归展开「客户端已知版本的全部祖先」，再从分支头往回走到已知集合。返回的内容只有新增版本，但每次调用的读取量与主干历史长度成正比；首次载入按页取（每页至多 100 个版本），每一页都重算一遍。落后 n 个版本、每页 k 个时，追平全部页面共扫描约 n²/(2k) 行；同一迁移里的 `admin_commit_history()` 有 `chain.depth < least(p_limit, 101)` 的深度上限，下发函数没有同类防护。本故事交付前保持现状：首版的主干只经审核合并增长，最坏情形是落后上千个版本的新设备首次载入；直接推送让每次推送都产生主干版本，所以本故事先于 ADMIN-US-261 交付（见上文）。
  2. 合并预览的共同起点靠「从主干头反向应用各合并版本的修改」推回去（`packages/collaboration/src/server/merge-inputs.ts` 的 `revert()`），成本与分支起点落后主干的版本数成正比。
  3. 每次合并在服务端留下一份合并预览（`candidates.changes` 存结果相对主干的全部字段级修改）、两个版本及其修改单元、主干变更表 `admin_changes` 的逐记录前后整行、审计与保留 30 天的回执；直接推送还要加一条隐式分支与一条隐式变更请求。这些表只增不减，只有审计有归档（`server/audit-archive.ts`）。
- 没有总量上限。服务端只有单次上限，都是协作包自己的限制、不是平台限制：单个版本 10000 项（`src/records.ts` 的 `maxChanges`）、单个请求体 4 MiB（`src/commit.ts` 的 `requestBodyLimit`）、一次上传 100 个版本（`commitBatchLimit`）；没有每空间的配额与用量统计。自助创建空间之后（D-21），任何已验证邮箱的账号都能建空间，单个空间的大小必须有界。部署的总量是空间数乘以配额，空间数随账号数增长，本轮不设总量上限；需要有界时由部署者在认证服务控制注册，部署手册写明。
- 计划登记的平台缺口「导入支持已知浅边界」：新设备首次进入空间必须下载主干全部历史。本故事不解决它，只让下发成本与历史长度脱钩，并在历史较长时提示。
- 相关规则：契约 C09（版本只增不删）、C10（配额、单次上限与前提）；D-09（有界命令成本）、D-19（服务端只有命令事务，没有后台任务）。

## 范围边界

### In Scope

- 目标规模下的复测与预算表，结论决定 ADMIN-US-261 与 ADMIN-US-266 是否进入本轮。
- 主干位置序号，下发按序号增量读取；↓N、分支的落后数与首次载入总数改读序号。
- 每空间配额（主干版本数与存储）与每名成员的分支用量份额、用量统计、设置页用量区、接近上限的提示、超限拒绝及其出路。主干版本数只计主干上的版本，分支上的版本计入写入者自己的份额与空间的存储；存储与份额按本次写入之后超过即整笔拒绝、不做部分写入，主干版本数已达配额时不再接受新的上传；合并已上传的分支不判定配额，用量因此可以略超 100%。
- 接近上限的提示：管理员在设置页、侧栏标记与「用量接近上限」通知里看到；持有编辑权的成员在推送确认条上看到。通知发给团队空间里全部持有 manage 的有效成员，含触发越线的那一位；个人空间服务端不写这条通知，只在设置页与侧栏标记呈现（[ADMIN-US-266](ADMIN-US-266-personal-space.md) 在同一写入点按类型跳过）。
- 超限的出路按角色给出：管理员看到「联系部署方提高配额」，其他成员看到「联系管理员」与管理员名单。
- 部署手册：配额与份额的配置、规模边界、提高配额前的复测，以及部署总量取决于账号数、需要有界时由部署者控制注册。

### Out of Scope

- 自动扩容、按用量计费：不做。
- 跨空间或按账号的总量配额、部署总量的上界：不在本轮。每个账号可建的团队空间数由 [ADMIN-US-244](ADMIN-US-244-self-serve-team-space-lifecycle.md) 限制，但账号数不受模板限制；部署手册写明总量是「空间数 × 配额」、空间数随账号数增长没有上界，需要有界时由部署者控制注册，个人空间那一项（账号数 × 个人空间配额）由 [ADMIN-US-266](ADMIN-US-266-personal-space.md) 交付时补写。
- 直接推送隐式记录（隐式分支、隐式变更请求及其合并预览）的保留期与归档：随产生它们的 [ADMIN-US-261](ADMIN-US-261-direct-push-to-main.md) 交付。
- 删除或压缩已接受的版本：不做（C09）。浅历史载入等平台交付「导入支持已知浅边界」。
- 普通变更请求的历史合并预览、已合并分支的清理：不在本轮。分支的归档与删除只改可变状态，属 [ADMIN-US-253](ADMIN-US-253-branch-management.md)。
- 审计归档：已由 ADMIN-US-217 交付，本故事只复验。
- 直接推送的复合命令与单次上限：ADMIN-US-261。上限默认 5000 条，取值以 [ADMIN-US-226](ADMIN-US-226-tech-validation-platform-gap-stories.md) 第 6 项验证（V6）的结论为准；本故事在目标规模上复测这一档，不另定上限。
- 首次载入的进度与续传界面：[ADMIN-US-239](ADMIN-US-239-first-load-offline-import-local.md)。
- 本机副本的体积治理：不在本轮，只在测量里记录体积。
- 管理员在界面里修改配额：不做，配额由部署者配置。
- 通知表的类别与详情列、可空的变更请求列：[ADMIN-US-233](ADMIN-US-233-permission-change-feedback.md) 的迁移（阶段 3）已引入，本故事只加一个类别。
- 通知在顶栏铃铛里的呈现与筛选：[ADMIN-US-265](ADMIN-US-265-review-inbox-notifications-presence-in-shell.md)；265 交付之前，本故事产生的通知在现有的通知页里呈现。

## 验收标准

| #   | 前置条件                                                                                                                                                                     | 操作                                                                                                                                                                                     | 预期结果                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | 状态 |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| 1   | 按目标规模造出的空间：主干 5 万个版本、1 万条记录、每个版本改 5 条，隐式分支、隐式变更请求与合并预览各 5 万条；命令入口是 Edge Function，限额与线上相同                      | 运行规模基准：普通命令、推送上传、直接推送复合请求（改动 5 条、100 条与单次上限一档，默认 5000 条）、落后 1 个与 100 个版本的拉取、首次载入、起点落后 100 个版本的分支生成合并预览并合并 | 每一项有实测值（按 p95，每项不少于 200 个样本），并与技术笔记预算表的门槛逐项对照，与 1000 个版本规模的增幅一并记录；Edge 的 CPU 与内存各有实测值；结果文件放进计划的证据目录，结论（通过，或不通过及超标项与已用过的处置）写进验证记录 `space-scale-verification.md`。达标与否决定 ADMIN-US-261 与 ADMIN-US-266 能否进入本轮（技术笔记），不决定这一条能否通过                                                                                                                                                                                                                                   | ⬜   |
| 2   | 已有本机副本的成员；一个空间的主干有 5 万个版本，另一个有 1000 个版本；两处的云端都比本机多 3 个版本                                                                         | 分别拉取，记录服务端读取量与返回体积                                                                                                                                                     | 下载到的恰好是这 3 个版本及其带入的分支版本；返回字节数两个空间相同，5 万个版本那个空间的服务端读取块数不超过 1000 个版本那个的 1.2 倍；↓N、分支的「落后 n」与首次载入的「共 m 个版本」都与沿父链逐个计数的结果相等                                                                                                                                                                                                                                                                                                                                                                               | ⬜   |
| 3   | 升级前已有版本的空间，有成员的本机副本停在升级前的主干头                                                                                                                     | 连续执行两次迁移；该成员拉取；另一台新设备首次载入                                                                                                                                       | 主干上每个版本都有连续的位置序号，第二次迁移不产生变更；拉取与首次载入得到的版本与升级前的下发结果逐个相同；迁移的回滚与前向修复说明已登记，目录快照复验通过                                                                                                                                                                                                                                                                                                                                                                                                                                      | ⬜   |
| 4   | 需要审核的空间有管理员甲、乙与编辑者丙；主干版本数差 1 个版本到配额的 80%；有一条已获批准、可以合并的变更请求；丙有 1 条未推送的修改                                         | 甲合并那条变更请求；甲、乙打开通知与空间设置；丙点「推送」查看确认条后确认；断网后乙再打开一次空间设置；丙查看侧栏与通知                                                                 | 合并成功并使主干版本数越过 80%，甲、乙各收到一条「用量接近上限」通知（越线由甲触发，甲同样收到），写明哪一项、用量与配额，点开进入空间设置，丙不收到。用量区显示主干版本数与存储各自的用量、配额与百分比，数字带单位，并有上次读取时间，写明配额由部署方设置、需要提高时联系部署方；达到 80% 的一项用文字标明「接近上限」，侧栏「空间设置」菜单项带同样的文字标记；主干版本数超过首次载入提示阈值时写明新设备首次进入需要下载全部历史；断网后显示上次读到的值与时间，不发请求。丙的推送确认条写明空间的主干版本数已用到配额的多少、超过后推送会被拒，确认后推送照常成功；丙的侧栏没有「空间设置」 | ⬜   |
| 5   | 空间的主干版本数已达配额，需要审核；编辑者丙有 3 条未推送的修改；同一空间另开着一个标签页；另有一条已获批准、可以合并的变更请求；管理员甲在自己的分支上也有 1 条未推送的修改 | 丙点「推送」；随后发表一条评论并拉取；合并者合并那条变更请求；甲点「推送」；部署者用部署命令提高配额后，丙再点「推送」                                                                   | 丙的推送被拒：结果提示写明哪一项超限、当前用量与配额，写明请联系管理员并列出本空间的管理员名单；云端没有新增分支、版本或变更请求；3 条修改保留并仍计入 ↑N；「需要处理」出现一条超过配额的条目，可导出修改清单，另一个标签页不刷新即出现同一条；评论与拉取照常成功。合并成功，设置页如实显示主干版本数超过 100%。甲的推送同样被拒，提示写明配额由部署方设置、请联系部署方提高，不列管理员名单。提高配额留一条审计，执行者显示为部署方；丙不刷新即可再推送，推送成功后条目消失                                                                                                                      | ⬜   |
| 6   | 空间已达配额；管理员、编辑者、只读成员与非成员各有一个有效会话                                                                                                               | 编辑者与只读成员绕过界面直接向命令入口发送上传命令；管理员向命令入口发送设置配额的命令，并直接改写工作区行上的配额覆盖值；非成员读取该空间的用量                                         | 编辑者的上传被服务端以超过配额拒绝，只读成员的被以没有编辑权拒绝；命令入口没有设置配额的命令，管理员的命令被拒，直接改写也被拒；配额、版本数与用量都不变；非成员读不到该空间的用量                                                                                                                                                                                                                                                                                                                                                                                                                | ⬜   |
| 7   | 每名成员的分支用量份额为配额的 20%；编辑者丙推送到分支的版本数已达份额，编辑者丁远低于份额；空间的主干版本数与存储都未达配额                                                 | 丙点「推送」；丁点「推送」；以丙的有效会话绕过界面直接调用上传                                                                                                                           | 丙的推送被拒：结果提示写明已达本人在本空间的分支用量份额（哪一项、用量与份额），出路同 AC#5（导出修改清单、联系管理员），「需要处理」里有一条，修改保留并仍计入 ↑N；绕过界面的上传同样被服务端以超过份额拒绝，云端没有新增分支或版本。丁的推送成功，空间与其他成员不受丙影响                                                                                                                                                                                                                                                                                                                      | ⬜   |
| 8   | 部署环境的三种配置：配额或份额比例取值不合法（负数、小数、非数字，或份额不在 1～100 之间）；没有给出配额；没有给出份额比例                                                   | 分别启动命令入口、打开空间设置                                                                                                                                                           | 取值不合法时命令入口启动即报配置错误并指出变量名，不带着错误取值运行；没有给出配额或份额比例时按部署手册写明的默认值生效，设置页显示的就是这个值                                                                                                                                                                                                                                                                                                                                                                                                                                                  | ⬜   |
| 9   | 三端                                                                                                                                                                         | 以 Angular、React、Vue 三个应用为目标运行同一份用例：设置页用量区、接近上限的标记、通知与推送确认条上的提示、超限与超份额时按角色给出的结果提示与「需要处理」条目                        | 位置、文案、testid 与结果一致，任一端缺入口即失败；服务端、迁移与规模基准与框架无关，注明只跑一份                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | ⬜   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据：尚未实现。交付时按 AC 编号补测试文件与复验命令，三端各有同层证据；AC#1 链接验证记录。

## 技术笔记

**目标规模与造数**

- 主干 5 万个版本：按每天 50 次直接推送算约 1000 天，按每天约 137 次算一年。每个主干版本对应 1 个分支版本、1 条隐式分支、1 条隐式变更请求、1 份合并预览；主干记录 1 万条；每个版本改 5 条（与现有基准的 `changedPerCommit` 一致）；回执、审计、通知沿用 ADMIN-US-217 AC#6 的规模。
- 逐个经命令造 5 万次合并不现实。历史经迁移所有者连接批量写入，只造规模、不经命令，做法同 `deploy/scripts/retention-check.mjs` 的 `seed()`；被测请求全部经 Edge Function。测量之前先 `VACUUM ANALYZE`（基准已有 `BENCH_VACUUM=1`），否则毫秒级命令的差异会被统计信息过期主导（ADMIN-US-218 AC#1 的结论）。

**预算表（提案，登记在计划「待产品负责人确认的决策」的「阈值」组，确认后生效）**

| 指标                                                       | 门槛（目标规模下）                                                               | 口径与出处                                                     | 是否决定 261、266 |
| ---------------------------------------------------------- | -------------------------------------------------------------------------------- | -------------------------------------------------------------- | ----------------- |
| 普通命令（评论、审核、已读、成员变更）                     | 服务端耗时 p95 不超过 50 毫秒                                                    | 沿用收敛计划第 3 节与 ADMIN-US-217 AC#6                        | 是                |
| 推送上传、直接推送复合请求，改动 5 条与 100 条             | 服务端耗时 p95 不超过 300 毫秒                                                   | 沿用「改动 100 条的上传或合并在 300 毫秒以内」                 | 是                |
| 直接推送复合请求，单次上限一档（默认 5000 条）             | Edge CPU 不超过 1.5 秒，内存不超过 128 MB                                        | ADMIN-US-226 第 6 项验证的门槛与它定下的上限，在目标规模上复测 | 是                |
| 拉取下发，落后 1 个与 100 个版本                           | 单次调用服务端耗时 p95 不超过 100 毫秒；读取块数不随主干历史长度增长（见 AC#2）  | 新定                                                           | 是                |
| 起点落后 100 个版本的分支：生成合并预览并合并，改动 100 条 | 服务端耗时不超过 500 毫秒，Edge CPU 不超过 1.5 秒                                | 新定；成本与落后的版本数成正比                                 | 是                |
| 团队页读取                                                 | 不超过 50 KB，不随版本数与隐式记录数增长                                         | ADMIN-US-217 AC#6                                              | 是                |
| 一次直接推送（改动 5 条）的存储增量                        | 记录实测值                                                                       | 新定；用来换算存储配额的默认值                                 | 否                |
| 首次载入 5 万个版本                                        | 每页耗时不随已载入的页数增长（首末页相差不超过 20%）；总时长与本机副本体积记实测 | 新定；总时长受平台缺口「导入支持已知浅边界」限制               | 否                |

- 门槛按绝对值判定，每项不少于 200 个样本、取 p95。与 1000 个版本规模相比的增幅逐项记录作参考，不作门槛：普通命令今天只有几毫秒，20% 的相对容差落在统计噪声里，会无故判为不通过。
- 门槛项超出时的处置顺序：先用本故事范围内的手段（索引、位置序号、调低默认配额；单次上限按 V6 的规则下调，并回写 ADMIN-US-261 的 AC 与契约 C10）；仍不达标，ADMIN-US-261 与 ADMIN-US-266 标 Blocked，由产品负责人确认不进入本轮（C10）。这是两条故事的前提，不是本故事的验收条件：AC#1 验的是复测做完、结论与处置如实登记，本故事的增量下发、配额与用量显示照常交付，它们不依赖直接推送。
- 「起点落后的分支」一项不达标时不改合并算法，改为限制：起点落后超过 n 个版本的分支必须先更新分支才能生成合并预览（更新分支由 [ADMIN-US-256](ADMIN-US-256-update-branch-local-or-unreviewed.md) 提供），n 取实测达标的最大值。

**主干位置序号与增量下发**

- `admin_private.commits` 加一个可空列（建议 `mainline_seq`）：只有主干第一父链上的版本有值，根为 0，每次合并加一。合并事务写合并版本时填入（`server/pg-workspace.ts` 的写回）。合并已经持有主干引用的排他锁（固定锁顺序里的共享引用），序号取「当前主干头的序号加一」，不需要新锁。非空部分上建唯一索引。
- 已有的 `commits.seq` 是全表写入序（自增标识列），分支版本也占号，不能代替主干位置。
- 下发函数：读主干时按「序号大于已知头的序号」取一页；合并版本带入的分支版本沿第二父往回走，遇到带序号的版本即停，随它的合并版本一起下发。读分支时，已知集合的展开在遇到带序号的版本时停止。函数签名与返回形状 `{ head, more, commits }` 不变，客户端 `CollaborationReader.exchange()` 与 `client/team-tasks.ts` 的 `pull()` 不用改。ADMIN-US-239 给返回值加的「剩余版本数」字段保留：读主干时改为头的序号减已知头的序号；读分支时仍沿父链计数，分支只有起点之后的版本，长度不随主干历史增长。
- ↓N、落后数、首次载入的总数：[ADMIN-US-230](ADMIN-US-230-explicit-pull-visible.md) 的待拉取计数读取函数（同时给出已登记分支的落后数，[ADMIN-US-249](ADMIN-US-249-working-branch-and-branch-chip.md) 的分支芯片读它）与 ADMIN-US-239 的剩余版本数都先于本故事交付，届时沿第一父链逐个计数（成本与距离成正比）。本故事把其中的主干部分改为两个序号相减，口径与行为不变，AC#2 用对照断言。仅在此设备的分支的落后数在本机按分支起点与本机主干头计算、每次拉取落地时累加（C07，ADMIN-US-249），不经服务端，不受影响。
- 迁移：新增一个迁移文件。存量空间从根沿第一父链回填，已有值不动，可重复执行。按 ADMIN-US-217 的规则登记进 `deploy/migrations.json`（不登记则 `deploy-test` 不通过），回滚说明为「列可以留着，下发函数换回上一版」；`migration-check` 的目录快照随之更新。
- 证据口径：AC#2 的「读取量」取 `EXPLAIN (ANALYZE, BUFFERS)` 的读取块数，读取经与 PostgREST 等价的读取源（`server/pg-read.ts`）。

**配额与用量**

- 口径。主干版本数：主干第一父链上的版本个数，即主干头的位置序号（上一节），分支上的版本不计；它决定下发与首次载入的成本。存储：已接受版本（分支与主干）的修改单元内容字节数累计，写入时累加，不扫表，不含索引、审计与回执，放在版本行 `public.admin_workspace_versions`：每个写事务的最后一步本来就更新它（修订号与审计条数），用量在同一条语句里累加。每名成员的分支用量：该成员写入的分支版本个数与字节数（上传、另存为新分支、接替登记与直接推送写入的分支版本都算），放在成员行 `admin_private.members` 的两列，同一事务里累加；份额是空间两项配额的同一比例。
- 为什么这样分：版本不能删除或压缩（C09），用量只增不减。若分支版本也计入全空间的版本数，任何一名编辑者往自己的分支反复推送（或 ADMIN-US-239、ADMIN-US-267 的分批导入）都会耗尽全空间共享的额度，所有成员从此推送不了，管理员在界面里也无能为力。主干版本只经合并或直接推送产生，要合并权与审核；分支上的写入改由各人的份额兜住，一名成员至多占去份额那么多，空间与其他成员不受影响。
- 配额值。部署级默认值经函数环境给出（变量名实现时定，读取与校验放 `server/config.ts`）；个人空间的默认值由 [ADMIN-US-266](ADMIN-US-266-personal-space.md) 在同一处加一项，缺省与团队空间相同。按空间的覆盖值存在工作区行上，由部署命令设置（`server/bootstrap.ts` 新增模式），写审计。命令入口的专用角色对这一列只读：工作区行今天只对它开放 `schema_version`、`policy_version` 两列的 UPDATE（迁移 `202611180001_service_role.sql`），新列不加授权即可；版本行的存储用量列与成员行的两个分支用量列则要补进它的列级 UPDATE 授权（版本行今天只有 `revision`、`audit_count`）。[ADMIN-US-220](ADMIN-US-220-supabase-only-deployment.md) AC#4 的权限清单复验。默认值提案：主干版本数 5 万（AC#1 的规模），存储 1 GiB（按 AC#1 实测的单次增量换算后定），每名成员的分支用量份额 20%；份额比例同样由部署配置给出，校验 1～100 的整数。配额不得高于已复测通过的规模；提高之前先在更大的规模上复跑基准，写进部署手册。配额到顶之后的出路只有部署者提高配额（管理员与成员都改不了，也不能删除版本），部署手册与设置页用量区都写明这一点。
- 部署身份。设置配额是不经命令产生的审计动作（动作名建议 `set_quota`，由服务端导出常量），执行者记为部署身份：`actor_id` 写成固定前缀 `deploy:` 加这次运行的标识（流水线里就是发布 ID，单独运行时由命令生成并打印）。审计表的 `actor_id` 是文本列、没有外键；成员的用户标识是 UUID，不会以这个前缀开头，判定部署身份只看前缀。详情带空间改前与改后的两项配额覆盖值（没有覆盖时记为默认值）。[ADMIN-US-246](ADMIN-US-246-entity-space-declaration-schema-rollout.md) 的部署登记沿用同一写法。部署命令走仓储的同一条写回路径：修订号与审计条数加一，广播 `changed`，类别带 `audit` 与 [ADMIN-US-271](ADMIN-US-271-space-rename-archive-restore.md) 新增的「空间自身变化」（只带 `audit` 时客户端不重读空间行，`client/controller.ts` 的 `teamKinds` 不含它），在线客户端随之重读空间行，用量区、侧栏标记与「需要处理」里的超过配额条目不刷新即更新。推送等写入命令引起的用量变化随原有的 `tasks`、`shared` 类别重读，不用另加。
- 审计呈现。本故事先于 [ADMIN-US-259](ADMIN-US-259-space-audit-log.md) 交付：交付时在现有审计呈现（`client/pr-view.ts` 的 `auditLabels`）补「设置空间配额」的动作标签，执行者带 `deploy:` 前缀时显示为「部署方」；259 交付时把这一动作与部署身份并入它的事件文案登记表与「不经命令产生的审计动作」清单。
- 判定点。凡是写入新版本的命令都在写入之前判定，不做部分写入，三项按这个顺序：存储——本次写入之后超过配额即拒绝；写入者的分支用量——本次写入之后版本数或字节数超过份额即拒绝；主干版本数——直接推送按本次写入之后超过配额判定，其余写入（只写分支版本，不直接增加主干版本）在主干版本数已达配额时拒绝，免得新的内容再排进合并。判定写成一个函数，放在 `server/tasks.ts` 里：`upload` 与 `fork` 在调用 `acceptChain()` 之前调用它；[ADMIN-US-256](ADMIN-US-256-update-branch-local-or-unreviewed.md) 的接替登记命令（以及 [ADMIN-US-257](ADMIN-US-257-succeed-reviewed-branch-with-trace.md) 放开后的审核中接替，走同一条命令）同样写入新版本，也在调用 `acceptChain()` 之前调用它；ADMIN-US-261 的 `direct_push` 在它的第 3 步调用同一函数（早于第 5 步的 `acceptChain()`），不在 `acceptChain()` 里重复判定。256 与本故事同在阶段 4，后合入的一方接上接替登记这一处；`server/engine.spec.ts` 与 `repository.integration.spec.ts` 各补一条「已达配额时接替登记被拒，云端没有新增分支登记、引用或版本」。在事务内读版本行与写入者的成员行判定；超限沿用现有错误码 `limit`，`details` 写明超限项（主干版本数、存储或本人份额）、用量与配额。并发口径：上面这次判定是事务内的普通读，只做快速失败，不加锁；按 [ADMIN-US-218](ADMIN-US-218-delta-commits-bounded-cost.md) 的锁顺序，不同任务的上传在到达版本行之前互不等待，两条并发上传可能同时读到未超限。硬上限由写回用量的累加语句兜住：写入者成员行的份额累加与版本行的存储累加（`server/pg-workspace.ts` 的 `publish()`）都带「累加后不超过配额」的条件，成员行在前、版本行在后，都排在任务引用之后。读已提交级别下，UPDATE 等到并发事务释放行锁后按提交后的新值重新求值条件，不成立即不命中，整笔回滚并按同一个 `limit` 拒绝。版本行 UPDATE 本来就是每个写事务的最后一步，成员行只在同一成员的并发写入之间互斥，所以不延长串行段，218 AC#4 的「不同任务并发上传不再串行」不受影响；也不在判定时对版本行 `FOR UPDATE` 并持有到提交。合并已上传的分支不判定（变更请求的合并、批准并合并、自动合并，以及 261 的 `merge_branch`）：它不带入新的上传内容，也不让在途的变更请求卡死；用量因此可以略超 100%，设置页如实显示。契约 C10 已按此写，登记为待产品负责人确认的决策。
- 接近上限的显示。设置页用量区与侧栏标记读工作区投影（`admin_workspaces` 加用量与配额列），随元数据自动刷新（C07）。设置页只有管理员能进（C08），而真正推送的是编辑者与合并者，所以任一项达到 80% 时，[ADMIN-US-229](ADMIN-US-229-explicit-push.md) 的推送确认条另加一句：哪一项已用到配额的多少、超过后推送会被拒；本人的分支用量达到份额的 80% 时同样提示。投影对有查看权的成员可读，确认条读同一份数据，不另发请求。AC#4 的「新设备首次进入需要下载全部历史」提示在主干版本数超过提示阈值时出现：阈值由部署配置给出，与配额一起在 `server/config.ts` 读取，默认值提案为 1 万个主干版本，按 AC#1 测得的首次载入总时长确认后写进部署手册。
- 接近上限的通知（契约 C07 的通知清单）。版本行累加用量的那条语句（`server/pg-workspace.ts` 的 `publish()` 里更新 `admin_workspace_versions`）带回累加前后的值；某一项从低于 80% 变为不低于 80% 时，在同一事务里给该空间持有 manage 的有效成员各写一条通知：类别「用量接近上限」（`kind` 取 `quota-near-limit`，登记进 `model.ts` 的通知类别清单），详情带越线项、用量与配额，变更请求列为空。这条通知说的是空间状态，不是对某个人这一步的回应：触发越线的人本身持有 manage 时同样收到（契约 C07「操作者本人不收到自己这一步的通知」的又一个例外）。通知表的类别、详情列与可空的变更请求列由 [ADMIN-US-233](ADMIN-US-233-permission-change-feedback.md) 的迁移引入，本故事只加类别，不改表结构。用量只增不减，配额不变时同一项只发一次；部署者提高配额后再次越过时再发；部署命令调低配额使某一项越过 80% 时，由该命令同样写一条。类型为个人的空间不写这条通知：个人空间没有通知铃铛（ADMIN-US-265 按空间类型不渲染），写给本人的通知看不到；由 [ADMIN-US-266](ADMIN-US-266-personal-space.md) 在同一写入点（`server/pg-workspace.ts` 的 `publish()`）按空间类型跳过，个人空间的接近上限只在设置页用量区与侧栏标记呈现。现有通知页（`client/notifications-view.ts`，今天每条都按变更请求渲染）补这一类的渲染，点开进入空间设置；ADMIN-US-265 交付后同一条进顶栏铃铛。这件事与「需要处理」里的超过配额条目是两件事，不互相扣除。
- 超限后的客户端：服务端拒绝 → 结果提示（[ADMIN-US-229](ADMIN-US-229-explicit-push.md)）→ 一条「需要处理」（契约 C07 的入口分工表已列出「超过上限或配额」）。条目类型 `quota-exceeded`，按 ADMIN-US-227 定下的最小形状（`id`、`kind`、`branchId`、`createdAt`、原因、出路）登记，经 [ADMIN-US-232](ADMIN-US-232-needs-attention-divergence-uncertain-session.md) 扩展后的来源接口进合集。事实来自服务端的拒绝，只有本机知道，按落盘的来源存进本机记录（按 用户 × 空间），其他标签页经 `storage` 事件跟随。`branchId` 为被拒的分支，条目不拦任何命令：配额提高后直接再点推送；推送成功，或工作区投影显示该项已低于配额时移除。出路是导出修改清单（[ADMIN-US-234](ADMIN-US-234-device-only-content-protection.md) 在同步中心待推送区的导出）加上按角色给出的联系对象：没有 manage 的成员看到「联系管理员」与本空间的管理员名单（取自成员列表）；持有 manage 的成员看到「配额由部署方设置，请联系部署方提高」，不列管理员名单（管理员自己也改不了配额）。超过本人份额时同样按角色给出。个人空间的出路文案由 ADMIN-US-266 区分。
- 设置页由 [ADMIN-US-243](ADMIN-US-243-space-settings-protection-stages.md) 建立（阶段 3）：`client/settings-view.ts` 与一张分区登记表（分区键、标题、所需的功能键、渲染函数）。本故事登记「用量与配额」分区，只读，所需功能与设置页其余分区相同（管理）。

**复测脚本与证据**

- `packages/collaboration/scripts/workspace-growth-benchmark.mjs`（`admin-collaboration:benchmark-growth`）：检查点今天默认 10、50、100、200 个版本（`BENCH_CHECKPOINTS`），加 5 万一档与批量造数；新增下发与首次载入两项测量。
- `packages/collaboration/scripts/edge-resource-benchmark.mjs`（`admin-collaboration:benchmark-edge`）：`BENCH_COMMITS` 默认 1000，提高到目标规模；直接推送复合请求那一档由 ADMIN-US-226 第 6 项验证加入，本故事复用。
- `deploy/scripts/retention-check.mjs`（`rxdb-admin-template:retention-check`）：造数加上隐式形状的分支、变更请求与合并预览各 5 万条，团队页读取与审计分页在这一规模上复测，ADMIN-US-217 AC#6 复验；归档前后的对照随 ADMIN-US-261 的隐式记录归档加入。
- 结果数据放 `requirements/plans/evidence/`；结论与预算表的对照写进一份验证记录（新增 `requirements/plans/space-scale-verification.md`，并在 `plans/README.md` 登记）。ADMIN-US-261 交付时用正式的直接推送命令在同一规模复跑复合请求三档，结果追加进这份记录。

**三端对称**

- 服务端、迁移与规模基准与框架无关，只有一份。界面有四处：设置页的用量区与侧栏标记，随 ADMIN-US-243 的设置页走同一份用例与 testid；通知页里的「用量接近上限」，是协作包的一份原生 DOM，三端挂同一个；推送确认条上的接近上限提示，以及超限时的结果提示与「需要处理」条目，来自内核与同步中心（[ADMIN-US-227](ADMIN-US-227-sync-workbench-kernel-bindings-header.md)、[ADMIN-US-229](ADMIN-US-229-explicit-push.md)、[ADMIN-US-231](ADMIN-US-231-sync-center.md) 的三端同名绑定），本故事只加一种条目类型、一种通知类别与文案（中英文，进 `src/messages.ts`）。
- testid（登记进 ADMIN-US-227 的契约）：用量分区 `settings-usage`，两项 `settings-usage-item` 带 `data-item`（`versions`、`storage`）与 `data-near-limit`；首次载入提示 `settings-usage-history-hint`；侧栏「空间设置」上的文字标记 `menu-settings-near-limit`；推送确认条上的接近上限提示 `push-confirm-quota-hint`（带 `data-item`：`versions`、`storage`、`member-share`）；「需要处理」条目沿用 `attention-item`，`data-kind` 取 `quota-exceeded`（带 `data-scope`：`space` 或 `member`），动作 `attention-action` 的 `data-action` 取 `export`；结果提示与条目里的联系对象 `quota-contact`（带 `data-contact`：`admins` 时内含管理员名单，`deployer` 时不列名单）；通知行的 `data-notice-kind` 取 `quota-near-limit`。

## 实现文件

- `rxdb-admin-template/supabase/migrations/`（新增一个迁移）—— 主干位置序号列、索引与回填；下发函数改写；版本行的存储用量列、成员行的两个分支用量列及专用角色对它们的列级 UPDATE 授权；工作区行的配额覆盖值；工作区投影加用量与配额
- `rxdb-admin-template/packages/collaboration/src/server/pg-workspace.ts` —— 合并写回时填主干位置序号；版本行与成员行累加用量并带回前后值；越过 80% 时写「用量接近上限」通知
- `rxdb-admin-template/packages/collaboration/src/server/tasks.ts` —— 配额判定函数（存储、本人份额、主干版本数三项），`upload`、`fork` 与 ADMIN-US-256 的接替登记在 `acceptChain()` 之前调用，供 261 的 `direct_push` 复用
- `rxdb-admin-template/packages/collaboration/src/server/config.ts` —— 命令入口启动时读取并校验配额默认值、份额比例与首次载入提示阈值，不合法即报配置错误
- `rxdb-admin-template/packages/collaboration/src/server/bootstrap.ts` —— 新增一种模式：设置某个空间的配额
- `rxdb-admin-template/packages/collaboration/src/server/repository.ts` —— 设置配额的写回入口：以部署身份写审计、修订号加一并广播
- `rxdb-admin-template/packages/collaboration/project.json` —— 设置配额的 Nx 目标
- `rxdb-admin-template/packages/collaboration/src/reader.ts`、`rxdb-admin-template/packages/collaboration/src/rows.ts` —— 工作区行带用量与配额；本人的分支用量与份额
- `rxdb-admin-template/packages/collaboration/src/client/push-confirm.ts`（由 ADMIN-US-229 新增）—— 确认条上的接近上限提示
- `rxdb-admin-template/packages/collaboration/src/client/settings-view.ts`（由 ADMIN-US-243 新增）—— 登记「用量与配额」分区
- `rxdb-admin-template/packages/collaboration/src/client/attention.ts`（由 ADMIN-US-227 新增、ADMIN-US-232 扩展）—— 登记 `quota-exceeded` 条目类型
- `rxdb-admin-template/packages/collaboration/src/client/notifications-view.ts` —— 渲染「用量接近上限」通知，点开进入空间设置
- `rxdb-admin-template/packages/collaboration/src/client/pr-view.ts` —— `auditLabels` 补「设置空间配额」，部署身份显示为「部署方」（259 交付前的呈现）
- `rxdb-admin-template/packages/collaboration/src/model.ts` —— 通知类别清单（ADMIN-US-233 新增）登记 `quota-near-limit`
- `rxdb-admin-template/packages/collaboration/src/messages.ts` —— 用量、接近上限、超过配额与通知的英文词条
- `rxdb-admin-template/packages/collaboration/src/server/engine.spec.ts` —— 配额判定覆盖上传、分叉与接替登记三处调用点
- `rxdb-admin-template/packages/collaboration/src/server/repository.integration.spec.ts` —— 序号连续、配额判定（含已达配额时接替登记被拒、云端零残留）与并发合并的集成用例；同一空间两条并发上传同时越过存储配额、同一成员两条并发上传同时越过本人份额：各只有一条成功，用量不超过配额，被拒的一条云端零残留
- `rxdb-admin-template/packages/collaboration/scripts/workspace-growth-benchmark.mjs`、`rxdb-admin-template/packages/collaboration/scripts/edge-resource-benchmark.mjs` —— 目标规模一档、批量造数、下发与首次载入测量
- `rxdb-admin-template/deploy/scripts/retention-check.mjs` —— 隐式形状记录的规模
- `rxdb-admin-template/deploy/migrations.json`、`rxdb-admin-template/deploy/README.md` —— 新迁移的回滚说明；配额与份额的配置、配额到顶后的出路、规模边界、部署总量与注册控制
- `rxdb-admin-template/packages/collaboration/README.md` —— 存储表说明与容量边界
- `rxdb-admin-template/requirements/plans/space-scale-verification.md`（新增）、`rxdb-admin-template/requirements/plans/evidence/`、`rxdb-admin-template/requirements/plans/README.md` —— 复测结论、数据与登记
- `rxdb-admin-template/packages/collaboration/e2e/shell/`（由 ADMIN-US-225 新增的目录）—— AC#4～AC#7 的三端共用用例

## References

- [同步、空间与分支体验重做：方案与实施计划](../../plans/sync-workbench-redesign-tasks.md)（风险「直接推送把合并变成高频」、平台缺口「导入支持已知浅边界」）
- [协作共享契约](../../collaboration-contract.md#下一版规则)：C07（需要处理与通知的分工）、C09（版本只增不删）、C10（单次上限、配额与前提）
- [决策记录](../../decisions.md)：D-09、D-12、D-19、D-21
- [ADMIN-EPIC-007](../../epics/ADMIN-EPIC-007.md)
- 前置：[ADMIN-US-229 顶栏显式推送](ADMIN-US-229-explicit-push.md)
- 前置：[ADMIN-US-217 协作服务生产部署与运维闭环](ADMIN-US-217-production-deployment-operations.md)（AC#6 保留期与预算、AC#1 与 AC#8 的迁移规则）
- 前置：[ADMIN-US-218 差量提交与有界命令成本](ADMIN-US-218-delta-commits-bounded-cost.md)（AC#1、AC#3）
- 既有测量：[ADMIN-US-220 协作服务只部署 Supabase 即可运行](ADMIN-US-220-supabase-only-deployment.md)（AC#3）、[协作后端收敛实施计划](../../plans/collaboration-convergence-tasks.md)（第 3 节预算）
- 以本故事为前提：[ADMIN-US-261 直接推送到主干](ADMIN-US-261-direct-push-to-main.md)（另负责隐式记录的保留与归档）、[ADMIN-US-266 个人空间：每个账号自带、推送即上云](ADMIN-US-266-personal-space.md)
- 前置：[ADMIN-US-226 阶段 0 技术验证与平台缺口立项](ADMIN-US-226-tech-validation-platform-gap-stories.md)（V6 的测量专用入口与单次上限）、[ADMIN-US-230 顶栏显式拉取](ADMIN-US-230-explicit-pull-visible.md)、[ADMIN-US-232 需要处理](ADMIN-US-232-needs-attention-divergence-uncertain-session.md)、[ADMIN-US-239 首次载入、离线浏览与从本机数据导入](ADMIN-US-239-first-load-offline-import-local.md)、[ADMIN-US-243 空间设置](ADMIN-US-243-space-settings-protection-stages.md)
- 前置：[ADMIN-US-271 空间改名、归档与恢复](ADMIN-US-271-space-rename-archive-restore.md)（「空间自身变化」广播类别）
- 前置：[ADMIN-US-233 权限变化的即时反馈](ADMIN-US-233-permission-change-feedback.md)（通知表的类别与详情列、`model.ts` 的通知类别清单，阶段 3 交付）
- 相关：[ADMIN-US-244 自助创建团队空间](ADMIN-US-244-self-serve-team-space-lifecycle.md)（每个账号可建空间数的限制）
- 相关：[ADMIN-US-227 同步工作台内核、三端同名绑定与顶栏同步组](ADMIN-US-227-sync-workbench-kernel-bindings-header.md)（需要处理条目的最小形状）、[ADMIN-US-234 只在此设备的内容：退出拦截、导出与移除](ADMIN-US-234-device-only-content-protection.md)（导出修改清单）、[ADMIN-US-246 实体接入空间](ADMIN-US-246-entity-space-declaration-schema-rollout.md)（沿用部署身份）、[ADMIN-US-259 空间审计日志](ADMIN-US-259-space-audit-log.md)（事件文案登记表）、[ADMIN-US-253 分支管理](ADMIN-US-253-branch-management.md)、[ADMIN-US-256 更新分支](ADMIN-US-256-update-branch-local-or-unreviewed.md)、[ADMIN-US-265 变更请求收件箱、通知与在线成员进入外壳](ADMIN-US-265-review-inbox-notifications-presence-in-shell.md)
- 文档：[协作包运行说明](../../../packages/collaboration/README.md)、[部署手册](../../../deploy/README.md)
