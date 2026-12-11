---
id: ADMIN-US-281
title: 安装集加入平台的日志同步 SQL：安装顺序、分区函数与安装集核对
status: Backlog
priority: High
epic: ADMIN-EPIC-011
created: 2026-12-11
updated: 2026-12-11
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
- 前置 [ADMIN-US-279](ADMIN-US-279-read-only-projection-views.md)：平台的系统表脚本在末尾对 `public` 里已有的表与视图整库授权。对已有的 Admin 库执行它时，只读投影的写权限会被放给所有登录账号，直到产品迁移重跑；279 让这段时间里写入仍被拒。
- 改写的已交付 AC：ADMIN-US-224 AC#6 的前置「只部署产品迁移」与预期里「也没有 `rxdb_mutations` 等直写入口」；[ADMIN-US-217](ADMIN-US-217-production-deployment-operations.md) AC#1 的前置「干净的 Supabase 项目」改为先装平台同步 SQL 的项目；[部署手册](../../../deploy/README.md#最小部署面admin-us-267)的最小部署面。224 AC#6 里「工作台副本的连接只调用授权函数，没有变更频道订阅与日志表自检」不变，由本故事 AC#7 继续验收。交付时在原 AC 旁加注并更新[旧 AC 连续性对照表](../../ac-continuity.md)；仍是 Backlog 的 [ADMIN-US-270](ADMIN-US-270-hosted-supabase-reverification.md) AC#3 的前置同批改。
- 根需求：根 epic-015 与 epic-017 的措辞修订随 D-36 起草、签字后生效。本故事交付时核对两份根文档写的安装集与实际一致。

## 范围边界

### In Scope

- 安装顺序固定：平台的日志同步 SQL（[系统表](../../../../docker/sql/01-rxdb-system-tables.sql)、[同步函数](../../../../docker/sql/02-rxdb-sync-functions.sql)、[工具函数](../../../../docker/sql/04-rxdb-utils-functions.sql)与[生产权限脚本](../../../../docker/sql/production/rxdb-change-grants.sql)）在前，产品迁移在后。发布流水线、本地预演栈、本地开发环境与全栈用例的一次性栈都按这个顺序，读仓库根 `docker/sql` 的同一份文件，不复制
- 产品迁移覆盖分区函数 `rxdb_caller_buckets()`：访客得到 `public`；登录账号得到 `public`、自己的 `user:` 区与自己持有 read 的工作台，分区键就是作用域键
- 安装集核对，取代「只有授权函数」的核对：平台对象齐全，没有测试夹具与 demo 的对象；授权函数与分区函数是产品迁移的版本；访客、登录账号与专用角色能执行的平台函数、对平台表的权限与登记的基线一致
- 升级顺序：平台 SQL 按平台的升级指引升级（不重跑系统表脚本），之后紧接着重跑产品迁移，由流水线保证，手册写明
- 迁移核对与结构基线改为覆盖新的安装集
- 文档：部署手册的最小部署面、产品 README 与协作包 README 里一次性栈的说明

### Out of Scope

- 直写表、公开投影与三端页面（ADMIN-US-282～284）
- 改平台 SQL 与公共包
- 把平台 SQL 复制进产品目录：模板脱离仓库单独分发时再解决
- 保留「只装产品迁移」的部署形态
- 平台的测试夹具脚本与 demo 的 SQL：不装进 Admin 的库

## 验收标准

| #   | 前置条件                                                                   | 操作                                                                                                                                                                                                 | 预期结果                                                                                                                                                                 | 状态 |
| --- | -------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---- |
| 1   | 空的 Supabase 项目（本地预演栈从零建起）                                   | 按发布流水线部署一次，再运行既有的部署后协作验收                                                                                                                                                     | 先装平台的日志同步 SQL，再装产品迁移，再发布函数与三端产物；安装集核对通过；登录、邀请、推送、送审、合并与实时通知照常                                                   | ⬜   |
| 2   | 同 AC#1，部署完成                                                          | 运行安装集核对                                                                                                                                                                                       | 平台的系统表、同步函数与工具函数都在；没有测试夹具与 demo 的表、函数与种子数据；`rxdb_caller_grants()` 与 `rxdb_caller_buckets()` 是产品迁移的版本                       | ⬜   |
| 3   | 同 AC#1；工作台有管理员、编辑者、只读成员，另有登录的非成员与访客          | 各自调用分区函数与授权函数                                                                                                                                                                           | 分区函数：访客只得到 `public`；非成员得到 `public` 与自己的 `user:` 区；三名成员另得到这个工作台的分区。授权函数：访客被拒；非成员得到空；成员得到这个工作台与自己的权限 | ⬜   |
| 4   | 同 AC#3 的前置                                                             | 登录的非成员与访客请求这个工作台分区的日志与快照                                                                                                                                                     | 被拒，原因是分区未授权；不返回任何行                                                                                                                                     | ⬜   |
| 5   | 部署完成                                                                   | 只执行平台升级的那一半（同步函数、工具函数与生产权限脚本），不接着跑产品迁移；读编辑者的授权与分区并运行安装集核对；随后重跑产品迁移，再做一遍                                                       | 两次之间编辑者失去这个工作台的授权与分区，没有任何账号对工作台数据多出权限，核对失败并指出授权函数与分区函数不是产品迁移的版本；产品迁移重跑之后授权与分区恢复，核对通过 | ⬜   |
| 6   | 部署完成                                                                   | 误操作：对已部署的库重跑平台的系统表脚本（平台的升级指引要求升级时不重跑它）；只读成员经 REST 改自己的成员行、写主干记录；运行安装集核对；随后按顺序重跑平台的生产权限脚本与产品迁移，再运行一次核对 | 改成员行被拒（ADMIN-US-279），主干记录写不进；第一次核对失败并指出表权限与基线不一致；重跑之后核对通过                                                                   | ⬜   |
| 7   | 部署完成；成员登录并进入工作台                                             | 记下页面打到这个项目上的全部 RxDB 接口                                                                                                                                                               | 工作台副本只调用授权函数：没有变更频道订阅，没有日志表自检，不调用 `rxdb_mutations`                                                                                      | ⬜   |
| 8   | 干净的库，先装平台的日志同步 SQL                                           | 连续执行两次产品迁移，再运行迁移核对                                                                                                                                                                 | 第二次不报错、不产生结构变化；结构基线覆盖新的安装集                                                                                                                     | ⬜   |
| 9   | 安装集核对的基线；夹具：让访客、登录账号或专用角色多出一个可执行的平台函数 | 运行安装集核对                                                                                                                                                                                       | 失败并指出是哪个函数、哪个角色                                                                                                                                           | ⬜   |
| 10  | 三端全栈用例入口                                                           | 运行 `rxdb-admin-template-fullstack-e2e:e2e`                                                                                                                                                         | 一次性栈按同一个顺序安装；跑完执行的是安装集核对；三端既有用例的结果一致                                                                                                 | ⬜   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据：尚未开始。交付时按 AC 编号补测试文件、演练脚本与复验命令。AC#1、AC#5、AC#6、AC#8 在本地预演栈上，AC#3、AC#4、AC#7 在三端全栈用例的一次性栈上，AC#9 是核对脚本自己的夹具。

## 技术笔记

- 原型见[实施计划的附录](../../plans/mixed-write-tasks.md#附录sql-原型) A 段。分区函数必须用 plpgsql 并让访客先返回：授权函数不给访客执行权，写成 SQL 函数时访客调用分区函数直接得到 401，公开商品页随之读不出任何东西（验证记录里两种写法都试过）。
- 两个覆盖都写在产品迁移里：命令服务每次启动都经 [`applyMigrations()`](../../../packages/collaboration/src/server/migrate.ts) 全量重跑迁移，平台脚本重跑之后靠它恢复。授权函数的覆盖已经在 [ADMIN-US-224 的迁移](../../../supabase/migrations/202611290001_rxdb_caller_grants.sql)里，不改名：库里只有 Admin 一个部署方。
- 平台的整套初始化脚本（`docker/init-db.sh`）会装测试夹具与两个 demo 的 SQL，不能用在 Admin 的库上。安装步骤由产品脚本按清单执行；全栈用例的 [`e2e-own-stack.sh`](../../../packages/collaboration/scripts/e2e-own-stack.sh) 现在不装任何平台 SQL，跑完核对的是「只有授权函数」，两处都要改。
- 迁移核对的前提是库里还没有 `admin_private`，产品结构导出覆盖 `public` 与私有频道的策略。装了平台对象之后导出里会多出平台的表、函数与一条频道策略。落地时决定结构基线是否包含平台对象：包含，则平台 SQL 每次升级都要更新基线；不包含，则导出时按清单排除。
- 升级与首次安装不是同一个顺序。平台[生产权限脚本](../../../../docker/sql/production/rxdb-change-grants.sql)的头注写明：升级时不重跑系统表脚本，因为它末尾的整库授权会放宽 `public` 里已有的表，而生产权限脚本只收回平台自己的对象；升级改用平台给的增量脚本，与同步函数、工具函数、生产权限脚本放进同一个事务。Admin 的流水线照做，并在这个事务之后紧接着重跑产品迁移，把两个覆盖与 Admin 对象的表权限恢复。AC#5 验的是只做了前一半的状态，AC#6 验的是违反指引重跑了系统表脚本的状态。
- 对已有的 Admin 库第一次安装平台 SQL 时，系统表脚本必须执行一次，整库授权因此会落到 Admin 已有的表与视图上；ADMIN-US-279 的拒写与五张产品表的行级安全保证这段时间里写不进，随后的产品迁移把表权限收回（产品迁移对 `public` 里自己的每张表、每个视图都有 `REVOKE`）。本地栈与预演栈可以直接从零重建。
- 验证时顺带发现三件事（[验证记录](../../plans/mixed-write-verification.md#顺带发现的)），由本故事写明处置：
  - 访客探得到 Admin 私有表的元数据。平台的行级安全自检函数对访客开放，访客能问出 `admin_private` 里某张表是否存在、是否开着行级安全，读不到数据。推荐处置：接受并写进手册，因为表结构随模板源码公开，探到的不比源码多。
  - 专用角色 `admin_collaboration` 经默认执行权能调用一批平台函数：并存栈上数到 9 个，其中 4 个是定义者权限；计划的安装集上的清单由 AC#9 的基线登记。推荐处置：接受并登记进基线，因为专用角色是服务端的可信凭据，本来就能写全部私有表；多出函数时核对会报。
  - 登录账号能用平台的存在性探针确认同步表里一条记录存在。对订单是推断，归 ADMIN-US-284 验收。
- 推断，交付时实测：重跑平台的同步函数脚本会把分区函数换回平台默认，与重跑工具函数脚本对授权函数的影响同理，产品迁移重跑之后恢复。验证时只重跑了工具函数脚本与系统表脚本。
- 推断，交付时实测：只重跑平台的生产权限脚本会把授权函数的执行权授给访客；产品版本的授权函数按调用者的用户标识读成员行，访客没有用户标识，得到空。AC#9 的基线会报出这个差异。

## 实现文件

- `rxdb-admin-template/supabase/migrations/`（新增一个迁移，登记进 `deploy/migrations.json`）— 分区函数的覆盖
- `rxdb-admin-template/deploy/scripts/`（发布流水线、迁移核对、新增安装集核对）与结构基线
- `rxdb-admin-template/scripts/dev/prepare.mjs` — 本地开发环境的安装顺序
- `rxdb-admin-template/packages/collaboration/scripts/e2e-own-stack.sh`、`browser-server.mjs` — 一次性栈的安装顺序与跑完的核对
- `rxdb-admin-template/deploy/README.md`、`rxdb-admin-template/README.md`、`rxdb-admin-template/packages/collaboration/README.md` — 最小部署面、升级顺序与一次性栈的说明
- `rxdb-admin-template/requirements/ac-continuity.md` 与 ADMIN-US-224、ADMIN-US-217 原 AC 旁的注记

## References

- [D-36 按实体定写入模式](../../decisions.md#d-36按实体定写入模式直写实体走日志同步公开商品对访客可读)
- [共享契约 C14](../../collaboration-contract.md#c14写入模式直写实体与公开投影)
- [混合写入实施计划](../../plans/mixed-write-tasks.md)与[验证记录](../../plans/mixed-write-verification.md)
- [平台 US-033 按授权分区同步](../../../../requirements/stories/core/US-033-identity-scoped-read-sync.md)
- [平台 US-225 Supabase 日志同步的访问底线](../../../../requirements/stories/adapter/US-225-supabase-sync-protocol-access-baseline.md)
- [平台 US-234 Supabase 租户内成员权限](../../../../requirements/stories/adapter/US-234-supabase-tenant-member-permissions.md)
- [ADMIN-EPIC-011](../../epics/ADMIN-EPIC-011.md)
