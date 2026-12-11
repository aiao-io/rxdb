# Supabase 统一接入与混合写入方案

设计提案 · 待范围评审

## 推荐做法

先让 `dev-rxdb-supabase` 的订单直写与 Admin 工作台的资产 PR 在**同一个 Supabase PostgreSQL 数据库**运行。客户端共用 `SupabaseSession` 和同一个 Supabase 客户端，两侧各用现有的 RxDB 实例装配。`@aiao/rxdb-adapter-supabase` 提供远端接入、会话、身份和授权。直写交给 `rxdb-plugin-sync`，数据 PR 先复用 Admin 现有的提交交换和合并事务。这样第一步就能验证同库部署和权限边界，也能用真实调用确定公共插件需要提供哪些能力。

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

首个改动建议是一个**独立的混合部署集成用例**。一次性栈加载现有 demo SQL 和 Admin 产品迁移，再由测试安装一个组合授权函数。用同一个已登录会话打开两个本地库，沿用 demo 订单和 Admin 资产夹具。订单推送后立即可读，资产上传草稿后另一成员从主干投影读到旧值，审批合并后读到新值。分别核对访客、仅属租户、仅属工作台及同时拥有两组权限的调用者。单独保留现有 demo 栈与 Admin 仅产品迁移栈的验收，用混合用例证明组合部署。

### 看验证结果提取提交交换

同库用例跑通后，沿 `CollaborationReader.exchange()` 和 `CollaborationApi.command()` 的读写接口确定客户端复用范围。第一批可以共用远端分支头、按预期头上传、分页下载与幂等回执。复用现成的 `importCommits()`、`exportCommits()` 和 `working-tree/exchange`，把 Admin 的客户端和服务端接到同一套经过验证的交换协议。对照 [US-321](requirements/stories/collaboration/US-321-supabase-commit-exchange.md)。

### 逐项扩展发布与成员能力

按 Admin 当前协作契约复用已经运行的发布逻辑。候选版本、审批、合并、审计及事务是第一组发布能力，成员与邀请、权限撤销和实时通知可按使用方需求逐项接入。默认以 Admin 现有 TypeScript 命令入口与 PostgreSQL 事务作为提取起点，Edge Function 和 Node 复用同一引擎。从真实调用提取需要的配置项和插件接口，部署形式以混合用例和范围评审为准。三端继续以同一业务契约验收，迁移对照已有提交 ID、分支头、历史和审计。见 [US-322](requirements/stories/collaboration/US-322-pr-only-write-mode.md)、[US-239](requirements/stories/adapter/US-239-supabase-team-membership-realtime.md)和 [Admin 三端验收入口](rxdb-admin-template/AGENTS.md#L9)。

提取范围以真实复用为依据。应用继续以一个 Supabase 远端适配器接入，配置选择标准发布流程，产品代码或插件提供领域特有规则和交互。根需求的公共提取故事处于 Backlog，试验结果用于评审是否进入这些故事。产品接入及其依赖的公共包改动在同一 PR 评审和验证。见 [Epic 017 的立项条件与待决策项](requirements/epics/epic-017-pr-only-team-data.md#价值待证)。

## 测试验收

现有定向测试在 2026 年 12 月 11 日通过。核心同步覆盖 62 项，demo 同步配置 5 项，Admin 工作台、交换和合并 88 项。同库集成用例是下一步验证。可在仓库根目录复跑以下测试。

```bash
pnpm nx run rxdb:test --args='--run --coverage.enabled=false src/__tests__/entity/sync-override.spec.ts'
pnpm nx run dev-rxdb-supabase:test --args='--run --coverage.enabled=false src/app/demo-sync-overrides.spec.ts'
pnpm nx run admin-collaboration:test --args='--coverage.enabled=false src/client/team-database.spec.ts src/server/exchange.spec.ts src/server/submit.spec.ts'
```

| 阶段           | 通过条件                                                                                                                              |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| 现有配置基线   | 运行核心同步覆盖、demo 同步配置、Admin 工作台与提交和合并用例。                                                                       |
| 同库写入       | 同一账号可按权限推送订单和上传资产草稿。主干在发布前保持原值。REST、通用日志推送及离线重放对受保护正式数据均被服务端拒绝。            |
| 权限与会话     | demo 访客可读公开商品并得到空授权结果。租户授权和工作台授权按作用域返回。换号后旧队列无法跟随新会话发送，撤权后重放被拒。             |
| 提交与发布     | 另一设备导入后保留提交 ID、父链、作者和指纹。旧分支头和失效候选被拒。重复请求取回原回执，主干与审计各更新一次。                       |
| Admin 公共接入 | Angular、React、Vue 的现有用例验证分支续作、接替、成员邀请、审核、讨论、通知和审计；证明 Admin 可用公共能力与产品自身的界面完成流程。 |

## 同一数据集同时接受即时发布和 PR

同一份正式数据需要两种发布入口时，共用同一个服务端发布逻辑和主干头。即时发布按单独的权限在一个事务内校验版本、更新数据、记录提交与审计。PR 合并在同一发布逻辑上校验当前候选和审核。草稿基于价格 `100` 提议改成 `120` 时，若即时发布已改成 `110`，旧候选须按新主干重算，再处理冲突与审批。等实际使用方提出这类写入需求，再用此场景验证共用主干头的机制。
