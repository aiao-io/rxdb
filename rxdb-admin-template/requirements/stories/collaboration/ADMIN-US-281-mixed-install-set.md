---
id: ADMIN-US-281
title: 安装集加入平台的日志同步 SQL：安装顺序、分区函数与安装集核对
status: In Progress
priority: High
epic: ADMIN-EPIC-011
created: 2026-12-11
updated: 2026-12-13
tags: [admin, supabase, deployment, sync, security, collaboration]
dependsOn: [ADMIN-US-279, ADMIN-US-217, ADMIN-US-224, ADMIN-US-225]
capabilities: [rxdb:US-033, rxdb:US-225, rxdb:US-234]
---

# 用户故事：安装集加入平台的日志同步 SQL

## 作为/我想要/以便

**作为** 部署 Admin 模板的运维负责人
**我想要** 每个 Admin 部署都按同一个顺序装平台的日志同步 SQL 与产品迁移，授权与分区各只有一个来源，装完有一条核对告诉我装对了
**以便** 直写实体与公开投影有可用的同步底座，同时不因为多装了一套 SQL 而放宽任何账号的权限

## 背景

- 来源：[D-36](../../decisions.md#d-36按实体定写入模式直写实体走日志同步公开商品对访客可读) 第 5 项，规则见[共享契约](../../collaboration-contract.md#c14写入模式直写实体与公开投影) C14「授权与分区」，设计见[实施计划](../../plans/mixed-write-tasks.md#服务端的安装集)。归属 [ADMIN-EPIC-011](../../epics/ADMIN-EPIC-011.md)，是 [ADMIN-US-282](ADMIN-US-282-catalog-via-pr-public-projection.md) 与 [ADMIN-US-284](ADMIN-US-284-direct-write-orders.md) 的前置。
- 现状：Admin 的库只装产品迁移（[ADMIN-US-224](ADMIN-US-224-team-database-standard-grants.md) AC#6），三端全栈用例的一次性栈跑完会核对 `public` 里 RxDB 的对象只有授权函数。
- 设计验证（[验证记录](../../plans/mixed-write-verification.md#计划的安装集上观察到的)）：平台的系统表、同步函数、工具函数三份脚本加生产权限脚本，不带测试夹具能装；原版产品迁移随后装上。重跑工具函数脚本之后授权函数回到平台默认，成员失去工作台的授权；产品迁移全量重跑之后恢复。
- 前置 [ADMIN-US-279](ADMIN-US-279-read-only-projection-views.md)：平台的[系统表脚本](../../../../docker/sql/01-rxdb-system-tables.sql)在末尾对 `public` 里已有的表与视图整库授权，同一段还关掉平台的日志表、分支表与远端身份表的行级安全（脚本自己标明这一段只给测试环境）。279 让整库授权之后 `admin_*` 投影仍写不进，它不管平台自己的表：在已有数据的库上执行这份脚本，工作台分区的日志元数据与远端身份就失去保护，把它们收回来的是平台的生产权限脚本，不是产品迁移。所以本故事的安装步骤不让这一段状态落到已有数据的库上：系统表脚本只在空库的首次安装里执行，并与生产权限脚本同一个事务。
- 改写的已交付 AC：ADMIN-US-224 AC#6 的前置「只部署产品迁移」与预期里「也没有 `rxdb_mutations` 等直写入口」；[ADMIN-US-217](ADMIN-US-217-production-deployment-operations.md) AC#1 的前置「干净的 Supabase 项目」改为先装平台同步 SQL 的项目；[部署手册](../../../deploy/README.md#最小部署面admin-us-267)的最小部署面。224 AC#6 里「工作台副本的连接只调用授权函数，没有变更频道订阅与日志表自检」不变，由本故事 AC#7 继续验收。交付时在原 AC 旁加注并更新[旧 AC 连续性对照表](../../ac-continuity.md)；仍是 Backlog 的 [ADMIN-US-270](ADMIN-US-270-hosted-supabase-reverification.md) AC#3 的前置同批改。
- 根需求：根 epic-015 与 epic-017 的措辞修订随 D-36 起草、签字后生效。本故事交付时核对两份根文档写的安装集与实际一致。

## 范围边界

### In Scope

- 安装顺序固定：平台的日志同步 SQL（[系统表](../../../../docker/sql/01-rxdb-system-tables.sql)、[同步函数](../../../../docker/sql/02-rxdb-sync-functions.sql)、[工具函数](../../../../docker/sql/04-rxdb-utils-functions.sql)与[生产权限脚本](../../../../docker/sql/production/rxdb-change-grants.sql)）在前，产品迁移在后，读仓库根 `docker/sql` 的同一份文件，不复制
- 一份安装清单：发布流水线、本地预演栈、本地开发环境、全栈用例的一次性栈、协作包的集成用例与基准脚本都经它安装，区分首次安装与重复执行；没有任何入口绕过它只装产品迁移
- 首次安装只面向空库（既没有平台对象也没有 `admin_private`）：平台的四份脚本在同一个事务里执行，任一份失败整体回滚；安装集核对通过之前不发布函数与三端产物
- 起点判定：安装步骤先判定库的起点。空库走首次安装，已按本安装集装好的库走升级；只装了产品迁移的库、平台对象装到一半的库一律停止并报告，不执行系统表脚本
- 产品迁移覆盖分区函数 `rxdb_caller_buckets()`：访客得到 `public`；登录账号得到 `public`、自己的 `user:` 区与自己持有 read 的工作台，分区键就是作用域键
- 安装集核对，取代「只有授权函数」的核对：平台对象齐全，没有测试夹具与 demo 的对象；授权函数与分区函数是产品迁移的版本；访客、登录账号与专用角色能执行的平台函数、对平台表的权限与登记的基线一致；平台的日志表、分支表与远端身份表开着行级安全，策略与基线一致。有偏差时逐表、逐函数指出
- 登记同步的办法：产品迁移给一张表登记同步时经同一个辅助步骤。没有登记过的照常登记；登记表里的映射、分区列与表上的两个同步触发器都与预期一致时不再调用平台的登记函数；登记过而有偏差时失败并指出偏差，由显式的修复步骤处理。[ADMIN-US-282](ADMIN-US-282-catalog-via-pr-public-projection.md) 与 [ADMIN-US-284](ADMIN-US-284-direct-write-orders.md) 的迁移用它
- 升级顺序：平台 SQL 按平台的升级指引升级（不重跑系统表脚本），之后紧接着重跑产品迁移，由流水线保证，手册写明
- 迁移核对与结构基线改为覆盖新的安装集；迁移核对的数据摘要加上平台的同步登记表与日志表（含时间戳）
- 文档：部署手册的最小部署面、产品 README 与协作包 README 里一次性栈的说明

### Out of Scope

- 直写表、公开投影与三端页面（ADMIN-US-282～284）
- 改平台 SQL 与公共包
- 把平台 SQL 复制进产品目录：模板脱离仓库单独分发时再解决
- 保留「只装产品迁移」的部署形态
- 给只装了产品迁移的库原地补装平台 SQL：产品没有存量部署（[D-31](../../decisions.md#d-31首发无需旧版本升级)），本地栈与预演栈从零重建。确有需要时另立，前提是先核验目标库已装 279 的拒写触发器，并把系统表脚本与生产权限脚本放进同一个事务
- 平台的测试夹具脚本与 demo 的 SQL：不装进 Admin 的库

## 验收标准

| #   | 前置条件                                                                                                                         | 操作                                                                                                                                                                                                                                                                               | 预期结果                                                                                                                                                                                                                                              | 状态 |
| --- | -------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| 1   | 空的 Supabase 项目（本地预演栈从零建起）                                                                                         | 按发布流水线部署一次，再运行既有的部署后协作验收                                                                                                                                                                                                                                   | 先装平台的日志同步 SQL（四份脚本同一个事务），再装产品迁移，安装集核对通过之后才发布函数与三端产物；登录、邀请、推送、送审、合并与实时通知照常                                                                                                        | ⚠️   |
| 2   | 同 AC#1，部署完成                                                                                                                | 运行安装集核对                                                                                                                                                                                                                                                                     | 平台的系统表、同步函数与工具函数都在；没有测试夹具与 demo 的表、函数与种子数据；`rxdb_caller_grants()` 与 `rxdb_caller_buckets()` 是产品迁移的版本                                                                                                    | ⚠️   |
| 3   | 同 AC#1；工作台有管理员、编辑者、只读成员，另有一名邮箱未验证的成员、登录的非成员与访客                                          | 各自调用分区函数与授权函数                                                                                                                                                                                                                                                         | 分区函数：访客只得到 `public`；非成员与邮箱未验证的成员得到 `public` 与自己的 `user:` 区；三名成员另得到这个工作台的分区。授权函数：访客被拒；邮箱未验证的成员得到空；登录的非成员只得到自己的 `user:` 区（读写）；成员另得到这个工作台与自己的权限   | ⚠️   |
| 4   | 同 AC#3 的前置                                                                                                                   | 登录的非成员、邮箱未验证的成员与访客请求这个工作台分区的日志与快照                                                                                                                                                                                                                 | 被拒，原因是分区未授权；不返回任何行                                                                                                                                                                                                                  | ⚠️   |
| 5   | 部署完成                                                                                                                         | 只执行平台升级的那一半（平台的增量脚本、同步函数、工具函数与生产权限脚本，同一个事务，不执行系统表脚本），不接着跑产品迁移；读编辑者的授权与分区并运行安装集核对；随后重跑产品迁移，再做一遍                                                                                       | 两次之间编辑者失去这个工作台的授权与分区，没有任何账号对工作台数据多出权限，核对失败并指出授权函数与分区函数不是产品迁移的版本；产品迁移重跑之后授权与分区恢复，核对通过                                                                              | ⚠️   |
| 6   | 部署完成；夹具以迁移所有者身份写一条这个工作台分区的日志；记下产品表的数据摘要、平台日志表的行（不计更新时间）与远端身份         | 误操作：对已部署的库重跑平台的系统表脚本（平台的升级指引要求升级时不重跑它）；只读成员经 REST 改自己的成员行、写主干记录；运行安装集核对；随后按顺序重跑平台的生产权限脚本与产品迁移，再运行一次核对；最后由访客与登录的非成员读这个工作台分区的日志、改远端身份，并比对记下的数据 | 改成员行被拒（ADMIN-US-279），主干记录写不进；第一次核对失败并逐表指出偏差：平台的日志表、分支表与远端身份表的行级安全被关掉，`public` 里各表与视图多出来的表权限；重跑之后核对通过，访客与非成员读不到那条日志、改不了远端身份；数据与误操作之前相同 | ⚠️   |
| 7   | 部署完成；成员登录并进入工作台                                                                                                   | 记下页面打到这个项目上的全部 RxDB 接口                                                                                                                                                                                                                                             | 工作台副本只调用授权函数：没有变更频道订阅，没有日志表自检，不调用 `rxdb_mutations`                                                                                                                                                                   | ⚠️   |
| 8   | 干净的库，先装平台的日志同步 SQL                                                                                                 | 连续执行两次产品迁移，再运行迁移核对                                                                                                                                                                                                                                               | 第二次不报错、不产生结构变化；产品表、平台的同步登记表与日志表的数据摘要（含时间戳）不变；结构基线覆盖新的安装集                                                                                                                                      | ⚠️   |
| 9   | 安装集核对的基线；夹具：让访客、登录账号或专用角色多出一个可执行的平台函数                                                       | 运行安装集核对                                                                                                                                                                                                                                                                     | 失败并指出是哪个函数、哪个角色                                                                                                                                                                                                                        | ✅   |
| 10  | 三端全栈用例入口                                                                                                                 | 运行 `rxdb-admin-template-fullstack-e2e:e2e`                                                                                                                                                                                                                                       | 一次性栈按同一个顺序安装；跑完执行的是安装集核对；三端既有用例的结果一致                                                                                                                                                                              | ⚠️   |
| 11  | 夹具：四个库。空库；只装了产品迁移的库；已按本安装集装好的库；平台对象装到一半的库（有系统表，没有同步函数，或没跑生产权限脚本） | 各运行一次产品的安装步骤                                                                                                                                                                                                                                                           | 空库走首次安装，核对通过；已装好的库走升级，不执行系统表脚本，核对通过；另两个库在执行任何平台脚本之前停止，报告判定依据与处置办法（从零重建），库里没有任何变化                                                                                      | ✅   |
| 12  | 空库；夹具：在平台四份脚本的任意一份里注入失败                                                                                   | 运行安装步骤；去掉注入再运行一次                                                                                                                                                                                                                                                   | 注入时整个事务回滚：库里没有任何平台对象，访客角色与登录角色在 `public` 里没有多出任何表权限，流水线停在这一步，不执行产品迁移也不发布；去掉注入之后安装成功、核对通过                                                                                | ⚠️   |
| 13  | 协作包里在临时库上安装的入口：服务端与客户端的集成用例、契约栈夹具、基准脚本                                                     | 运行协作包的全部集成用例与一项入口核对；另一场景加一个绕过清单、只调用 `applyMigrations()` 的入口（夹具）                                                                                                                                                                          | 每个入口都经同一份安装清单先装平台的日志同步 SQL、再装产品迁移，用例全部通过；后一场景入口核对失败并指出文件                                                                                                                                          | ✅   |
| 14  | 有历史数据的库：一张登记过同步的分区表（夹具）与它的若干条日志；记下同步登记表与这些日志的内容与时间戳                           | 连续两次执行登记这张表的迁移；另一场景先让登记偏离（改掉登记表里的表名映射，或删掉表上的同步触发器）再执行                                                                                                                                                                         | 前一场景两次之后登记表、已有日志的内容与时间戳都不变，没有新日志，没有新通知；后一场景迁移失败并指出偏离的是映射、分区列还是触发器，不自动重新登记                                                                                                    | ✅   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

AC#3 的措辞随 [ADMIN-US-285](ADMIN-US-285-storefront-login-cart.md) 修订：授权函数另交出调用者自己的 `user:` 区（读与写，只给邮箱已验证的账号，购物车用它），登录的非成员因此不再得到空。原文是「非成员与邮箱未验证的成员得到空；成员得到这个工作台与自己的权限」。

验收证据（分支 `claude/rxdb-admin-template-features-43826c`；实现提交 `b2342c589`、`60afbdaa5`、`88ee5d542`，评审之后的修复 `55871894d`、`e4e41e365`、`d83b41807`；截至 `af95ff224`）：

- 实现：安装清单 [`install.ts`](../../../packages/collaboration/src/server/install.ts)（起点判定 `detectStartPoint()`、首次安装、升级、全量产品迁移）与安装集核对 [`install-check.ts`](../../../packages/collaboration/src/server/install-check.ts)，基线是 [`supabase/install-baseline.json`](../../../supabase/install-baseline.json)（函数、表与视图、触发器、策略与三个产品覆盖）。部署命令 `admin-collaboration:install` / `verify-install`（`bootstrap.js --install` / `--verify-install`）取代 `migrate`。新迁移 [`202612130281_caller_buckets.sql`](../../../supabase/migrations/202612130281_caller_buckets.sql) 覆盖 `rxdb_caller_buckets()`，提供 `admin_private.ensure_sync_registration()` 与显式修复 `repair_sync_registration()`，给平台日志表挂 `admin_reject_branch_log` 与 `admin_guard_pushed_log`，已登记进 [`deploy/migrations.json`](../../../deploy/migrations.json)。流水线、迁移核对、本地开发、一次性栈、集成用例与基准脚本都改经安装清单。手册见[部署手册「安装清单、升级顺序与安装集核对」](../../../deploy/README.md#安装清单升级顺序与安装集核对admin-us-281)。
- 各层的运行情况：单元用例随 `admin-collaboration:test` 跑。集成用例需要 Docker，由 PR CI 的「test (integration)」任务跑 `admin-collaboration:test-integration`；协作包的全部集成用例在 `af95ff224` 上本地全部通过（`admin-collaboration:test-integration`）。全栈 e2e（项目 `rxdb-admin-template-fullstack-e2e`）都已写好，等 PR CI 的全栈 e2e 跑通。部署验收「Admin deploy acceptance」在 `af95ff224` 上的运行 [49090283124](https://github.com/aiao-io/rxdb/actions/runs/49090283124) 九步全部成功，含评审之后的修复（起点判定、升级事务里重建三个覆盖、核对触发器、迁移核对先写下工作台分区的日志）与 `/shop/` 下的用户端；之前 `78839b81f` 上的运行 49076359877 只作历史参考。
- AC#9、AC#11、AC#13、AC#14 ✅（集成与单元，与故事写的层级相同）：
  - AC#9：[`install.integration.spec.ts`](../../../packages/collaboration/src/server/install.integration.spec.ts) 的「让访客、登录账号或专用角色多出一个可执行的平台函数：核对失败并指出函数与角色」。
  - AC#11：同一文件「起点判定（AC#11）」一组的「空库判为 empty」「只装了产品迁移的库：在执行任何平台脚本之前停止，报告判定依据与处置办法，库里没有任何变化」「平台对象装到一半（只有系统表；有同步与工具函数、没跑生产权限脚本）：停止并报告，库里没有任何变化」，已装好的库走升级见 AC#8 的那一条；评审补的「public 里已有别的对象（不是空库）：停止并报告，不执行平台脚本，访客与登录角色对它没有多出权限（安全评审）」「按平台的整套初始化链装过（含测试夹具 03）、没有 admin_private 的库：判为 occupied，在执行任何平台脚本之前停止，授权函数与分区函数不变（评审）」与「平台对象齐全、还没有 admin_private 也没有别的对象（首次安装的平台事务提交、产品迁移失败）：判为已装好，接着装」。
  - AC#13：单元用例 [`install-entries.spec.ts`](../../../packages/collaboration/tests/install-entries.spec.ts) 的「协作包、本地开发与部署脚本里的每个入口都经安装清单」「夹具：加一个只调用 applyMigrations() 的入口，核对失败并指出文件」。协作包的集成用例（现在 23 个文件）都经共用夹具 [`test-database.testing.ts`](../../../packages/collaboration/src/server/test-database.testing.ts) 安装，全部集成用例在 `af95ff224` 上本地经 `vitest run --config vitest.integration.config.mts` 全部通过，PR CI 的「test (integration)」任务另跑一遍。
  - AC#14：「连续两次登记：登记表、已有日志的内容与时间戳都不变，没有新日志与新通知」与「登记偏离（%s）：迁移失败并指出偏离的是哪一项，不自动重新登记」（映射、分区列、触发器三种，之后经显式修复恢复一致）。
- AC#2～AC#6、AC#8、AC#12 ⚠️（数据库层通过，集成用例都在 `install.integration.spec.ts`；前置是部署完成的项目）：
  - AC#2：「去掉注入之后：先装平台 SQL 再装产品迁移，安装集核对通过（平台对象齐全、没有夹具与 demo、三个覆盖是产品的版本）」；`78839b81f` 上 deploy-local 的每次安装之后都是「Install set check passed」。保留：核对比对的是对象，不看行，平台表里的种子数据不在核对之内；也没有用例往装好的库里加夹具或 demo 的对象、再看核对报出多出来的表与函数。装过测试夹具 03 的库由起点判定挡在安装之前（AC#11）。
  - AC#3：「分区函数：访客只得到 public；非成员与邮箱未验证的成员得到 public 与自己的 user: 区；三名成员另得到这个工作台」「授权函数：访客被拒；邮箱未验证的成员得到空；非成员只得到自己的个人分区；成员另得到这个工作台与自己的权限」。真实账号经 REST 的一半在 [`mixed-write-gateway.spec.ts`](../../../packages/collaboration/e2e/shell/mixed-write-gateway.spec.ts)：「购物车只归本人：B 读写不到 A 的购物车行、拉不到 A 的个人分区；成员同样读不到，另有自己的购物车；访客与邮箱未验证的账号写不进购物车，授权函数对访客拒绝执行、对邮箱未验证的账号不交出个人分区；按平台关联行的公式由 A 的标识与公开商品算出的标识，探针都回答不存在，经推送入口改写与改写一条不存在的行结果相同；推送入口只收调用者自己的购物车日志（ADMIN-US-285 AC#8、AC#10、AC#11、AC#17 的绕过界面部分；安全评审复核）」核对登录的非成员得到自己的 `user:` 区（读写）、邮箱未验证的账号得到空，「访客只持有公开密钥、知道公开商品的标识，绕过界面：读不到主干记录、成员、邀请、工作台订单、别人的购物车与订单副本，写不进公开投影；请求工作台分区与个人分区的日志与快照、调用授权函数、存在性探针、推送、下单、取消与订单命令都被拒；数据不变（ADMIN-US-283 AC#8；ADMIN-US-284 AC#4、ADMIN-US-285 AC#10、ADMIN-US-286 AC#13 的访客一侧）」核对访客调用授权函数被拒（Playwright 项目 react / angular / vue，带 `@local-fixture`；已写好，等 PR CI 的全栈 e2e 跑通）。没有用例经 REST 调用分区函数。
  - AC#4：「非成员、邮箱未验证的成员与访客请求这个工作台分区的日志与快照：被拒，原因是分区未授权，不返回任何行；成员读得到」。真实账号经网关：「只读成员读得到全部订单，订单命令与经 REST 直写订单表都被拒；登录的非成员、邮箱未验证的成员与访客读不到订单与订单项，命令被拒，工作台分区的日志与快照按分区未授权被拒；以管理员的会话提交发起人是编辑者的建单与删除被拒；非成员用存在性探针至多得知标识是否存在（ADMIN-US-284 AC#3、AC#4、AC#5、AC#15 的绕过界面部分；ADMIN-US-281 AC#4）」，日志与快照都断言拒绝原因 `rxdb: bucket is not authorized for the current caller`；访客一侧在上一条访客用例里（已写好，等 PR CI 的全栈 e2e 跑通）。
  - AC#5：「手工只执行平台升级的那一半：编辑者失去工作台的授权与分区，没有账号对工作台数据多出权限；平台默认另把个人分区的读写交给邮箱未验证的账号；核对指出三个覆盖都不是产品的版本；重跑产品迁移后恢复」与「安装步骤的升级：平台脚本与产品的三个覆盖同一个事务提交，产品迁移重跑之前没有任何账号多出或失去权限，核对通过」。干净栈：[`migration-check.mjs`](../../../deploy/scripts/migration-check.mjs) 的 `upgradeHalfDetected`、`installSetAfterUpgradeHalf` 在 `78839b81f` 上通过（当时只查两个覆盖，现在查三个）。
  - AC#6：「改成员行被拒、主干写不进；核对逐表指出行级安全与多出的表权限；先生产权限脚本再产品迁移之后核对通过，数据与误操作之前相同」，同一条另核对访客与非成员读不到那条日志、改不了远端身份。只读成员「经 REST」改成员行与写主干只在数据库层模拟（`SET LOCAL ROLE` 加令牌声明）。干净栈：`af95ff224` 上的运行 [49090283124](https://github.com/aiao-io/rxdb/actions/runs/49090283124) 第 1 步 `migration-check` 的 `workspaceLogsSeeded`、`systemTablesRerunDetected`、`installSetAfterRecovery`、`dataUnchangedAfterRecovery` 与 `workspaceLogsHiddenAfterRecovery` 都通过：迁移核对先由管理员经订单命令写下工作台分区的日志，恢复之后访客与非成员读不到、改不了。
  - AC#8：「再走一遍安装步骤（已装好的库走升级：平台增量脚本与同步、工具函数、生产权限同一个事务，再全量产品迁移）与只重跑产品迁移：不报错、结构与数据（含时间戳）都不变」。干净栈：同一次运行的 `secondRunSucceeded`、`fullDumpIdentical`、`productDumpIdentical`、`catalogIdentical`、`dataUnchanged` 都通过，比对时日志表里已有工作台分区的日志（`workspaceLogsSeeded`）。结构基线换成这次的导出：`deploy/evidence/local-preview-2026-12-13/ac1-product-schema.sql` 与 `deploy/evidence/local-preview-2026-12-13/ac1-migration-check.json`（迁移清单到 `202612130286`），部署手册第 10 节第 3 条的比对改用它。
  - AC#12：「在 %s 之后注入失败：整体回滚，库里没有任何平台对象，访客与登录角色没有多出表权限，也没执行产品迁移」（四份平台脚本各一条）与 AC#2 的那一条（去掉注入之后安装成功、核对通过）。干净栈：`injectedFailuresRolledBack` 在 `78839b81f` 上通过。「流水线停在这一步、不发布」由 `failure-drill` 的第 1 步演练承担，它用通用的 `ADMIN_DEPLOY_FAIL_STEP=1` 注入，不是在空库上经 `deploy-local` 让平台脚本失败（`ADMIN_INSTALL_FAIL_AFTER` 只在 `migration-check` 里用）。
- AC#1 ⚠️（部署验收要在最终提交上重跑）：`78839b81f` 上的运行 49076359877 里，空库的首次安装在第 1 步 `migration-check` 的干净栈上（与流水线第 1 步同一个命令 `admin-collaboration:install`；四次注入失败之后安装成功、核对通过），随后的 deploy-local 在同一个库上走升级、发布三端，部署后协作验收 `e2e-local --otp` 与 `e2e-local --project rls` 通过；三端全量由 PR CI 的全栈分片承担。用户端是之后才加进 deploy-local 的，那次运行不覆盖它。
- AC#7、AC#10 ⚠️（已写好，等 PR CI 的全栈 e2e 跑通）：[`collaboration.spec.ts`](../../../packages/collaboration/e2e/collaboration.spec.ts) 的「空间库经标准适配器读授权快照：编辑者照常写入、连接只调授权函数；分支打开期间降为只读，不刷新页面即收起写入口、留在这条分支（ADMIN-US-224 AC#1、AC#2、AC#6，降权一半按 ADMIN-US-233 AC#1）」（Playwright 项目 react / angular / vue）断言装了平台日志 SQL 之后连接仍只调用 `rpc/rxdb_caller_grants`（AC#7）。[`e2e-own-stack.sh`](../../../packages/collaboration/scripts/e2e-own-stack.sh) 起栈经安装清单，每一片跑完执行 [`verify-install-stack.mjs`](../../../packages/collaboration/scripts/verify-install-stack.mjs)（安装集核对）；三端结果由 PR CI 的 gate 按 `framework-parity.mjs` 比对（AC#10）。
- 独立安全评审：仓库根 `requirements/reviews/admin-collaboration/` 下本批的六条发现里，与本故事相关的是 `RV-01a26df65444…`（`public` 里已有别的对象时不按空库安装）与 `RV-01a26df6546b…`（日志表挂拒绝非主干分支的触发器 `admin_reject_branch_log`），修复随 `88ee5d542`，独立复核之后关闭（`69cdfa43c`）。之后一轮代码评审里与本故事相关的发现由 `55871894d`、`e4e41e365`、`d83b41807` 修复，见技术笔记的落地记录。
- 复验（集成用例需要 Docker）：
  - `cd rxdb-admin-template/packages/collaboration && pnpm exec vitest run --config vitest.integration.config.mts src/server/install.integration.spec.ts`
  - `cd rxdb-admin-template/packages/collaboration && pnpm exec vitest run tests/install-entries.spec.ts`
  - `pnpm nx run admin-collaboration:test-integration`（23 个文件）
  - 干净栈与部署：手动触发「Admin deploy acceptance」（`.github/workflows/admin-deploy-acceptance.yml`；第 1 步 `migration-check`，第 2 步 `deploy-local` 与 `failure-drill`）
  - `pnpm nx run rxdb-admin-template-fullstack-e2e:e2e`

## 技术笔记

- 原型见[实施计划的附录](../../plans/mixed-write-tasks.md#附录sql-原型) A 段。分区函数必须用 plpgsql 并让访客先返回：授权函数不给访客执行权，写成 SQL 函数时访客调用分区函数直接得到 401，用户端随之读不出任何东西（验证记录里两种写法都试过）。
- 覆盖都写在产品迁移里（本故事两个，[ADMIN-US-286](ADMIN-US-286-storefront-checkout-my-orders.md) 另加 `rxdb_caller_can_edit()`，共三个）：每次发布，流水线第 1 步都经安装步骤与 [`applyMigrations()`](../../../packages/collaboration/src/server/migrate.ts) 全量重跑迁移，平台脚本重跑之后靠它恢复。迁移是部署期的一次性命令（[`bootstrap.ts`](../../../packages/collaboration/src/server/bootstrap.ts) 的 `--install`，取代原来的 `--migrate`），命令入口自己不迁移；本地开发的准备脚本与全栈用例的测试服务（[`browser-server.mjs`](../../../packages/collaboration/scripts/browser-server.mjs)）在起栈时同样全量重跑。授权函数的覆盖已经在 [ADMIN-US-224 的迁移](../../../supabase/migrations/202611290001_rxdb_caller_grants.sql)里，不改名：库里只有 Admin 一个部署方。
- 平台的整套初始化脚本（`docker/init-db.sh`）会装测试夹具与两个 demo 的 SQL，不能用在 Admin 的库上。安装步骤由产品脚本按清单执行；全栈用例的 [`e2e-own-stack.sh`](../../../packages/collaboration/scripts/e2e-own-stack.sh) 现在不装任何平台 SQL，跑完核对的是「只有授权函数」，两处都要改。
- 集成用例也在清单之内。协作包服务端 11 个、客户端 2 个集成用例文件，加上契约栈夹具与两个基准脚本，各自在临时库上装完 Realtime 就直接调用 `applyMigrations()`（例如 [`submit.integration.spec.ts`](../../../packages/collaboration/src/server/submit.integration.spec.ts)）。282 与 284 的迁移会调用平台的登记函数，临时库不先装平台 SQL，这些用例在迁移这一步就失败。安装收进一个共用的夹具，AC#13 把关。
- 推断，交付时实测：平台的四份脚本都不带事务语句，可以放进同一个事务执行。平台自己的升级指引把增量脚本、同步函数、工具函数与生产权限脚本放在一个事务里；系统表脚本与它们同一个事务还没有人跑过，AC#12 把关。生产权限脚本要在 Realtime 建好消息表之后才能执行，安装步骤先等它就绪。
- 重复登记不是无操作。平台的 [`rxdb_enable_sync_for_table()`](../../../../docker/sql/02-rxdb-sync-functions.sql) 每次调用都更新同步登记表的时间，对分区表还会把这个实体已有的日志整批 `UPDATE` 一遍，日志表的更新触发器随之改写每一行的时间戳。产品迁移每次发布都全量重跑，直接调用它的话，每次发布都重写一遍订单与公开商品的全部历史日志；只比较「有没有新日志」看不出来。所以登记经辅助步骤，一致时跳过，AC#8、AC#14 比对的是已有行的内容与时间戳。
- 迁移核对的前提是库里还没有 `admin_private`，产品结构导出覆盖 `public` 与私有频道的策略。装了平台对象之后导出里会多出平台的表、函数与一条频道策略。落地时决定结构基线是否包含平台对象：包含，则平台 SQL 每次升级都要更新基线；不包含，则导出时按清单排除。
- 升级与首次安装不是同一个顺序。平台[生产权限脚本](../../../../docker/sql/production/rxdb-change-grants.sql)的头注写明：升级时不重跑系统表脚本，因为它末尾的整库授权会放宽 `public` 里已有的表，而生产权限脚本只收回平台自己的对象；升级改用平台给的增量脚本，与同步函数、工具函数、生产权限脚本放进同一个事务。Admin 的流水线照做，并在这个事务之后紧接着重跑产品迁移，把两个覆盖与 Admin 对象的表权限恢复。AC#5 验的是只做了前一半的状态，AC#6 验的是违反指引重跑了系统表脚本的状态。
- 只装了产品迁移的库不原地补装。补装必须执行一次系统表脚本，整库授权会落到 Admin 已有的表与视图上；故事层面依赖 ADMIN-US-279，不等于目标库已经装了 279 的迁移，没装的库上投影视图在这一段是可写的。产品没有存量部署，起点判定直接停止并提示从零重建；本地栈与预演栈同样从零重建。
- 误跑系统表脚本的那一段没有技术上的兜底。按脚本读出、没有在栈上实测：从误跑到生产权限脚本重跑之间，访客与任何登录账号读得到全部分区的日志元数据（实体名、记录标识、分区键里的工作台标识），能增删改日志、改远端身份与同步登记表；279 的拒写与产品表的行级安全只守住 Admin 自己的对象。平台 SQL 不在本故事范围，这里靠三件事：安装步骤从不对已有平台对象的库执行系统表脚本，核对逐表报出偏差，手册写明恢复顺序（先生产权限脚本，再产品迁移）与恢复之后要比对数据，因为这一段里数据可能已被改动，只看结构恢复不够。AC#6 验的是这条恢复路径；系统表脚本自己会把分区日志整批更新一遍，日志行的更新时间因此不在 AC#6 的比对之内。
- 验证时顺带发现三件事（[验证记录](../../plans/mixed-write-verification.md#顺带发现的)），由本故事写明处置：
  - 访客探得到 Admin 私有表的元数据。平台的行级安全自检函数对访客开放，访客能问出 `admin_private` 里某张表是否存在、是否开着行级安全，读不到数据。推荐处置：接受并写进手册，因为表结构随模板源码公开，探到的不比源码多。
  - 专用角色 `admin_collaboration` 经默认执行权能调用一批平台函数：并存栈上数到 9 个，其中 4 个是定义者权限；计划的安装集上的清单由 AC#9 的基线登记。推荐处置：接受并登记进基线，因为专用角色是服务端的可信凭据，本来就能写全部私有表；多出函数时核对会报。
  - 登录账号能用平台的存在性探针确认同步表里一条记录存在。对订单是推断，归 ADMIN-US-284 验收。
- 推断，交付时实测：重跑平台的同步函数脚本会把分区函数换回平台默认，与重跑工具函数脚本对授权函数的影响同理，产品迁移重跑之后恢复。验证时只重跑了工具函数脚本与系统表脚本。
- 推断，交付时实测：只重跑平台的生产权限脚本会把授权函数的执行权授给访客；产品版本的授权函数按调用者的用户标识读成员行，访客没有用户标识，得到空。AC#9 的基线会报出这个差异。
- 落地记录（2026-12-13）：
  - 四份平台脚本同一个事务：数据库层已实测（AC#12 的集成用例逐份注入失败，整体回滚），预演栈上的同一演练随 `migration-check` 待跑。
  - 结构基线包含平台对象：产品导出取整个 `public`，平台 SQL 每次升级都要重新取基线；新基线等 CI 的干净栈跑完再换（AC#8）。安装集核对另有自己的基线 `supabase/install-baseline.json`，由 `install.integration.spec.ts` 带 `ADMIN_UPDATE_INSTALL_BASELINE=1` 生成，评审时逐行看差异。
  - 起点判定多一种「public 里已有别的对象」，与只装了产品迁移的库同样停止（安全评审 `RV-01a26df65444…`：系统表脚本的整库授权会落到这些对象上）。
  - 分区函数只把授权函数里的工作台作用域并进分区：[ADMIN-US-285](ADMIN-US-285-storefront-login-cart.md) 之后授权函数另交出调用者自己的 `user:` 区，分区函数本来就交出它，不重复。
  - 日志只在主干上：`202612130281` 给平台日志表挂 `admin_reject_branch_log` 触发器，任何账号不能借推送入口往非主干分支写日志（安全评审 `RV-01a26df6546b…`）。
  - 只重跑同步函数脚本的那一条推断没有单独测：AC#5 的用例把同步函数、工具函数与生产权限脚本一起重跑，之后两个函数都不是产品的版本，产品迁移重跑之后恢复。
  - 安装集核对另守住 `rxdb_caller_can_edit()` 的产品版本（[ADMIN-US-286](ADMIN-US-286-storefront-checkout-my-orders.md) 的迁移覆盖它）。
  - 评审之后（2026-12-13）：平台 SQL 重跑的那一段不是只少权限，平台默认的授权函数不核对邮箱验证、编辑判定把订单副本的历史交给用户。安装步骤升级装过产品迁移的库时，在平台脚本的同一个事务里按原样重建三个覆盖与执行权，提交之后不出现平台默认的版本；AC#5 的状态只在手工执行平台 SQL 时出现。起点判定对没有 `admin_private`、`public` 里有安装集之外的对象（测试夹具、demo、别的应用）的库一律停止，不论有没有平台对象。安装集核对另比对 `public` 里表与视图上的触发器（含日志表上的 `admin_reject_branch_log`、`admin_guard_pushed_log`）。
  - 基线的维护：`supabase/install-baseline.json` 多了触发器一节，没有这一节的旧基线会让核对直接报错。改动 `public` 里函数、策略或触发器的迁移都要重新生成它（带 `ADMIN_UPDATE_INSTALL_BASELINE=1` 跑 `install.integration.spec.ts`，再跑 prettier），评审时逐行看差异。再有第四个产品覆盖时加进 `install-check.ts` 的 `productOverrides`，升级事务按这份清单重建覆盖。
  - 回滚说明：`deploy/migrations.json` 里 281～286 的回滚各是一段可执行的 SQL，连同平台的同步登记（`rxdb_sync_entity` 的行）一起删；281 的回滚另删日志表上的两个触发器与它们的函数。按倒序执行之后照常走安装步骤就能重新部署，由集成用例「倒序执行 202612130286～202612130281 的回滚语句与平台脚本：日志登记一起删掉；之后照常走安装步骤，核对通过、每张登记日志的表都一致」把关。只删表、留下登记的话，重新部署时 `ensure_sync_registration()` 会因为表上没有同步触发器而失败。
  - 迁移核对的数据比对不再是两张空表：`migration-check.mjs` 在比对之前由管理员经订单命令建一张订单，写下工作台分区的日志（`workspaceLogsSeeded`）；误跑系统表脚本、按手册恢复之后，再核对访客与登录的非成员读不到这些日志、改不了远端身份（`workspaceLogsHiddenAfterRecovery`）；`upgradeHalfDetected` 查三个覆盖。订单命令建单的载荷改了，这个夹具要跟着改。
  - 接受的保留：全量重跑不是全程不拿重锁。`202612130284` 与 `202612130286` 的无变化重跑只拿 AccessShare；其余迁移（`202611160001`、`202611170001`、`202611170002`、`202611170004`、`202611180001`、`202612050253`、`202612070257`、`202612100259`、`202612130282`、`202612130285`）重跑时仍经策略等 DDL 拿 AccessExclusive，涉及 `auth.users`、`auth.refresh_tokens`、`realtime.messages`、公开投影与购物车表等。每次发布都经安装步骤全量重跑，所以发布时在线重跑仍可能阻塞下单与订单命令，或与它们死锁。暂按发布窗口接受，没有改。
  - 接受的保留：`admin_guard_pushed_log`（本迁移）对推送写下的购物车删除计数。真实的删除已经改为在平台按记录处理的那一步计数、超限按记录拒绝；删一条服务端已经不在的行（空删除）平台在生成回执之后才写日志，只能整批拒绝，每分钟超过「写入上限 + 行数上限」时整次推送失败。规则与原因归 [ADMIN-US-285](ADMIN-US-285-storefront-login-cart.md)，平台不再给空删除写日志时可以去掉。
  - 接受的保留：安装集核对只比对对象，不看平台表里的行（AC#2 的「种子数据」）。夹具与 demo 的 SQL 只会经平台的整套初始化脚本装进来，这样的库在起点判定就停止（`occupied`），不会走到核对这一步。
  - 部署验收工作流只在它自己的文件改动或手动触发时运行，PR CI 不跑它。最终提交上要手动触发一次（或把它的 `# rerun:` 计数加一），AC#1、AC#2、AC#5、AC#6、AC#8、AC#12 的干净栈一半与新的结构基线都等这一次。

## 实现文件

- `rxdb-admin-template/supabase/migrations/202612130281_caller_buckets.sql`（登记进 `deploy/migrations.json`，回滚是一段可执行的 SQL）— 分区函数的覆盖、登记同步的辅助步骤 `ensure_sync_registration()` 与修复 `repair_sync_registration()`、日志表上的 `admin_reject_branch_log`（日志只在主干上）与 `admin_guard_pushed_log`（推送入口只收本人的购物车日志，计数规则归 ADMIN-US-285）
- `rxdb-admin-template/packages/collaboration/src/server/install.ts`、`install-check.ts` 与 `rxdb-admin-template/supabase/install-baseline.json` — 安装清单、起点判定（含 `occupied`）、升级事务里重建三个产品覆盖与安装集核对（含触发器；流水线与迁移核对加载同一份构建产物）
- `rxdb-admin-template/packages/collaboration/src/server/bootstrap.ts`、`bootstrap-task.ts` 与 `project.json` — `--install`、`--verify-install` 与 Nx 目标 `install`、`verify-install`
- `rxdb-admin-template/deploy/scripts/migration-check.mjs`、`deploy-local.mjs` — 干净栈上的三项演练（注入失败、只做一半的升级、误跑系统表脚本之后恢复，比对之前先写下工作台分区的日志）与本地预演栈的安装
- `rxdb-admin-template/scripts/dev/prepare.mjs` — 本地开发环境的安装顺序
- `rxdb-admin-template/packages/collaboration/scripts/e2e-own-stack.sh`、`browser-server.mjs`、`verify-install-stack.mjs` — 一次性栈的安装顺序与跑完的核对
- `rxdb-admin-template/packages/collaboration/src/server/test-database.testing.ts`、`contract-stack.testing.ts`，`src/server/`、`src/client/` 的集成用例，`scripts/edge-resource-benchmark.mjs`、`workspace-growth-benchmark.mjs` — 改经共用的安装夹具
- `rxdb-admin-template/packages/collaboration/src/server/install.integration.spec.ts`、`tests/install-entries.spec.ts` — AC#2～AC#6、AC#8、AC#9、AC#11、AC#12、AC#14 的数据库层、按回滚说明撤销之后重新部署，与 AC#13 的入口核对
- `rxdb-admin-template/packages/collaboration/e2e/collaboration.spec.ts`、`e2e/shell/mixed-write-gateway.spec.ts` — AC#7 的三端用例，AC#3、AC#4 的网关一侧
- `.github/workflows/ci-template.yml`（「test (integration)」任务与全栈 e2e 分片、gate 里的三端比对）与 `.github/workflows/admin-deploy-acceptance.yml`（干净栈与部署验收，手动触发）
- `rxdb-admin-template/deploy/README.md`、`rxdb-admin-template/README.md`、`rxdb-admin-template/packages/collaboration/README.md` — 最小部署面、升级顺序与一次性栈的说明
- `rxdb-admin-template/requirements/ac-continuity.md` 与 ADMIN-US-224、ADMIN-US-217 原 AC 旁的注记（已随 `88ee5d542` 更新）

## References

- [D-36 按实体定写入模式](../../decisions.md#d-36按实体定写入模式直写实体走日志同步公开商品对访客可读)
- [共享契约 C14](../../collaboration-contract.md#c14写入模式直写实体与公开投影)
- [混合写入实施计划](../../plans/mixed-write-tasks.md)与[验证记录](../../plans/mixed-write-verification.md)
- [平台 US-033 按授权分区同步](../../../../requirements/stories/core/US-033-identity-scoped-read-sync.md)
- [平台 US-225 Supabase 日志同步的访问底线](../../../../requirements/stories/adapter/US-225-supabase-sync-protocol-access-baseline.md)
- [平台 US-234 Supabase 租户内成员权限](../../../../requirements/stories/adapter/US-234-supabase-tenant-member-permissions.md)
- [ADMIN-EPIC-011](../../epics/ADMIN-EPIC-011.md)
