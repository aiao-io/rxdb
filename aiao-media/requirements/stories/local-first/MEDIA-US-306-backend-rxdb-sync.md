---
id: MEDIA-US-306
product: aiao-media
title: 后台服务 AiaoRX 双向同步
status: In Review
priority: High
epic: MEDIA-EPIC-004
created: 2026-11-15
updated: 2026-12-06
dependsOn: [MEDIA-US-302, MEDIA-US-303, MEDIA-US-208]
tags: [rxdb, sync, backend, supabase, realtime, rls]
---

# 用户故事：后台服务 AiaoRX 双向同步

## 作为/我想要/以便

**作为** 后台配置服务

**我想要** 使用与前端一致的 AiaoRX 实体、同步和冲突处理能力

**以便** 后台可以在本地可靠处理配置，并在网络恢复后与 Supabase 和前端收敛到同一份业务数据

## 范围边界

### In Scope

- Node 后台服务运行本地 AiaoRX，使用 PGlite、SQLite 或已验证的本地 adapter。
- 接入 `@aiao/rx-adapter-supabase`、`@aiao/rx-plugin-sync`，并按需接入 history 与 working-tree。
- 后台使用专用 Supabase Auth 身份或普通 JWT 同步，不把 service role 当作普通同步身份。
- 启动时执行远端 backend identity、RLS、schema 和同步游标检查。
- 支持业务实体的 pull、push、批量变更、断线重试、Realtime 通知和进程重启恢复。
- 业务变更遵守 revision/CAS、删除传播、幂等和审计规则。
- Auth Admin、封禁、绕过 RLS 和其他特权动作调用 Edge Function。

### Out of Scope

- 将 AiaoRX 内部系统表全部暴露为公共 Supabase 表。
- 完整 AiaoRX commit graph 同步；该范围由 MEDIA-US-308 负责。
- PGMQ 消费者本身；队列 PoC 由 MEDIA-US-110 负责。
- 使用后台进程绕过 RLS 读取全库数据。

## 验收标准

| #   | 前置条件                                       | 操作                       | 预期结果                                                                    | 状态 |
| --- | ---------------------------------------------- | -------------------------- | --------------------------------------------------------------------------- | ---- |
| 1   | 后台服务配置有效普通 JWT 和本地数据库          | 启动服务并连接 Supabase    | 本地 AiaoRX、Supabase adapter、同步插件和 Realtime 正常初始化；RLS 检查通过 | ✅   |
| 2   | 前端已创建或修改共享业务实体                   | 后台服务执行 pull/sync     | 后台本地 AiaoRX 收到同一实体和 revision，字段不丢失                         | ✅   |
| 3   | 后台修改允许写入的业务实体                     | 执行 push/sync             | Supabase 业务表和 `rxdb_change` 收到变更；前端后续可以拉取                  | ✅   |
| 4   | 后台进程同步到一半退出或网络断开               | 重启服务并重新同步         | 游标和未确认变更可恢复，不重复应用已确认变更，不丢失本地变更                | ✅   |
| 5   | 两个客户端同时修改同一实体                     | 同步并产生 revision 冲突   | 按实体冲突策略返回可观察结果；不能静默覆盖另一方数据                        | ✅   |
| 6   | 后台使用错误 workspace、过期身份或普通用户身份 | 读取或写入不属于自己的数据 | RLS/RPC 拒绝请求，本地保留数据并暂停对应远程写入                            | ✅   |
| 7   | 后台需要读取 Auth 用户或封禁账号               | 执行特权动作               | 服务调用 Edge Function；同步连接本身没有 service role 权限                  | ✅   |
| 8   | Supabase 远端重建或 `rxdb_change` 被重置       | 后台再次连接               | 检测到 remote backend identity 不一致，停止危险同步并给出可恢复错误         | ✅   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过。

## 2026-12-06 隔离验收

本轮使用生产构建的 Web、一次性 Supabase 和独立 Node 进程。后台使用普通账号 JWT。运行 `pnpm nx run aiao-media-e2e:backend-rxdb-supabase-e2e` 可重建环境并复验，测试结束后删除容器、卷和本地副本。

| 验收项 | 实测结果                                                                                                                                                                                                                                |
| ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AC1、2 | Web 在编辑器保存草稿并启用同步。Node 启动时检查 RLS，拉取同一工作区的草稿，主键、来源、载荷、修订号和删除标记逐字段一致。两个独立节点通过私有 Realtime 频道收到了变更通知。                                                             |
| AC3、4 | Node 修改草稿后，在发送写入请求前，以及远端已提交但本地尚未收到回执时，分别强制终止进程。新进程打开同一目录，先读出上次游标和一条待推修改。恢复同步后，两种情形都只新增一条远端变更日志，修订号只增加 1，Web 编辑器显示后台写入的文本。 |
| AC4、5 | Realtime 断开期间另一节点新增记录，重连后补拉，重复同步拉取量为 0。两个节点基于同一修订并发写入，过期的一方收到修订冲突，数据库保留先写入的内容，后续删除标记正常传播。                                                                 |
| AC6、7 | 隔离工作区停权时后台暂停，待推修订仍可本地读取，远端日志数不变。恢复权限后继续同步。普通账号调用管理员 Edge 函数返回 403，授予管理员成员资格后可用原 JWT 经同一函数查询账号。不同工作区的配置数据互不可见。                             |
| AC8    | 为临时库更换 backend identity 后，有待推变更的节点进入暂停状态，远端修订不变。恢复原 identity 后继续同步，待推修订只推送一次。                                                                                                          |

后台 Node 入口由 `pnpm nx run aiao-media-api:build-node` 生成在 `aiao-media/apps/api/dist-node/backend-rxdb.mjs`。调用 `openBackendAiaoRx` 或 `openBackendConfigAiaoRx` 时传入持久卷目录 `dataRoot`，由 `BackendAiaoRxLifecycle` 管理同步。目录按 Supabase 地址、账号、工作区和库名隔离，每份副本在进程重启后沿用自己的客户端标识，使用同一目录的第二个写入者会被拒绝。未配置持久目录的内存模式只适用于临时节点。

8 条功能 AC 已通过隔离验收，进入 In Review。双区域正式部署验证和 MEDIA-US-303 的外部验收仍待完成。

## 交付阶段

| 阶段 | 范围                                 | 关闭条件                                    |
| ---- | ------------------------------------ | ------------------------------------------- |
| A    | 后台 AiaoRX 与 Supabase adapter 接线 | AC1、AC8 通过                               |
| B    | 业务实体双向同步                     | AC2–5 通过                                  |
| C    | 权限和特权边界                       | AC6–7 通过；普通同步身份不具备 service role |

## 技术笔记

仓库已有 [Supabase AiaoRX 适配器](../../../../packages/rx-adapter-supabase/README.md) 和 [同步插件](../../../../packages/rx-plugin-sync/README.md)，支持 `pullChanges`、`mergeChanges`、`pullChangesBatch`、Realtime、`syncManager.sync()` 和 `syncManager.syncBranches()`。该故事只同步业务实体和分支元数据，不把 `Commit`、`CommitChangeSet` 等系统实体直接加入普通同步。

后台服务使用普通 JWT 是安全边界：RLS 仍然生效，审计记录有明确服务账号，错误配置不会直接拥有全库读写权限。

## 实现文件

- `packages/rx-adapter-supabase/` — Supabase remote adapter。
- `packages/rx-plugin-sync/` — AiaoRX 双向同步和分支同步。
- `aiao-media/apps/api/` — 后台服务和当前任务服务接线。
- `aiao-media/infra/supabase/migrations/` — 业务实体、RLS、`rxdb_change` 和分支表。

## References

- [架构评审](../../plans/supabase-first-architecture-review-20261115.md#6-后台服务必须使用-aiaorx-同步)
- [MEDIA-US-302 多端草稿同步与冲突处理](MEDIA-US-302-draft-sync.md)
- [MEDIA-US-303 平台账号与同步管理](MEDIA-US-303-sync-targets.md)
- [需求约定](../../CONVENTIONS.md)
