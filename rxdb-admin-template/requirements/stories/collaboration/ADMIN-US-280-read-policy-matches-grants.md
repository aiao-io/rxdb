---
id: ADMIN-US-280
title: 读策略与授权函数同口径：邮箱未验证的成员读不到工作台数据
status: Backlog
priority: Medium
epic: ADMIN-EPIC-004
created: 2026-12-11
updated: 2026-12-11
tags: [admin, security, permission, supabase, collaboration]
dependsOn: [ADMIN-US-224]
capabilities: []
---

# 用户故事：读策略与授权函数同口径

## 作为/我想要/以便

**作为** 工作台管理员
**我想要** 服务端的读取判定与授权函数、引擎用同一个口径认成员：授权函数不认的账号，经只读投影、读取函数与私有频道也读不到工作台数据
**以便** 「这个人现在能不能读」只有一个答案，不会出现界面与命令都不认他、数据却读得到的情况

## 背景

- 来源：[D-36](../../decisions.md#d-36按实体定写入模式直写实体走日志同步公开商品对访客可读) 第 7 项，规则见[共享契约](../../collaboration-contract.md#c14写入模式直写实体与公开投影) C14「授权与分区」。产品负责人选了单独立故事：它改的是已交付的行为，单独评审，不并进混合写入的其他故事。归属 [ADMIN-EPIC-004](../../epics/ADMIN-EPIC-004.md)。
- 现状：授权函数 [`rxdb_caller_grants()`](../../../supabase/migrations/202611290001_rxdb_caller_grants.sql) 与引擎的 `authorize()` 都要求成员启用、带 read、邮箱已验证，[ADMIN-US-224](ADMIN-US-224-team-database-standard-grants.md) AC#7 逐项比对过。读取一侧的 [`can_read()`](../../../supabase/migrations/202611160001_collaboration.sql) 只看成员行（启用且带 read），不看邮箱验证；`can_manage()`、`can_read_topic()`、`admin_workspaces` 视图与邀请预览的函数直接读成员行的同一列。
- 实测（[验证记录](../../plans/mixed-write-verification.md#顺带发现的)）：邮箱未验证的成员调用授权函数得到空结果，经 REST 却读得到 `shared_records`。
- 这种账号很少见：登录走邮箱验证码，邀请只认已验证邮箱（契约 C01），成员都是验证过才加入的。所以这是口径收口，不是日常路径。
- 没有整条改写的已交付 AC。[ADMIN-US-203](ADMIN-US-203-permission-server-isolation.md) 与 [ADMIN-US-219](ADMIN-US-219-supabase-native-read-realtime.md) 的读取 AC 里，「成员」收紧为授权函数认的成员；交付时在[旧 AC 连续性对照表](../../ac-continuity.md)相应行的说明里写明。

## 范围边界

### In Scope

- 读取判定与授权函数同口径（成员启用、带 read、邮箱已验证）：覆盖 `can_read()`，以及迁移里直接读成员行来放行读取的每一处，逐处列出并处置
- 同口径核对：对 ADMIN-US-224 AC#7 的八类人，读取判定放行与授权函数交出这个工作台逐项一致
- 三端：邮箱未验证的成员登录后按非成员处理，停在「还不是成员」页
- 新的幂等产品迁移，登记进 `deploy/migrations.json`

### Out of Scope

- 专门的「邮箱未验证」提示页与重新验证的入口：出现真实用户踩到的信号时另立
- 邀请接受的校验（契约 C01 已要求已验证邮箱，不变）
- 引擎与授权函数：它们已经是这个口径，不改
- 直写表与公开投影的读策略：它们读分区函数，分区函数读授权函数，口径由 [ADMIN-US-281](ADMIN-US-281-mixed-install-set.md) 与 [ADMIN-US-284](ADMIN-US-284-direct-write-orders.md) 验收

## 验收标准

| #   | 前置条件                                                                                                                       | 操作                                                                                                              | 预期结果                                                                   | 状态 |
| --- | ------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- | ---- |
| 1   | 工作台有管理员、编辑者、只读成员；另有一名成员的账号邮箱未验证，持有有效会话；另有一个登录的非成员                             | 邮箱未验证的成员经 REST 读 `shared_records` 与每一个 `admin_*` 投影，调用提交交换等读取函数，订阅工作台的私有频道 | 读取得到空结果或被拒，订阅被拒；与登录的非成员做同样操作的结果逐项相同     | ⬜   |
| 2   | 同 AC#1 的前置                                                                                                                 | 管理员、编辑者、只读成员重复同样的读取与订阅                                                                      | 与改动前一致：读得到各自有权读的全部数据，订阅成功                         | ⬜   |
| 3   | ADMIN-US-224 AC#7 的八类人（管理员、编辑者、审核者、只读者、被撤的、只有 edit 没有 read 的、邮箱未验证的、非成员）与两个工作台 | 逐人逐工作台比对：读取判定是否放行，授权函数是否交出这个工作台                                                    | 两者逐项一致，没有「授权函数不认、读取放行」或相反的组合                   | ⬜   |
| 4   | 邮箱未验证的成员；随后他的邮箱通过验证，期间没有任何成员命令                                                                   | 验证前后各读一次                                                                                                  | 验证前读不到；验证后读得到，成员行、权限与授权代次都没有变化               | ⬜   |
| 5   | 邮箱未验证的成员持有 manage                                                                                                    | 经 REST 读邀请记录                                                                                                | 得到空，与登录的非成员相同                                                 | ⬜   |
| 6   | 三端（Angular / React / Vue）；邮箱未验证的成员登录                                                                            | 运行同一份用例：登录后进入应用，再直接打开实体页与变更请求页的地址                                                | 三端都停在「还不是成员」页，不显示任何工作台数据；结果、文案与 testid 一致 | ⬜   |
| 7   | 干净的库；另有一个没有认证服务的临时 PostgreSQL                                                                                | 各连续执行两次产品迁移，前者再运行迁移核对                                                                        | 两处的第二次都不报错、不产生结构变化                                       | ⬜   |
| 8   | [ADMIN-US-248](ADMIN-US-248-space-scale-quota-retention.md) AC#1 的目标规模工作台                                              | 改动前后各运行一次它的规模基准，取拉取与首次载入两项                                                              | 两项的实测值仍在 248 登记的预算内                                          | ⬜   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据：尚未开始。交付时按 AC 编号补测试文件与复验命令。AC#3 在既有的同口径集成用例上扩展读面，AC#1、AC#2、AC#5 要在带 PostgREST 与 Realtime 的一次性栈上以真实账号验证，AC#6 在三端全栈用例里。

## 技术笔记

- 两种做法，落地时二选一并写回本节。其一，把邮箱验证并进 `can_read()` 等判定函数，每次判定查一次认证服务的用户表，写法与授权函数相同，改动最小。其二，把「邮箱已验证」做成成员行上可以直接读的事实，判定不再跨表，但要处理它与认证服务之间的一致。
- `can_read()` 现在是 SQL 函数，建函数时就解析函数体。集成用例跑在没有认证服务的临时 PostgreSQL 上，那里没有用户表；授权函数为此用了 plpgsql（函数体在调用时才解析，见它的迁移头注）。走第一种做法时 `can_read()` 要同样处理，AC#7 把关。
- 要逐处处置的清单，以实现时对迁移的全文检索为准：`can_read()`、`can_manage()`、`can_read_topic()`、`admin_workspaces` 视图、邀请预览与拒绝的函数。它们有的经 `can_read()` 判定，有的直接读成员行的 `can_read` 列。
- 性能：读取判定写在行级策略与视图条件里，可能逐行执行。改动之后按 AC#8 复测；超出预算时把判定收进每条语句只算一次的写法。
- 夹具：[`caller-grants.integration.spec.ts`](../../../packages/collaboration/src/server/caller-grants.integration.spec.ts) 已有八类人，AC#3 在它上面扩展。三端用例需要一个持有有效会话而邮箱未验证的成员，由全栈基座的夹具服务在登录之后改出来。
- 界面不加新页面：邮箱未验证的成员读不到自己的成员行，三端按现有逻辑进入「还不是成员」页。

## 实现文件

- `rxdb-admin-template/supabase/migrations/`（新增一个迁移，登记进 `deploy/migrations.json`）— 读取判定的口径
- `rxdb-admin-template/packages/collaboration/src/server/caller-grants.integration.spec.ts` — 八类人的读面比对
- `rxdb-admin-template/packages/collaboration/e2e/` 与 `scripts/e2e-fixtures.mjs` — 邮箱未验证的成员的三端用例与夹具
- `rxdb-admin-template/requirements/ac-continuity.md` — ADMIN-US-203、ADMIN-US-219 相应行的说明

## References

- [D-36 按实体定写入模式](../../decisions.md#d-36按实体定写入模式直写实体走日志同步公开商品对访客可读)
- [共享契约 C14](../../collaboration-contract.md#c14写入模式直写实体与公开投影)
- [混合写入验证记录](../../plans/mixed-write-verification.md)
- [ADMIN-US-224 团队库接入标准 Supabase 适配器](ADMIN-US-224-team-database-standard-grants.md)
- [ADMIN-EPIC-004](../../epics/ADMIN-EPIC-004.md)
