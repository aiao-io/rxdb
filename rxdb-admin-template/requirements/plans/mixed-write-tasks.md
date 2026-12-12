# 混合写入：订单直写、商品仅经 PR、访客读公开商品（实施计划）

方向见 [D-36](../decisions.md#d-36按实体定写入模式直写实体走日志同步公开商品对访客可读)，跨故事的规则见[共享契约](../collaboration-contract.md#c14写入模式直写实体与公开投影) C14，故事归属 [ADMIN-EPIC-011](../epics/ADMIN-EPIC-011.md)，两条独立的安全收口归属 [ADMIN-EPIC-004](../epics/ADMIN-EPIC-004.md)。设计上的疑点在一次性栈上逐条验证过，见[验证记录](mixed-write-verification.md)。2026-12-12 的设计评审又找出几处原型不能照搬的地方，已写进本计划、契约与各故事的 AC，清单见[附录](#附录sql-原型)开头。

全部改动落在 `rxdb-admin-template/`：产品迁移、协作包、三端应用和它们的用例。平台的 demo（`apps/dev-rxdb-supabase`）只用来对照做法，不改它，也不让它参与。公共包不用改。

## 要做成什么

Admin 模板里并存两种写入方式，按实体区分：

- **订单直写。** 实体走平台的日志同步，工作台里有编辑权的成员本机写入后直接推到服务端，不经变更请求。做法对照 demo 的[订单演示](../../../apps/dev-rxdb-supabase/supabase/orders-demo.sql)。
- **商品仅经 PR。** 沿用现有工作台：成员在分支上新增或修改商品，经变更请求合并进主干。

读的一侧多一个受众：

- **成员**照旧在工作台里读全部主干数据。
- **访客**不登录就能看公开商品。合并事务在同一个事务里把主干上的公开商品写进一张只读的公开投影，访客页读它。

```mermaid
flowchart LR
  visitor[访客页，不登录] -->|分区同步，只读| pub
  member[工作台：成员] <-->|提交交换| branches
  member <-->|日志推拉| orders
  subgraph database[Admin 的 Supabase 项目]
    branches[分支与变更请求] --> merge[合并事务]
    merge --> shared[主干 shared_records]
    shared -->|发布触发器，同一事务| pub[公开投影]
    orders[订单表，按工作台分区]
  end
```

| 身份           | 判定                                                                              | 商品                                         | 订单       |
| -------------- | --------------------------------------------------------------------------------- | -------------------------------------------- | ---------- |
| 访客           | 未登录                                                                            | 读公开商品的名称、分类、售价                 | 读写都被拒 |
| 登录，不是成员 | 已登录                                                                            | 同访客                                       | 读写都被拒 |
| 只读成员       | 工作台成员，启用且带 `read`                                                       | 在工作台里读全部主干商品，含内部商品和成本价 | 只读       |
| 编辑者         | 带 `edit`，不带 `merge`                                                           | 在分支上改商品、推送、请求合并               | 读写       |
| 管理员         | [`rolePresets`](../../packages/collaboration/src/roles.ts) 的 `admin`，带 `merge` | 同上，并能把修改合并进主干                   | 读写       |

「管理员才能添加商品」落在合并权上：推送分支要 `edit`（[`editTask()`](../../packages/collaboration/src/server/access.ts)），进主干要 `merge`。Admin 的权限是工作台级的，没有按实体的写权限；要让商品连推送都只限管理员，工作台里就不设编辑者。

## 设计

### 服务端的安装集

一个 Admin 部署只有一种安装集，按这个顺序装：

1. 平台的日志同步 SQL，取生产口径：[01](../../../docker/sql/01-rxdb-system-tables.sql)、[02](../../../docker/sql/02-rxdb-sync-functions.sql)、[04](../../../docker/sql/04-rxdb-utils-functions.sql) 和[生产权限脚本](../../../docker/sql/production/rxdb-change-grants.sql)。不装 03 的测试夹具，也不装 demo 的 SQL。部署脚本直接读仓库根 `docker/sql` 里的这几份，不复制。
2. Admin 的全部产品迁移。
3. 本计划新增的迁移：分区函数、订单表、公开投影与发布触发器、投影视图加固。

首次安装只面向空库：四份平台脚本在同一个事务里执行，安装集核对通过之前不发布。01 的末尾除了对 `public` 里已有的表整库授权，还关掉 `rxdb_change`、`rxdb_branch`、`rxdb_backend` 的行级安全（脚本标明只给测试环境），由紧随其后的生产权限脚本收回；放在一个事务里，这段宽松的状态不会被别的连接看到。已有数据的库不再执行 01。只装了产品迁移的库不原地补装，安装步骤判定出来就停止并提示从零重建：产品没有存量部署（D-31）。

部署、本地开发、全栈用例的一次性栈与协作包的集成用例共用一份安装清单。集成用例今天在临时库上装完 Realtime 就直接跑产品迁移；本计划的迁移要调用平台的登记函数，不经清单先装平台 SQL 的话这些用例在迁移这一步就失败。

授权只有一个来源。Admin 的授权函数迁移已经按平台的扩展方式覆盖了 [`rxdb_caller_grants()`](../../supabase/migrations/202611290001_rxdb_caller_grants.sql)，平台的 `rxdb_caller_scopes()` 读它。工作台库的本机判定、直写库的本机判定、订单表的写策略因此读同一份成员权限。库里只有 Admin 一个部署方，适配器不需要改。

分区同理。新增的迁移覆盖平台的 [`rxdb_caller_buckets()`](../../../docker/sql/02-rxdb-sync-functions.sql)，让登录用户读得到自己可读的工作台，分区键就是作用域键。函数必须用 plpgsql 并让访客先返回：写成 SQL 函数时，访客会因为无权执行授权函数直接得到 401，访客页随之读不出任何东西。

升级平台 SQL 时要紧接着跑 Admin 迁移。重跑 04 会把授权函数换回平台默认，成员随即失去团队授权，订单写入被拒；Admin 迁移全量重跑一遍之后恢复。中间对工作台数据只会少权限，不会多权限。升级不重跑 01：平台[生产权限脚本](../../../docker/sql/production/rxdb-change-grants.sql)的头注写明，01 末尾的整库授权会放宽 `public` 里已有的表，升级改用平台给的增量脚本，与 02、04、生产权限脚本放进同一个事务。每次发布，流水线第 1 步都经 [`applyMigrations()`](../../packages/collaboration/src/server/migrate.ts) 全量重跑迁移（部署期的一次性命令，命令入口自己不迁移；本地开发的准备脚本与全栈用例的测试服务起栈时同样全量重跑），所以两个覆盖都要写在产品迁移里。

全量重跑带来两条对迁移的要求。其一，迁移按文件逐个提交，后面的迁移收紧过的定义不能被前面的旧文件在重跑时换回去再提交：ADMIN-US-280 收紧读取判定时，旧迁移里的定义要同批改掉。其二，登记同步不是无操作：平台的 `rxdb_enable_sync_for_table()` 每次调用都更新登记时间，并把这个实体已有的日志整批更新一遍。产品迁移登记同步表时先看登记是否已与预期一致，一致就跳过。

### 直写实体：订单

订单与订单项是两张登记了同步的业务表，一对多。与 demo 的订单有三处不同：

- **必须按工作台分区。** 平台对未分区日志的读策略 `rxdb_change_read_by_bucket` 是「任何登录账号」（[生产权限脚本](../../../docker/sql/production/rxdb-change-grants.sql)），而 Admin 的登录在 [`AuthSession.sendCode()`](../../packages/collaboration/src/client/session.ts) 里以 `shouldCreateUser: true` 允许任何邮箱注册。demo 的订单不分区，是演示用的写法。
- **读写按成员权限。** 读策略按 `rxdb_caller_buckets()`，写策略按 `rxdb_caller_scopes('edit')`。
- **写后的行必须记在调用者名下。** 写策略要求 `updatedBy` 等于调用者。换号时旧账号排队的写入带着旧账号的 `updatedBy`，以新账号的令牌送达会被拒；正常的客户端在修改别人写的行时会带上自己的 `updatedBy`，不受影响。这道围栏只管新增与修改：删除的请求只带记录标识，删除策略只判 `edit`，两个账号都有编辑权时服务端分不出一条删除是谁排队的。删除靠客户端一侧挡：直写库的每一次请求（含适配器的自动重试）在取令牌时核对会话的主体就是建库的身份，换了人就中止。

推送按记录生效，不按订单。平台对每条记录各给一个回执，同一批里可以一部分被接受、一部分被拒，被拒的记录在本机回到云端的状态、不再自动重推。订单页按订单汇总已生效、被拒与结果待确认，不把未推送条数归零当作整单生效。订单项与所属订单同属一个工作台由数据库保证：订单以工作台标识加记录标识为唯一键，订单项以同工作台的复合外键指向它并级联删除，工作台归属不能原地修改。

### 商品与公开投影

合并事务经 [`PgCommitStore.apply()`](../../packages/collaboration/src/server/pg-store.ts) 把主干记录逐行写进 `public.shared_records`。发布触发器挂在这张表上，是行级的 AFTER 触发器，以定义者权限把可见范围为公开的商品写进公开投影 `published_catalog_items`。它在合并事务内执行，合并回滚时发布一起回滚。协作引擎不用改，专用角色 `admin_collaboration` 也不需要任何新权限。

公开投影只有记录 ID、名称、分类、售价，分区恒为 `public`，登记同步。可见范围改动时触发器增删这一行；商品从公开改成内部，在公开投影里与真的删除没有区别。内部商品和成本价不进任何对外的表，因此：

- 非成员读不到成本价：公开投影没有这一列。
- 工作台的标识不对外：公开投影没有工作台标识，访客拿到的行、快照、日志、通知里都没有。
- 内部商品探不到：它不在任何同步表里，平台的存在性探针 [`rxdb_existing_ids`](../../../docker/sql/04-rxdb-utils-functions.sql) 对一条已改成内部的商品回答「不存在」。
- 撤下有痕迹：公开过又撤下的商品，`public` 分区的日志保留它公开期间的事件与一条移除事件，只有记录标识，没有内容。同步过的访客副本靠这条移除事件删掉本机的行，所以不承诺连痕迹都消失；对外分不出它是改为内部还是被删除。从未公开过的商品没有任何痕迹。离线的访客在下一次成功同步之前仍看得到撤下之前的内容。

其余设计点：

- **触发器的校验。** 按实体名匹配，主干记录不带命名空间。记录 ID 只收规范的小写 UUID，其余写法拒绝并给出原因：主干的主键是文本，投影的主键是 `uuid`，大小写都收的话两边就是两种相等规则，大小写不同的两条主干记录会落到投影的同一行，大写 ID 的商品删除时投影还会留下残行。别的工作台已有同一 ID 的商品时拒绝：公开商品的 ID 所有人可见，不防就能被顶替。跨工作台唯一由主干记录表上的唯一约束保证，内部商品同样占用 ID；触发器里先查后写挡不住两个并发的合并。可见范围缺失时不公开。
- **只在公开字段变化时写投影。** 名称、分类、售价都没变就不动投影。无条件更新的话，公开商品只改成本价也会改投影的时间戳、写一条 `public` 分区的更新日志并广播，一次内部改动就成了对外可见的事件，这次合并也会与订单推送排队。
- **安装即修复。** 迁移每次执行都让公开投影回到与主干一致：按差集增删改，本来一致时不写任何东西。Admin 迁移本来就每次全量重跑，这一步因此兼作回填和修复。附录的原型是清空后经触发器重建，本来一致时也会把每一行先删后插并各写一条日志，不满足「第二次执行不产生变更」的迁移幂等要求，落地时不照它写。
- **写不进。** 公开投影开着 RLS 且只有读策略，表权限即使被放回来，修改也命中 0 行，插入被 RLS 拒绝。
- **不变量。** 公开投影逐行等于主干上可见范围为公开的商品；除发布触发器外没有任何写入者。

### 客户端：三端各三个本机库

| 本机库           | 谁用   | 实体            | 同步                                   |
| ---------------- | ------ | --------------- | -------------------------------------- |
| 工作台库（现有） | 成员   | PR 实体，含商品 | 只存本地，经提交交换上传；远端只读授权 |
| 直写库（新增）   | 成员   | 订单与订单项    | 平台日志同步，按工作台过滤             |
| 访客库（新增）   | 访客页 | 公开商品，只读  | 平台分区同步，`public` 区              |

直写实体不能放进工作台库。平台 working-tree 的 [README](../../../packages/rxdb-plugin-working-tree/README.md) 写明「远端同步拉下来的变更和用户的编辑一样进工作树」「挂在可写检出位上的实例不同步」，订单放进去会被提交进变更请求。

直写库按「用户 × 工作台」建，约定对照 [`teamDatabaseOptions()`](../../packages/collaboration/src/client/team-database.ts)：绑定身份，库级作用域取工作台的作用域键，实体取库级作用域、增删改要 `edit`，装 history 与同步插件，远端用全局会话的同一个 Supabase 客户端。三端各一份工厂、内容相同。

访客库在登录门之外。访客页用公开配置里的地址和公开密钥建一个没有会话的客户端，只登记公开商品这一个只读实体。它不经全局会话，不影响登录后的身份与库名。

换号沿用现有的规则：账号变了整页重载，三个库都按身份命名和绑定。服务端另有上面那道 `updatedBy` 围栏。重载之前已经发出、或正在等自动重试的推送，新增与修改仍被这道围栏挡住，删除不然：会话换人到页面重载之间，重试带着新账号的令牌发出，新账号也有编辑权时删除过得了服务端。直写库因此把每一次请求绑定到建库的身份（见上文「直写实体」）。共用的 Supabase 客户端能不能在取令牌这一步按库核对主体，ADMIN-US-284 开工前先评审。

### 与订单的锁耦合

平台用一把全库咨询锁保证日志 id 顺序等于提交顺序（[`rxdb_change_serialize_append()`](../../../docker/sql/02-rxdb-sync-functions.sql)），写日志的事务从写第一条日志到提交这一段互相排队。发布公开商品的合并因此会挡住订单推送，直到合并提交；反过来，订单一侧的长事务也会让这样的合并等待。合并在事务末尾才写主干，正常窗口很短；只改内部商品、或只改公开商品成本价的合并不写公开投影，不参与排队。

## 实施切片

| 顺序 | 故事                                                                                      | 内容                                                                  | 前置           |
| ---- | ----------------------------------------------------------------------------------------- | --------------------------------------------------------------------- | -------------- |
| 1    | [ADMIN-US-279](../stories/collaboration/ADMIN-US-279-read-only-projection-views.md)       | 每个 `public.admin_*` 投影加拒写触发器，目录核对把关                  | 无，现在就能做 |
| 2    | [ADMIN-US-281](../stories/collaboration/ADMIN-US-281-mixed-install-set.md)                | 部署、本地开发、集成用例与 E2E 栈共用安装清单；分区函数；安装集的核对 | 279            |
| 3    | [ADMIN-US-282](../stories/collaboration/ADMIN-US-282-catalog-via-pr-public-projection.md) | 三端注册商品实体；公开投影与发布触发器                                | 281            |
| 4    | [ADMIN-US-283](../stories/collaboration/ADMIN-US-283-visitor-public-catalog-page.md)      | 登录门之外的公开商品页与访客库                                        | 282            |
| 5    | [ADMIN-US-284](../stories/collaboration/ADMIN-US-284-direct-write-orders.md)              | 订单与订单项的表、策略、直写库与三端页面                              | 281            |

279 必须排在 281 之前。投影视图是属主权限的可更新视图，没有 RLS，只靠迁移里的 REVOKE 保护；平台 01 的末尾对 `public` 里已有的表整库授权。在空库上它先于 Admin 迁移执行，没有影响；安装步骤也只在空库上执行它。279 兜的是安装步骤之外的整库授权：误跑 01、排障时的手工授权。它只守 `admin_*` 视图，01 同时关掉的平台三张表的行级安全不在其内，那一半靠 281 的起点判定、安装集核对与手册里的恢复顺序。

281 先交付可复用的安装清单与核对，282 与 284 才能并行；283 依赖 282。279 与 280 先写失败用例：279 是整库授权之后改得了成员行，280 是只追加新迁移时全量重跑中途读得到。

[ADMIN-US-280](../stories/collaboration/ADMIN-US-280-read-policy-matches-grants.md)（邮箱未验证的成员读不到工作台数据）与本计划无依赖关系，单独排期，不挡 281～284 的开发。新开的读路径（分区日志、订单表）读的是授权函数，本来就不认邮箱未验证的成员，281 与 284 的 AC 把这类成员列进了被拒的一侧。

281、282、284 改动服务端的授权面与对外的读路径，以独立安全评审通过为交付前提（[ADMIN-EPIC-011](../epics/ADMIN-EPIC-011.md)）。

## 按推荐写成、待确认

下面几项产品负责人没有逐条拍板，决策、契约与故事里按推荐写成。确认或改判之后同步改「影响」一列的文档。

| #   | 事项                                                 | 按推荐写成的做法                                                                               | 备选                                                           | 影响                                 |
| --- | ---------------------------------------------------- | ---------------------------------------------------------------------------------------------- | -------------------------------------------------------------- | ------------------------------------ |
| 1   | 公开商品页的地址                                     | `/public/catalog`，登录门之外只开这一条                                                        | 换一个地址                                                     | ADMIN-US-283                         |
| 2   | 公开商品页何时取数据                                 | 打开页面时同步一次，之后只由页面上的刷新入口触发                                               | 打开之后定时或实时自动刷新，要先修订契约 C07 的显式边界        | 契约 C14、ADMIN-US-283               |
| 3   | 登录页与公开商品页的互通入口                         | 公开商品页有登录入口，登录页有到公开商品页的入口                                               | 只留前一个                                                     | ADMIN-US-283                         |
| 4   | 登录用户在公开商品页看到什么                         | 与访客相同，页面不读会话                                                                       | 登录的成员在这一页也看到内部商品                               | 契约 C14、ADMIN-US-283               |
| 5   | 订单怎样进出本机                                     | 显式：订单页上的推送与拉取，联网恢复后不自动推送                                               | 自动同步，要先修订契约 C07 的显式边界                          | 契约 C14、ADMIN-US-284               |
| 6   | 订单入口的用词                                       | 「推送订单」「拉取订单」，旁边常驻一句「直接生效，不经变更请求」                               | 另起一对动词，与工作台的推送、拉取彻底分开                     | 契约 C14、ADMIN-US-284               |
| 7   | 商品的字段                                           | 名称、分类、售价、成本价、可见范围（公开、内部，缺省内部）；公开投影只带名称、分类、售价       | 增减字段                                                       | ADMIN-US-282                         |
| 8   | 订单项与商品的关系                                   | 不关联：订单项的品名与单价是它自己的字段，商品与订单不在同一个本机库                           | 无                                                             | ADMIN-US-284                         |
| 9   | 邮箱未验证的成员在界面上                             | 重新确认身份时照旧由会话层拒绝、回到登录页，重新登录即重新验证；仍持有效会话时按失去查看权处理 | 专门的提示页与重新验证的入口                                   | 契约 C14、ADMIN-US-280               |
| 10  | 访客探得到私有表的元数据、专用角色能调用一批平台函数 | 都接受，登记进安装集核对的基线，多出来时核对会报                                               | 在产品迁移里收回对应的执行权                                   | ADMIN-US-281                         |
| 11  | 登录账号能确认一张订单是否存在（推断）               | 接受并写进手册：订单的记录标识随机、从不公开                                                   | 让平台的存在性探针对订单表不放行                               | ADMIN-US-284                         |
| 12  | 独立安全评审                                         | ADMIN-US-281、282、284 以评审通过为交付前提                                                    | 不设这道前提                                                   | ADMIN-EPIC-011                       |
| 13  | 根需求的改写时点                                     | 根 epic-015、epic-017 的修订稿随 D-36 一并起草，签字后生效                                     | 留到 ADMIN-US-281 交付时改写，D-14 当时是这样做的              | D-36、两份根 epic                    |
| 14  | 公开过的商品撤下之后对外留什么                       | 服务端立即撤下；公开日志保留一条只有记录标识的移除事件；离线的访客在下次同步前仍看得到旧内容   | 撤下之后连移除事件也不留，代价是同步过的访客副本删不掉这一行   | 契约 C14、ADMIN-US-282、ADMIN-US-283 |
| 15  | 一张订单只有一部分记录被服务端接受时                 | 按记录生效，订单页按订单汇总已生效、被拒与结果待确认，被拒的修改可以核对后重新编辑             | 整单原子生效：暂停 ADMIN-US-284，先重审写入协议                | 契约 C14、ADMIN-US-284               |
| 16  | 两人并发改同一张订单                                 | 同一个字段后推送的值生效，不同字段各自保留，不提示冲突                                         | 先拉取才能推送，或给出冲突提示，另立故事                       | 契约 C14、ADMIN-US-284               |
| 17  | 只装了产品迁移的库怎样装上平台 SQL                   | 不原地补装，从零重建                                                                           | 单列补装路径：先核验已装 279，系统表脚本与生产权限脚本同一事务 | ADMIN-US-281                         |

## 不做

- **改 demo。** 它只是参照。
- **给适配器加授权函数名选项。** 库里只有 Admin 一个部署方，不需要。
- **保留「只装产品迁移」的部署形态。** 只留一种安装集。
- **给只装了产品迁移的库原地补装平台 SQL。** 产品没有存量部署，这样的库从零重建。
- **订单整单原子生效。** 首版按记录生效；业务要求整单原子时先暂停 ADMIN-US-284，重审写入协议。
- **把直写实体和 PR 实体放进同一个本机库。** 平台不支持，见上文。
- **按实体的写权限。** 「只有管理员能改商品，编辑者能改别的实体」需要它，Admin 现在只有工作台级的六项。
- **通用的发布机制。** 发布触发器按商品一个实体手写。要发布更多实体时再考虑由数据模式清单生成。
- **异步发布。** 把发布移出合并事务可以解开与订单的锁耦合，但合并成功与访客可见之间会有延迟，还要处理发布失败。
- **demo 订单的其余四张表。** 客户、证件、分类和联结表不做。

## 附录：SQL 原型

[验证记录](mixed-write-verification.md)在计划的安装集上用的原型，装在「平台同步 SQL 的生产口径加原版 Admin 迁移」的库上。落地时拆进产品迁移并按迁移的规范整理。下面的 SQL 是验证时实际装的那一份，保持原样、不改写，免得把没验证过的写法当成验证过的。不能照搬的地方：

1. 订单表只有一张，是示意。落地是订单与订单项两张表，订单项以同工作台的复合外键指向订单（ADMIN-US-284）。
2. 公开投影的修复是清空后重建，落地时按差集（见上文「安装即修复」）。
3. 记录 ID 的校验大小写都收，用原文查重、转成 `uuid` 写投影，删除时又按 `id::text` 比原文。落地只收规范的小写 UUID，增删都按 `uuid` 比较（ADMIN-US-282 AC#5、AC#7）。
4. 跨工作台查重是先查后写，两个并发的合并都能通过。落地用主干记录表上的唯一约束（ADMIN-US-282 AC#15）。
5. 投影的更新是无条件的，公开商品只改成本价也会写公开日志。落地只在名称、分类、售价变化时写（ADMIN-US-282 AC#9）。
6. 触发器在新行不是商品时直接返回，同一个 ID 的记录从商品变成别的实体时投影留下残行（推断，ADMIN-US-282 技术笔记）。
7. 删除策略只判 `edit`，写入人的检查管不到删除。落地在客户端一侧把请求绑定到建库的身份（ADMIN-US-284 AC#17）。
8. 两处 `rxdb_enable_sync_for_table()` 每次执行都调用，会把已有日志整批更新一遍。落地经登记的辅助步骤，已登记且一致时跳过（ADMIN-US-281 AC#14）。

第 3～8 项是 2026-12-12 设计评审对照原型与平台脚本读出来的，没有在栈上复现，见[验证记录](mixed-write-verification.md#设计评审补充的没有在栈上复现的)。

```sql
BEGIN;

-- A. 分区来源。Admin 是这个库唯一的部署方，按平台的扩展方式覆盖 rxdb_caller_buckets()：
--    登录用户读得到 public、自己的 user 区，以及自己可读的工作台（分区键就是作用域键，与 rxdb_caller_grants() 同口径）。
--    必须是 plpgsql 且访客先返回：rxdb_caller_grants() 不给访客执行权，写成 SQL 函数访客会直接得到 401
CREATE OR REPLACE FUNCTION public.rxdb_caller_buckets()
RETURNS text[] LANGUAGE plpgsql STABLE SECURITY INVOKER SET search_path = pg_catalog, pg_temp AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RETURN ARRAY['public']::text[];
  END IF;
  RETURN ARRAY['public', 'user:' || auth.uid()::text]::text[] || ARRAY(
    SELECT g.scope FROM public.rxdb_caller_grants() AS g WHERE 'read' = ANY(g.permissions) ORDER BY 1
  );
END
$$;

-- B. 直写实体（参考 demo 的订单）：走平台的日志同步，按工作台分区。
--    未分区的日志对任何登录账号可读，Admin 允许任何邮箱注册，所以直写实体必须分区
CREATE TABLE IF NOT EXISTS public.direct_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  number varchar NOT NULL,
  amount numeric(12, 2) NOT NULL DEFAULT 0,
  "teamId" text NOT NULL,
  "appId" text NOT NULL,
  "createdAt" timestamptz(3) NOT NULL DEFAULT now(),
  "updatedAt" timestamptz(3) NOT NULL DEFAULT now(),
  "createdBy" varchar,
  "updatedBy" varchar,
  rxdb_bucket text GENERATED ALWAYS AS ('team:' || "teamId" || ':app:' || "appId") STORED
);
ALTER TABLE public.direct_orders ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS direct_orders_read ON public.direct_orders;
CREATE POLICY direct_orders_read ON public.direct_orders FOR SELECT TO authenticated
  USING (rxdb_bucket = ANY ((SELECT public.rxdb_caller_buckets())::text[]));
-- 写：调用者在这个工作台有 edit；写后的行必须记在调用者自己名下（换号时旧账号排队的写入不会以新账号落库）
DROP POLICY IF EXISTS direct_orders_insert ON public.direct_orders;
CREATE POLICY direct_orders_insert ON public.direct_orders FOR INSERT TO authenticated
  WITH CHECK (
    rxdb_bucket = ANY ((SELECT public.rxdb_caller_scopes('edit'))::text[])
    AND "updatedBy" = (SELECT auth.uid())::text
  );
DROP POLICY IF EXISTS direct_orders_update ON public.direct_orders;
CREATE POLICY direct_orders_update ON public.direct_orders FOR UPDATE TO authenticated
  USING (rxdb_bucket = ANY ((SELECT public.rxdb_caller_scopes('edit'))::text[]))
  WITH CHECK (
    rxdb_bucket = ANY ((SELECT public.rxdb_caller_scopes('edit'))::text[])
    AND "updatedBy" = (SELECT auth.uid())::text
  );
DROP POLICY IF EXISTS direct_orders_delete ON public.direct_orders;
CREATE POLICY direct_orders_delete ON public.direct_orders FOR DELETE TO authenticated
  USING (rxdb_bucket = ANY ((SELECT public.rxdb_caller_scopes('edit'))::text[]));
REVOKE ALL ON public.direct_orders FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.direct_orders TO authenticated;
SELECT public.rxdb_enable_sync_for_table('direct_orders', 'public', 'DirectOrder');

-- C. 商品的公开投影：只有公开商品的公开字段，所有人可读（含访客），经平台的分区日志同步（public 区）。
--    内部商品与成本价不出工作台：成员在工作台里读主干
CREATE TABLE IF NOT EXISTS public.published_catalog_items (
  id uuid PRIMARY KEY,
  name varchar NOT NULL,
  category varchar NOT NULL,
  price numeric(12, 2) NOT NULL,
  "createdAt" timestamptz(3) NOT NULL DEFAULT now(),
  "updatedAt" timestamptz(3) NOT NULL DEFAULT now(),
  "createdBy" varchar,
  "updatedBy" varchar,
  rxdb_bucket text GENERATED ALWAYS AS ('public') STORED
);
ALTER TABLE public.published_catalog_items ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS published_catalog_items_read ON public.published_catalog_items;
CREATE POLICY published_catalog_items_read ON public.published_catalog_items FOR SELECT USING (true);
REVOKE ALL ON public.published_catalog_items FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.published_catalog_items TO anon, authenticated;
SELECT public.rxdb_enable_sync_for_table('published_catalog_items', 'public', 'PublishedCatalogItem');

-- 发布触发器：与合并同一个事务
CREATE OR REPLACE FUNCTION admin_private.publish_catalog_item()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  v_id uuid;
BEGIN
  IF TG_OP = 'DELETE' THEN
    IF OLD.entity = 'CatalogItem' THEN
      DELETE FROM public.published_catalog_items WHERE id::text = OLD.record_id;
    END IF;
    RETURN OLD;
  END IF;
  IF NEW.entity <> 'CatalogItem' THEN
    RETURN NEW;
  END IF;
  -- 记录标识必须是 UUID：给出可读的原因，不让类型转换的原始报错冒出去
  IF NEW.record_id !~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$' THEN
    RAISE EXCEPTION 'catalog publish: record id % is not a UUID', NEW.record_id USING ERRCODE = '22023';
  END IF;
  v_id := NEW.record_id::uuid;
  -- 投影的主键是记录标识：别的工作台已有同一标识的商品时拒绝，不顶替别人的行
  IF EXISTS (
    SELECT 1 FROM public.shared_records AS s
    WHERE s.entity = 'CatalogItem' AND s.record_id = NEW.record_id
      AND (s.team_id <> NEW.team_id OR s.app_id <> NEW.app_id)
  ) THEN
    RAISE EXCEPTION 'catalog publish: record id % is already used by another workspace', NEW.record_id
      USING ERRCODE = '23505';
  END IF;
  -- 可见范围缺失时不公开：宁可少公开，不可误公开
  IF COALESCE(NEW.fields->>'visibility', 'tenant') = 'public' THEN
    INSERT INTO public.published_catalog_items (id, name, category, price)
    VALUES (v_id, NEW.fields->>'name', NEW.fields->>'category', (NEW.fields->>'price')::numeric)
    ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, category = EXCLUDED.category, price = EXCLUDED.price;
  ELSE
    DELETE FROM public.published_catalog_items WHERE id = v_id;
  END IF;
  RETURN NEW;
END
$$;
REVOKE ALL ON FUNCTION admin_private.publish_catalog_item() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS publish_catalog_item ON public.shared_records;
CREATE TRIGGER publish_catalog_item AFTER INSERT OR UPDATE OR DELETE ON public.shared_records
  FOR EACH ROW EXECUTE FUNCTION admin_private.publish_catalog_item();
-- 清空并按主干重建：重复执行结果不变，兼作已有主干数据的回填
DELETE FROM public.published_catalog_items;
UPDATE public.shared_records SET fields = fields WHERE entity = 'CatalogItem';

-- D. Admin 的投影视图结构上只读，不依赖 ACL
CREATE OR REPLACE FUNCTION admin_private.reject_projection_write() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  RAISE EXCEPTION 'admin projections are read-only' USING ERRCODE = '42501';
END $$;
REVOKE ALL ON FUNCTION admin_private.reject_projection_write() FROM PUBLIC, anon, authenticated;
DO $$
DECLARE
  v_view regclass;
BEGIN
  FOR v_view IN
    SELECT c.oid::regclass FROM pg_catalog.pg_class c
    WHERE c.relnamespace = 'public'::regnamespace AND c.relkind = 'v' AND c.relname LIKE 'admin\_%'
  LOOP
    EXECUTE pg_catalog.format('DROP TRIGGER IF EXISTS reject_write ON %s', v_view);
    EXECUTE pg_catalog.format(
      'CREATE TRIGGER reject_write INSTEAD OF INSERT OR UPDATE OR DELETE ON %s FOR EACH ROW EXECUTE FUNCTION admin_private.reject_projection_write()',
      v_view
    );
  END LOOP;
END $$;

NOTIFY pgrst, 'reload schema';
COMMIT;
```
