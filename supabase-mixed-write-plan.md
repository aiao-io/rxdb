# Supabase 同项目并存方案：授权来源解耦与同库验证

设计提案 · 待范围评审 · 2026-12-11 按评审结论修订（原题「统一接入与混合写入」）

## 推荐做法

分两步。第一步解耦授权来源：`@aiao/rxdb-adapter-supabase` 的授权函数名可配，Admin 改读自己的 `public.admin_caller_grants()`，不再覆盖平台的 `public.rxdb_caller_grants()`。第二步在一次性空库上把平台参考 SQL、demo 夹具和 Admin 产品迁移装进同一个 Supabase 项目，在服务端层核对两件事：两套安装集互不覆盖，权限不串。两侧的本地库、同步配置、提交交换和合并事务都不改。

不做：组合 RPC、共用会话与同页装配、在并存栈上重写 Admin 已有的交换与合并用例、让同一份正式数据接受两种写入。

```mermaid
flowchart LR
  demo[demo 客户端] <-->|日志推拉| orders
  demo -->|读授权| dg
  admin[Admin 客户端] <-->|提交交换| branches
  admin -->|读授权| ag
  subgraph database[同一个 Supabase 项目]
    dg["rxdb_caller_grants()"]
    orders[订单与商品表]
    ag["admin_caller_grants()"]
    branches[工作台分支与提交] --> merge[Admin 合并事务]
    merge --> shared[主干资产与只读投影]
  end
```

## 评审定下的三件事

| 问题               | 决定                                     | 对方案的影响                                                               |
| ------------------ | ---------------------------------------- | -------------------------------------------------------------------------- |
| 并存栈的具名使用方 | 评审时未能具名                           | 「把同库并存作为受支持的部署形态」标价值待证，留在立项池；首期只交付下面两步 |
| 授权函数同名冲突   | 根治：适配器的授权函数名可配，Admin 改名 | 删去组合 RPC 与混合安装 SQL                                                |
| 同页两库的应用     | 没有，不考虑                             | 删去共用会话、混合装配入口与换号竞态                                       |

## 为什么先解耦授权来源

`public.rxdb_caller_grants()` 现在有四个写入者，都用 `CREATE OR REPLACE` 覆盖同一个函数：[平台默认](docker/sql/04-rxdb-utils-functions.sql#L1782)、[最小安装集](docker/sql/production/rxdb-identity-grants-only.sql#L23)、[demo](apps/dev-rxdb-supabase/supabase/catalog-demo.sql#L143) 和 [Admin 迁移](rxdb-admin-template/supabase/migrations/202611290001_rxdb_caller_grants.sql#L15)。谁最后执行，函数就是谁的。平台把它设计成由部署方覆盖的扩展点，前提是一个库只有一个应用。

这个冲突今天已经有代价：

- Admin 三端协作 E2E 不能在共享测试栈上跑，[脚本头部](rxdb-admin-template/packages/collaboration/scripts/e2e-own-stack.sh#L4)写明原因：产品迁移会把平台租户用例依赖的函数换掉。
- demo 的 SQL 要提醒「重新执行 04 之后再加载一次本文件」（[catalog-demo.sql](apps/dev-rxdb-supabase/supabase/catalog-demo.sql#L14)）。
- Admin 迁移没有台账，每次全量重跑（[migrate.ts](rxdb-admin-template/packages/collaboration/src/server/migrate.ts#L41)），E2E 的命令服务启动时就跑一遍（[browser-server.mjs](rxdb-admin-template/packages/collaboration/scripts/browser-server.mjs#L206)）。在任何并存的库里，Admin 服务每启动一次，这个函数就被换回 Admin 版本，anon 的执行权也被收回：租户成员的写策略随即失效，访客读授权报错。

原方案用「混合安装 SQL 最后定义组合函数」处理冲突。它挡不住第三条，还多出第三份授权逻辑。解耦之后两边不再共用任何可变对象。

## 已有实现与本方案的关系

| 场景                       | 当前实现                                                                                                                                    | 在本方案中                                               |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| 授权快照                   | 适配器写死读 `rxdb_caller_grants()`，平台默认、demo 与 Admin 迁移都覆盖这一个函数。                                                         | 第一步解耦：Admin 读 `admin_caller_grants()`。           |
| 登录与按身份分库           | 两边各自创建 `SupabaseSession`。demo 开访客；Admin 要求邮箱已验证、不开访客。                                                               | 不共用。并存验证里两个客户端各自登录同一个账号。         |
| Todo、订单直写             | demo 用 `Full` 和 `rxdb-plugin-sync` 推拉。订单实体包含客户、证件、订单、订单项、分类和联结表。                                             | 不变。                                                   |
| 商品分区与公开浏览         | demo 用 `Filter` 选同步子集，用 `QueryCache` 读公开视图。                                                                                   | 不变。                                                   |
| 工作台分支、保存、离线编辑 | Admin 用 `teamDatabaseOptions()` 与 `openTeamDatabase()` 装配，`history` 和 `working-tree` 处理本地工作树。                                 | 不变，登记适配器时多传一个函数名。                       |
| 远端提交与合并             | Admin 经 `CollaborationReader.exchange()` 下载，经 `CollaborationApi.command()` 上传和发布。服务端以 `working-tree/exchange` 校验交换记录。 | 不变。                                                   |

实现入口见 [demo 的 RxDB 装配](apps/dev-rxdb-supabase/src/app/setup_rxdb_wa-sqlite.ts#L57)、[Admin 工作台库](rxdb-admin-template/packages/collaboration/src/client/team-database.ts#L185)、[提交下载](rxdb-admin-template/packages/collaboration/src/reader.ts#L999)、[命令客户端](rxdb-admin-template/packages/collaboration/src/client/api.ts#L59)和[服务端交换入口](packages/rxdb-plugin-working-tree/src/exchange.ts)。

### 两侧的同步配置不改

`RxDBOptions.sync` 登记两侧适配器并提供默认策略。`syncOverrides` 为实体提供完整的 `SyncOptions`，按「实例覆盖、实体装饰器、库默认值」取第一份生效配置。demo 继续用 `Full`、`Filter` 和 `QueryCache`。见 [SyncOptions](packages/rxdb/src/entity/sync-options.interface.ts#L184)、[syncOverrides](packages/rxdb/src/rxdb.interface.ts#L161)和[联结表规则](packages/rxdb/src/sync-contract/entity-sync-resolver.ts#L83)。

Admin 在库级登记 Supabase 适配器作为授权来源。实体继承库级 `None + local + remote` 时会解析成 `full`，因此 Admin 为每个工作树实体生成只含 `local` 的覆盖；`working-tree` 会拒绝把提交导入可走日志推送的实体。见[实体同步解析](packages/rxdb/src/sync-contract/entity-sync-resolver.ts#L197)、[Admin 配置](rxdb-admin-template/packages/collaboration/src/client/team-database.ts#L185)和[提交导入校验](packages/rxdb-plugin-working-tree/src/working-tree/import-command.ts#L573)。

写入策略由服务端权限和命令执行。订单等数据使用现有的 REST 与日志直写权限。Admin 工作台的正式数据走现有合并命令，主干保护档位决定零审批一键合并、先审核或多级审批。见 [Admin 主干保护](rxdb-admin-template/requirements/collaboration-contract.md#c12统一工作台主干写入与压缩合并)和[合并实现](rxdb-admin-template/packages/collaboration/src/server/governance.ts#L974)。

## 分步实施

### 第一步：授权来源解耦

平台侧：

- [SupabaseAdapterOptions](packages/rxdb-adapter-supabase/src/supabase.interface.ts#L153) 增加授权函数名选项，命名沿用 `rlsCheck.rpcName` 的先例（暂名 `grantsRpcName`），默认值 `rxdb_caller_grants`。现有应用不用改。
- [callerGrants()](packages/rxdb-adapter-supabase/src/RxDBAdapterSupabase.ts#L587) 按选项调用。服务端没有这个函数时，配置错误的消息写出实际的函数名。
- 选项只决定适配器读哪个函数。写策略用的 [rxdb_caller_scopes()](docker/sql/04-rxdb-utils-functions.sql#L1795) 仍读 `rxdb_caller_grants()`；换了名的部署要在 RLS 里用作用域数组，得自带对应函数。Admin 的 RLS 走 `admin_private.can_read()`，不受影响。

Admin 侧：

- [授权函数迁移](rxdb-admin-template/supabase/migrations/202611290001_rxdb_caller_grants.sql#L15)改为定义 `public.admin_caller_grants()`，函数体、定义者权限和执行权（只给 `authenticated`）不变。迁移每次全量重跑，所以要原地改这个文件，只追加新迁移不够。
- 迁移从此不创建、不替换、也不删除 `public.rxdb_caller_grants()`。无条件 `DROP` 会在并存的库里删掉平台的函数；已有的 Admin 独立部署在发布说明里手工清理一次。
- [登记适配器](rxdb-admin-template/packages/collaboration/src/client/team-database.ts#L482)时传入函数名，三端经协作包共用这一处。
- 两处核对随之收紧：[e2e-own-stack.sh](rxdb-admin-template/packages/collaboration/scripts/e2e-own-stack.sh#L96) 改为 `public` 里没有任何 `rxdb_` 函数与表；[migration-check.mjs](rxdb-admin-template/deploy/scripts/migration-check.mjs#L53) 的目录快照去掉对旧函数名的单列。
- 协作包七个用例与夹具文件、`deploy/migrations.json` 的说明与回滚语句、两份 README 随改名更新。历史证据目录不动。

需求登记按 CONVENTIONS 走：平台一条适配器故事（归 epic-015，与 [US-238](requirements/stories/adapter/US-238-supabase-adapter-identity-grants-only.md) 同组），Admin 一条产品故事。US-238 AC#1 与 [ADMIN-US-224](rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-224-team-database-standard-grants.md) AC#6、AC#7 里写死的函数名随之修订。公共包改动与 Admin 接入在同一 PR 评审和验证。

### 第二步：并存安装入口与同库验证

新增一个受版本控制的并存安装入口，只做两件事：以 `SUPABASE_CI_INIT=full` 起一次性栈（平台参考 SQL 加 demo 夹具，[supabase-ci-up.sh](docker/supabase-ci-up.sh#L18)），再执行 Admin 全部产品迁移。没有第三份 SQL，用例也不在测试里补 SQL。跑完整栈销毁。

并存栈不是 Admin 的部署形态。Admin 仍按 [D-14](rxdb-admin-template/requirements/decisions.md#d-14单一数据通道) 只部署产品迁移，ADMIN-US-224 AC#6 的独立栈验收保留；demo 栈也照旧用自己的入口。

只支持**新建的一次性空库**，且平台 SQL 必须先装。[01](docker/sql/01-rxdb-system-tables.sql#L264) 和 [03](docker/sql/03-business-tables.sql#L811) 对当时已存在的 `public` 表与函数批量授权，安装顺序因此是权限边界：

- Admin 的资产表有兜底。[shared_records](rxdb-admin-template/supabase/migrations/202611170001_commit_store.sql#L51) 等开着 RLS 且只有读策略，表权限被放回来也写不进。
- Admin 的投影视图没有兜底。[admin_members](rxdb-admin-template/supabase/migrations/202611170004_supabase_native.sql#L49)、`admin_invitations` 等是属主权限的可更新视图，没有 RLS，只靠[迁移末尾的 REVOKE](rxdb-admin-template/supabase/migrations/202611170004_supabase_native.sql#L139) 保护。整库授权若在 Admin 迁移之后执行，按推断登录成员可以经 REST 改自己的 `permissions`。这一条尚未实测，由验收表的「误操作探测」实测。

验证全部在 RPC、REST 和目录层完成，不经浏览器。夹具经 Admin 命令服务按真实流程建出，顺带覆盖服务启动时的全量重跑。管理员连接只用于布置夹具和独立核对，业务请求一律用对应身份。验证做成独立的 Nx 目标，只在平台参考 SQL、demo SQL 或 Admin 迁移变更时被 affected 选中。

并存之后各数据集保留的契约：

| 数据集 | 保留的契约 | 必须仍成立的结果 |
| --- | --- | --- |
| [demo 订单](apps/dev-rxdb-supabase/supabase/orders-demo.sql#L124) | 六张关系表对登录身份共享，不按租户隔离 | 没有租户或工作台成员资格的登录用户仍能推送，另一登录身份读到订单及其订单项。访客不能远端写订单。 |
| [租户商品](apps/dev-rxdb-supabase/supabase/catalog-demo.sql#L143) | 租户作用域决定写权限；公开视图供访客读取 | 同一账号在 X 有 `edit`、在 Y 只有 `read`，只能改 X；授予工作台编辑权后仍不能改 Y。访客可读公开商品。 |
| Admin 资产 | 工作台编辑权只允许改草稿；正式资产经合并发布 | 同时有租户和工作台编辑权的账号可推送订单、上传资产草稿，却不能直写正式资产。另一成员从主干投影先读到旧值，合并后才读到新值。 |

## 不做与解锁条件

### 受支持的并存部署形态：价值待证

具名使用方未出现。按 [CONVENTIONS「价值待证」](requirements/CONVENTIONS.md#L272)，把同库并存当作可长期运行、可原地升级的部署形态留在立项池。解锁信号：出现要把 Admin 协作与走日志同步的应用部署进同一个 Supabase 项目的具名使用方。解锁时的范围：

- 把 01 和 03 的整库授权改成显式表清单，让安装顺序不再是权限边界，支持重跑与原地升级。
- 在并存栈上复跑 Admin 三端全栈 E2E 与平台真栈用例。
- 项目级的全局面：GoTrue 配置（CI 栈[自动确认邮箱](docker/docker-compose.ci.yml#L115)并允许匿名登录）、PostgREST 暴露的 schema 与 `max-rows`、`realtime.messages` 上两侧策略的叠加。

### 同页两库与共用会话

没有这样的应用，不设计。将来若出现，先定两件事：

- 会话策略。demo 的会话[开访客](apps/dev-rxdb-supabase/src/app/setup_rxdb_wa-sqlite.ts#L62)、不要求邮箱验证；Admin 的会话[要求邮箱已验证](rxdb-admin-template/packages/collaboration/src/client/session.ts#L325)、不开访客，并由 `AuthSession` 私有创建。一个会话对象只能取一套策略。
- 换号。按会话层已有的标准处理：身份变化后整页重载（[supabase-session.ts](packages/rxdb-adapter-supabase/src/session/supabase-session.ts#L90)），不另造装配入口。

### 公共提取另行立项

第一步只给适配器加一个选项，不提取提交交换。订单 demo 不消费提交交换，同库通过不等于协议可复用。只有出现 Admin 之外需要保留提交身份的跨设备草稿消费者，或 owner 明确决定迁移 Admin 服务端，才按 [US-321](requirements/stories/collaboration/US-321-supabase-commit-exchange.md) 和 [Epic 017](requirements/epics/epic-017-pr-only-team-data.md#价值待证) 另行评审。发布与成员能力分别对照 [US-322](requirements/stories/collaboration/US-322-pr-only-write-mode.md) 和 [US-239](requirements/stories/adapter/US-239-supabase-team-membership-realtime.md)，不列为首期交付。[Admin 三端现有用例](rxdb-admin-template/AGENTS.md#L9)是回归基线。

## 测试验收

现有定向测试在 2026 年 12 月 11 日通过，评审时复跑过。核心同步覆盖 62 项，demo 同步配置 5 项，Admin 工作台、交换和合并 88 项。可在仓库根目录复跑以下测试。

```bash
pnpm nx run rxdb:test --args='--run --coverage.enabled=false src/__tests__/entity/sync-override.spec.ts'
pnpm nx run dev-rxdb-supabase:test --args='--run --coverage.enabled=false src/app/demo-sync-overrides.spec.ts'
pnpm nx run admin-collaboration:test --args='--coverage.enabled=false src/client/team-database.spec.ts src/server/exchange.spec.ts src/server/submit.spec.ts'
```

**首期通过条件（待实现）**：已有定向测试不能替代下面两张表。两个独立栈的验收保留。

第一步，授权来源解耦：

| 场景 | 必须观察到的结果 |
| --- | --- |
| 不配函数名 | 适配器读 `rxdb_caller_grants()`。平台现有真栈用例和 US-238 的最小安装集用例原样通过。 |
| 配了函数名 | 连接、离线重开和刷新授权只调用配置的函数。服务端没有它时报配置错误，消息里是配置的名字。 |
| Admin 独立栈 | 团队库只调用 `admin_caller_grants()`。`public` 里没有任何 `rxdb_` 函数与表。新函数与引擎 `authorize()` 对六项权限矩阵逐项一致。三端 E2E 结果一致。 |

第二步，同库验证：

| 检查 | 服务端或独立客户端必须观察到的结果 |
| --- | --- |
| 互不覆盖 | 安装后 `rxdb_caller_grants()` 的定义与执行权同 demo 独立栈，`admin_caller_grants()` 同 Admin 独立栈。全量重跑 Admin 迁移之后前者不变；重跑 04、catalog-demo.sql 和生产权限脚本之后后者不变。 |
| 授权行 | 访客、无成员资格、仅租户、仅工作台、两者都有、未验证邮箱的工作台成员六类账号：`rxdb_caller_grants()` 不出现 `team:` 行，`admin_caller_grants()` 不出现 `user:` 和 `tenant:` 行，各自与独立栈逐行相同。访客调前者得空集，对后者没有执行权。 |
| 目录逐项相同 | Admin 自有对象的定义、ACL 和策略同 Admin 独立栈，平台与 demo 对象同 demo 独立栈，预期差异为空。Admin 一侧沿用 [migration-check.mjs](rxdb-admin-template/deploy/scripts/migration-check.mjs#L37) 的目录快照。 |
| 跨侧有效权限 | `anon` 和 `authenticated` 对 Admin 对象的权限同 Admin 独立栈。专用角色 `admin_collaboration` 对平台与 demo 的表没有权限，可执行的函数逐个列出。 |
| 绕过合并 | 用可编辑草稿的真实账号，经 REST 写 `shared_records`、`admin_shared` 和各投影视图（重点是 `admin_members`、`admin_invitations`），并用收表名或实体名的平台 RPC 指向 Admin 的表：`rxdb_mutations`、`rxdb_existing_ids`、`rxdb_pull_bucket_snapshot`、`rxdb_entity_history`、`rxdb_enable_sync_for_table` 及其余同类函数。目标可正常读取，写入不生效，主干头、正式资产、成员权限和发布审计均不变。 |
| 误操作探测 | 在并存栈上故意重跑 01：目录比对必须报出 Admin 投影视图的权限差异。同时实测此时登录成员能否经 REST 改 `admin_members`，结果记回本方案。随后销毁该栈。 |

## 同一数据集同时接受即时发布和 PR

这才是字面意义的混合写入，不在首期。同一份正式数据需要两种发布入口时，共用同一个服务端发布逻辑和主干头。即时发布按单独的权限在一个事务内校验版本、更新数据、记录提交与审计。PR 合并在同一发布逻辑上校验当前候选和审核。草稿基于价格 `100` 提议改成 `120` 时，若即时发布已改成 `110`，旧候选须按新主干重算，再处理冲突与审批。等实际使用方提出这类写入需求，再用此场景验证共用主干头的机制。
