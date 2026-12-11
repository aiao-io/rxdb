# Supabase 统一接入与混合写入方案

设计提案 · 待范围评审

## 推荐做法

先让 `dev-rxdb-supabase` 的订单直写与 Admin 工作台的资产 PR 在**同一个 Supabase PostgreSQL 数据库**运行。客户端共用 `SupabaseSession` 和同一个 Supabase 客户端，两侧各用现有的 RxDB 实例装配。`@aiao/rxdb-adapter-supabase` 提供远端接入、会话、身份和授权。直写交给 `rxdb-plugin-sync`，数据 PR 先复用 Admin 现有的提交交换和合并事务。首期只回答一个问题：两个不同的数据集共用远端和身份后，原有写入行为是否不变，权限是否仍然隔离？不改独立栈的权限，不提取公共插件，也不让同一份正式数据接受两种写入。

```mermaid
flowchart LR
  session[共享 Supabase 会话] --> direct[demo 本地库与日志同步]
  session --> worktree[Admin 本地工作树与协作命令]
  direct <-->|日志推拉| orders
  worktree <-->|提交交换| branches
  subgraph database[同一个 Supabase PostgreSQL 数据库]
    orders[订单表]
    branches[工作台分支与提交] --> merge[Admin 合并事务]
    merge --> shared[主干资产与只读投影]
  end
```

## 已有实现与接入方式

| 场景                       | 当前实现                                                                                                                                    | 在混合方案中的用途                                                                                             |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| 登录、按身份分库、离线授权 | demo 和 Admin 都使用 `SupabaseSession`。`RxDBAdapterSupabase` 可以接收现成的 Supabase 客户端，并读取 `rxdb_caller_grants()`。               | 由装配入口创建一次会话。两个本地库传入同一个 `client`，Admin 的写命令从这份会话取令牌。                        |
| Todo、订单直写             | demo 用 `Full` 和 `rxdb-plugin-sync` 推拉。订单实体包含客户、证件、订单、订单项、分类和联结表。                                             | 复用现有表和推拉命令，覆盖外键顺序、循环引用及撤销重做。                                                       |
| 商品分区与公开浏览         | demo 用 `Filter` 选同步子集，用 `QueryCache` 读公开视图。                                                                                   | 用现有商品用例检查租户授权与访客读取。`QueryCache` 支持远端写入，公开视图的只读由服务端权限保证。              |
| 工作台分支、保存、离线编辑 | Admin 用 `teamDatabaseOptions()` 与 `openTeamDatabase()` 装配，`history` 和 `working-tree` 处理本地工作树。                                 | 用现有资产实体及测试夹具创建分支、编辑和提交。                                                                 |
| 远端提交与合并             | Admin 经 `CollaborationReader.exchange()` 下载，经 `CollaborationApi.command()` 上传和发布。服务端以 `working-tree/exchange` 校验交换记录。 | 沿用 Node 或 Edge Function 命令入口、产品 SQL 和当前保护规则。验证原提交身份、预期分支头、幂等回执和原子合并。 |

实现入口见 [demo 的 RxDB 装配](apps/dev-rxdb-supabase/src/app/setup_rxdb_wa-sqlite.ts#L57)、[Admin 工作台库](rxdb-admin-template/packages/collaboration/src/client/team-database.ts#L185)、[提交下载](rxdb-admin-template/packages/collaboration/src/reader.ts#L999)、[命令客户端](rxdb-admin-template/packages/collaboration/src/client/api.ts#L59)和[服务端交换入口](packages/rxdb-plugin-working-tree/src/exchange.ts)。

### 使用现有 SyncOptions

`RxDBOptions.sync` 登记两侧适配器并提供默认策略。`syncOverrides` 为实体提供完整的 `SyncOptions`，按「实例覆盖、实体装饰器、库默认值」取第一份生效配置。demo 继续用 `Full`、`Filter` 和 `QueryCache`，PR 工作树实体显式使用 `{ type: SyncType.None, local }`，保留本地变更跟踪。自动联结表由 RxDB 根据端点解析，订单、订单项等需要同一事务写入的实体使用同一条写入路径。见 [SyncOptions](packages/rxdb/src/entity/sync-options.interface.ts#L184)、[syncOverrides](packages/rxdb/src/rxdb.interface.ts#L161)和[联结表规则](packages/rxdb/src/sync-contract/entity-sync-resolver.ts#L83)。

Admin 在库级登记同一个 Supabase 适配器作为授权来源。实体继承库级 `None + local + remote` 时会解析成 `full`，因此沿用 Admin 的方式为每个工作树实体生成只含 `local` 的覆盖，用 `rxdb.entitySync.resolveType()` 验证它是 `local`。`working-tree` 会拒绝把提交导入可走日志推送的实体。首期用两个本地实例运行，明确各自的工作树和同步设置。见[实体同步解析](packages/rxdb/src/sync-contract/entity-sync-resolver.ts#L197)、[Admin 配置](rxdb-admin-template/packages/collaboration/src/client/team-database.ts#L185)和[提交导入校验](packages/rxdb-plugin-working-tree/src/working-tree/import-command.ts#L573)。

写入策略通过服务端权限和命令执行。订单等数据使用现有的 REST / 日志直写权限。Admin 工作台的正式数据走现有合并命令，主干保护档位决定零审批一键合并、先审核或多级审批。产品特有的校验可以在同一个服务端合并事务中扩展。见 [Admin 主干保护](rxdb-admin-template/requirements/collaboration-contract.md#c12统一工作台主干写入与压缩合并)和[合并实现](rxdb-admin-template/packages/collaboration/src/server/governance.ts#L974)。

## 分步实施

### 先验证同库部署

现有 demo 通过 `docker/init-db.sh` 安装平台参考 SQL 和 demo 夹具。Admin 的端到端脚本使用另一套一次性 Supabase 栈，因为两边都定义了 `public.rxdb_caller_grants()`。demo 返回 `user:`、`tenant:` 授权，未登录访客得到空结果。Admin 返回已验证邮箱成员的 `team:…:app:…` 授权，RPC 只给 `authenticated` 执行。混合部署要组合授权结果和调用权限，保持两边各自的成员判定。组合函数保留访客空结果，直写和工作台角色只取当前账号在对应作用域内的授权。见 [demo 初始化脚本](docker/init-db.sh#L46)、[demo 授权函数](apps/dev-rxdb-supabase/supabase/catalog-demo.sql#L143)、[demo RPC 授权](docker/sql/production/rxdb-change-grants.sql#L159)和 [Admin 隔离栈说明](rxdb-admin-template/packages/collaboration/scripts/e2e-own-stack.sh#L2)。

首期只支持**新建的一次性空库**。新增一个受版本控制的混合安装入口：加载 demo 初始化、按序执行 Admin 产品迁移，最后由混合安装 SQL 定义组合 RPC 并显式设置执行权限。集成测试只调用这个入口，不在测试里补 SQL。已有 demo 栈和 Admin 独立栈仍用各自入口；不承诺原地升级或在已有 Admin 对象的库上重跑 demo 初始化。原因是[平台初始化](docker/sql/01-rxdb-system-tables.sql#L264)和[业务夹具](docker/sql/03-business-tables.sql#L811)对当时已存在的 `public` 表批量授权，安装顺序本身就是权限边界。

组合时保留两侧的执行身份：demo 查询沿用调用者权限；只有读取 Admin 私有成员的部分使用受限的定义者函数，固定 `search_path`，按 `auth.uid()` 和已验证邮箱筛选。公开 RPC 对 `anon` 返回空集，不授予访客读取 Admin 私表或执行私有成员查询的权限。安装后既核对 RPC 的返回行，也核对角色的实际执行权限及 Admin 表和投影的只读权限。管理员连接只用于布置夹具、故障注入和独立核对；业务请求一律用对应身份。

### 写入与授权矩阵

| 数据集 | 保留的契约 | 必须能区分的结果 |
| --- | --- | --- |
| [demo 订单](apps/dev-rxdb-supabase/supabase/orders-demo.sql#L124) | 六张关系表对登录身份共享，不按租户隔离 | 没有租户或工作台成员资格的登录用户仍能推送；另一登录客户端读到订单及其订单项。访客不能远端写订单。 |
| [租户商品](apps/dev-rxdb-supabase/supabase/catalog-demo.sql#L143) | 租户作用域决定写权限；公开视图供访客读取 | 同一账号在 X 有 `edit`、在 Y 只有 `read`，只能改 X；授予工作台编辑权后仍不能改 Y。访客可读公开商品，授权结果为空。 |
| Admin 资产 | 工作台编辑权只允许改草稿；正式资产经合并发布 | 同时有租户和工作台编辑权的账号可推送订单、上传资产草稿，却不能直写正式资产。另一成员从主干投影先读到旧值，合并后才读到新值。 |

分别以无成员资格、仅租户、仅工作台、两者都有的登录账号核对授权行；租户和工作台权限不得串用，未验证邮箱的工作台成员不得取得团队授权。

### 会话切换由混合装配入口负责

两个库共用客户端，不共用队列。切换身份时，装配入口停止旧同步与工作树发送、隔离旧队列，再为新身份开放写入。已用 A 凭据发出的请求可能完成；它的回包不能写入 B 的本地库。库名不同不能代替这个保证。

### 公共提取另行立项

订单 demo 不消费提交交换，因此同库通过不等于协议可复用。只有出现 Admin 之外需要保留提交身份的跨设备草稿消费者，或 owner 明确决定迁移 Admin 服务端，才按 [US-321](requirements/stories/collaboration/US-321-supabase-commit-exchange.md) 和 [Epic 017](requirements/epics/epic-017-pr-only-team-data.md#价值待证) 另行评审。发布与成员能力分别对照 [US-322](requirements/stories/collaboration/US-322-pr-only-write-mode.md) 和 [US-239](requirements/stories/adapter/US-239-supabase-team-membership-realtime.md)，不列为首期交付。[Admin 三端现有用例](rxdb-admin-template/AGENTS.md#L9)是回归基线；将来确需公共包变更时，与产品接入在同一 PR 评审和验证。

## 测试验收

现有定向测试在 2026 年 12 月 11 日通过。核心同步覆盖 62 项，demo 同步配置 5 项，Admin 工作台、交换和合并 88 项。同库集成用例是下一步验证。可在仓库根目录复跑以下测试。

```bash
pnpm nx run rxdb:test --args='--run --coverage.enabled=false src/__tests__/entity/sync-override.spec.ts'
pnpm nx run dev-rxdb-supabase:test --args='--run --coverage.enabled=false src/app/demo-sync-overrides.spec.ts'
pnpm nx run admin-collaboration:test --args='--coverage.enabled=false src/client/team-database.spec.ts src/server/exchange.spec.ts src/server/submit.spec.ts'
```

**首期通过条件（待实现）**：保留两个独立栈的验收；混合栈从空库经唯一入口安装，跑通上述权限矩阵，并验证以下失败路径。已有定向测试不能替代同库验收。

| 场景 | 服务端或独立客户端必须观察到的结果 |
| --- | --- |
| 绕过合并 | 用可编辑草稿的真实账号，经 REST、通用日志推送尝试修改已有正式资产；目标可正常读取，但写入不生效，主干头、正式资产及发布审计均不变。 |
| 换号竞态 | A 离线积压订单和资产上传，在发送取凭据前暂停；切到同样有两项写权限的 B，再放行。A 的请求不得以 B 身份落库，B 的本地库没有 A 的草稿。另测 A 的在途回包晚于切换到达。 |
| 撤权与重试 | 首次送达的离线写按当前权限判定。已成功但响应丢失的命令按[回执规则](rxdb-admin-template/packages/collaboration/src/server/engine.ts#L266)重新校验调用者及所需权限；允许读取时返回原回执，不重复执行。同一操作 ID 换内容必须拒绝。 |
| 提交交换 | 第二设备导入后保留提交 ID、父链、作者和指纹；两个设备从同一预期头上传不同后继，仅一个推进，另一个得到分叉结果。 |
| 发布事务 | 失效候选不得发布。合并事务中途注入失败后，从另一连接核对主干头、资产、成功回执及发布审计均未改变；正常合并后丢弃响应并重试，主干只推进一次，发布审计只新增一次。 |

## 同一数据集同时接受即时发布和 PR

同一份正式数据需要两种发布入口时，共用同一个服务端发布逻辑和主干头。即时发布按单独的权限在一个事务内校验版本、更新数据、记录提交与审计。PR 合并在同一发布逻辑上校验当前候选和审核。草稿基于价格 `100` 提议改成 `120` 时，若即时发布已改成 `110`，旧候选须按新主干重算，再处理冲突与审批。等实际使用方提出这类写入需求，再用此场景验证共用主干头的机制。
