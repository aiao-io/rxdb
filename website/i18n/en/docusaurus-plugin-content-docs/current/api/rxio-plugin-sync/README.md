# rxio-plugin-sync

> Implements: [US-025 核心插件化外移](https://github.com/aiao-io/rxio/blob/main/requirements/stories/core/US-025-core-plugin-extraction.md)

推拉同步、冲突落地与仓库依赖序。装上它，`rxdb.syncManager` 才存在。

核心 `@aiao/rxio` 保留的是**原语**：`RxDBSync` 水位表、变更编解码、冲突模型（`ConflictResolution` / `RxDBConflictError`）与同步资格判定。搬进本包的是**消费者**：整库与单仓库两个粒度的 push / pull / sync、冲突落地、依赖拓扑序、过期清理与 QueryCache 出站队列。

## 安装

```bash
pnpm add @aiao/rxio @aiao/rxio-plugin-history @aiao/rxio-plugin-sync
```

`@aiao/rxio-plugin-history` 不是可选的：本包声明 `inject: ['plugin:history']`。

## 使用

```typescript
import { RxDB, SyncType } from '@aiao/rxio';
import { rxDBPluginHistory } from '@aiao/rxio-plugin-history';
import { rxDBPluginSync } from '@aiao/rxio-plugin-sync';

const rxdb = new RxDB({
  dbName: 'notes',
  entities: [Note],
  sync: `{ type: SyncType.Full, local: { adapter: 'wa-sqlite' }, remote: { adapter: 'supabase' } }`
});

// 传工厂函数本身，不要调用它；两句 use() 的先后随意——宿主按 inject 拓扑排序
rxdb.use(rxDBPluginHistory).use(rxDBPluginSync).adapter('wa-sqlite' /* … */);

await rxdb.connect('wa-sqlite');

await rxdb.syncManager.sync();
await rxdb.syncManager.pushRepository('public', 'note');
```

`use()` 必须早于 `connect()`——`connect()` 内部就会调 `init()`。

`connect()` 返回之前本包的 `install()` 一定跑完，这一点比没有 `inject` 的插件更值得留意：声明了依赖的插件**不在** `init()` 里安装，它要等历史插件装好、状态转 `active`，宿主再对齐一趟才轮到它。`rxdb.init()` 之后紧接着读 `rxdb.syncManager` 会读到 `undefined`，那不是缺陷而是时序——`connect()` 是这条链的静止点。

## 主要能力

| 分组     | 入口                                                                                          |
| -------- | --------------------------------------------------------------------------------------------- |
| 推拉     | `push()` / `pull()` / `sync()` / `pushRepository()` / `pullRepository()` / `syncRepository()` |
| 批量     | `bulkSync()` / `getRepositoryDependencyGraph()` / `getRepositorySyncOrder()`                  |
| 仓储状态 | `getRepositorySyncStatus()` / `getAllRepositorySyncStatus()` / `checkRepositoryUpdates()`     |
| 分支     | `syncBranches()`                                                                              |
| 计数     | `refreshPullableCount()`                                                                      |
| 清理     | `cleanupExpired()`                                                                            |

水位线是 `RxDBSync.lastPushedChangeId`，push 与 QueryCache 出站共用同一条——两者都在把本地变更送去远端，各记一条水位会让「已推到哪」在同一张表上有两个答案。

## 与历史插件的关系

单向：本包 `inject: ['plugin:history']`，历史包不认识本包。耦合只走一张窄接口（`SyncHistoryBridge`）——一次往返结束时 undo 边界要作废、待拉计数要结算，而那些状态的主人在历史侧。

两件事的生命周期本就不同，所以它们各自成包：撤销重做要在第一条 `rxdb_change` 之前就位（历史插件因此**不**声明任何 `inject`），推拉同步则只在配了远端时才有意义。

## 与 QueryCache 插件的关系

只有 `import type { QueryCacheRemoteAdapter }`，**不产生** `inject` 运行期依赖。装了本包、没装 `@aiao/rxio-plugin-querycache` 且没有 QueryCache 实体的工作区照常运行。

QueryCache 的实体标识 `queryCacheEntityIdentifier(namespace, entity)` 由本包导出：`public` 用裸实体名，其余命名空间写成 `namespace:entity`。读引擎包的在线读写与本包的出站重放共用它——远端资源映射（如 HTTP 适配器的 `resources`）与本地缓存表都按这个标识定位，两边各拼一份，非 public 实体的离线写就会被重放到同名的公共实体上。读引擎包本就依赖本包，标识只能从这一侧出。

## 没装插件时

`rxdb.syncManager` **不存在**（读到 `undefined`），核心不给一个什么都不做的空壳。

只装了本包、忘了装历史插件时，本包停在 `waiting` 永远装不上——依赖来源尘埃落定后宿主会点名一次：

```
[rxio] Plugin 'sync' is not installed: unsatisfied dependencies [plugin:history]
```

`syncState` 面板上的待拉数由本包维护：远端适配器在实时订阅恢复后发 `syncState.requestPullableRefresh()`，本包接住它并调 `refreshPullableCount()`。没装本包，那个读数就是无人维护——这正是实情，不是零。

## 连接纪元

插件声明 `lifecycle: 'scoped'`，三处宿主改动全部登记在 `install(scope)` 收到的作用域上，`disconnectAll()` 时逆序释放，宿主不调用 `destroy()`：`SyncManager` 实例本身（`destroy()` 随它撤掉 `connected$` 自动回推订阅与远端事件监听）、`rxdb.syncManager` 槽位、`syncState.bindPullableRefresh()` 跳板。释放走逆拓扑序，本包先于历史插件撤销。

重新 `connect()` 装的是一个全新的管理器，而不是复活上一纪元那个——后者指向的事件总线已经拆了。

`@aiao/rxio-plugin-sync` —— 推拉同步、冲突处理与仓库依赖序。

## Remarks

核心 `@aiao/rxio` 只保留**原语**：`RxDBSync` 水位表、变更编解码、冲突模型
（`ConflictResolution` / `RxDBConflictError`）与同步资格判定。搬进本包的是**消费者**：
整库与单仓库两个粒度的 push / pull / sync、冲突落地、依赖拓扑序、过期清理与出站队列。

US-025 阶段 D 之前这些入口挂在 `@aiao/rxio-plugin-history` 的 `VersionManager` 上。
两件事的生命周期本就不同：撤销重做要在第一条 `rxdb_change` 之前就位，推拉同步则只在
配了远端时才有意义，所以它们各自成包。

本包 `inject: ['plugin:history']`，反向没有依赖——历史包不认识本包。这条单向耦合只走
一张窄接口：一次往返结束时 undo 边界要作废、待拉计数要结算，而那些状态的主人在历史侧。

## Example

```ts
import { rxDBPluginHistory } from '@aiao/rxio-plugin-history';
import { rxDBPluginSync } from '@aiao/rxio-plugin-sync';

rxdb.use(rxDBPluginHistory);
rxdb.use(rxDBPluginSync);
await rxdb.connect();

await rxdb.syncManager.sync();
```

## Classes

| Class                                                                                           | Description                                                                  |
| ----------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| [IdentityMismatchError](/api/rxio-plugin-sync/classes/IdentityMismatchError.md)                 | 本地库绑定的身份与当前会话的身份对不上                                       |
| [RemoteBackendMismatchError](/api/rxio-plugin-sync/classes/RemoteBackendMismatchError.md)       | 远端身份与本地同步记录所属的远端对不上                                       |
| [RxDBBucketCleanupBlockedError](/api/rxio-plugin-sync/classes/RxDBBucketCleanupBlockedError.md) | 分区清理时有本地行删不掉：本地别的行还经外键引用着它们（US-033）             |
| [RxDBForeignKeyCycleError](/api/rxio-plugin-sync/classes/RxDBForeignKeyCycleError.md)           | 外键成环的仓库没有被同步（US-038）                                           |
| [RxDBPluginSync](/api/rxio-plugin-sync/classes/RxDBPluginSync.md)                               | 推拉同步 / 冲突 / 仓库依赖序插件。                                           |
| [RxDBSyncBucketProgress](/api/rxio-plugin-sync/classes/RxDBSyncBucketProgress.md)               | 一个分区的拉取进度：每个（实体、分支、分区、同步规则指纹）一行（US-033）     |
| [RxDBSyncBucketRow](/api/rxio-plugin-sync/classes/RxDBSyncBucketRow.md)                         | 本地行与分区的映射：一个本地实体行由哪些（分区、规则指纹）同步而来（US-033） |
| [RxDBSyncIdentityBinding](/api/rxio-plugin-sync/classes/RxDBSyncIdentityBinding.md)             | 本地库绑定的同步身份：单行，第一次与远端交换数据时写下（US-033）             |

## Interfaces

| Interface                                                                                                | Description                                                                                                                                 |
| -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| [BulkSyncOptions](/api/rxio-plugin-sync/interfaces/BulkSyncOptions.md)                                   | 批量同步选项                                                                                                                                |
| [BulkSyncResult](/api/rxio-plugin-sync/interfaces/BulkSyncResult.md)                                     | 批量同步结果                                                                                                                                |
| [CheckRepositoryUpdatesResult](/api/rxio-plugin-sync/interfaces/CheckRepositoryUpdatesResult.md)         | 仓库更新检查结果。                                                                                                                          |
| [CleanupExpiredOptions](/api/rxio-plugin-sync/interfaces/CleanupExpiredOptions.md)                       | 过期数据清理选项                                                                                                                            |
| [CleanupExpiredResult](/api/rxio-plugin-sync/interfaces/CleanupExpiredResult.md)                         | 过期数据清理结果                                                                                                                            |
| [DependencyCycle](/api/rxio-plugin-sync/interfaces/DependencyCycle.md)                                   | 外键成的环（强连通分量，US-038）                                                                                                            |
| [DependencyForeignKey](/api/rxio-plugin-sync/interfaces/DependencyForeignKey.md)                         | 依赖图上的一条外键：`from` 的 `properties` 指向 `to`                                                                                        |
| [GetAllRepositorySyncStatusFilter](/api/rxio-plugin-sync/interfaces/GetAllRepositorySyncStatusFilter.md) | getAllRepositorySyncStatus 的过滤选项                                                                                                       |
| [PendingChangeCountAdapter](/api/rxio-plugin-sync/interfaces/PendingChangeCountAdapter.md)               | 一次数清多个仓库待拉数的远端适配器（US-236），可选能力                                                                                      |
| [PendingChangeProbe](/api/rxio-plugin-sync/interfaces/PendingChangeProbe.md)                             | 待拉数探针：一个仓库（分区实体细到一个区）在游标之后、不是本库推上去的日志条数（US-236）                                                    |
| [QueryCacheOutboxFailure](/api/rxio-plugin-sync/interfaces/QueryCacheOutboxFailure.md)                   | 一次重放失败。                                                                                                                              |
| [QueryCacheOutboxResult](/api/rxio-plugin-sync/interfaces/QueryCacheOutboxResult.md)                     | 一轮出站重放的结果，[flushQueryCacheOutbox](/api/rxio-plugin-sync/functions/flushQueryCacheOutbox.md) 的返回值。                            |
| [RebindRemoteBackendResult](/api/rxio-plugin-sync/interfaces/RebindRemoteBackendResult.md)               | `SyncManager.rebindRemoteBackend()` 的结果                                                                                                  |
| [RepositorySyncStatus](/api/rxio-plugin-sync/interfaces/RepositorySyncStatus.md)                         | 仓库同步状态                                                                                                                                |
| [ScopedEntitySyncInfo](/api/rxio-plugin-sync/interfaces/ScopedEntitySyncInfo.md)                         | 实体在远端的登记信息：[ScopedSyncAdapter.getEntitySyncInfo](/api/rxio-plugin-sync/interfaces/ScopedSyncAdapter.md#getentitysyncinfo) 的答案 |
| [ScopedSyncAdapter](/api/rxio-plugin-sync/interfaces/ScopedSyncAdapter.md)                               | 按授权分区只读同步（US-033）需要远端适配器提供的协议                                                                                        |
| [ScopedSyncIdentitySource](/api/rxio-plugin-sync/interfaces/ScopedSyncIdentitySource.md)                 | 能报告「本地库该绑定给谁」的远端适配器                                                                                                      |
| [SyncBranchesResult](/api/rxio-plugin-sync/interfaces/SyncBranchesResult.md)                             | [SyncManager.syncBranches](/api/rxio-plugin-sync/interfaces/SyncManager.md#syncbranches) 一轮的结果。                                       |
| [SyncManager](/api/rxio-plugin-sync/interfaces/SyncManager.md)                                           | 同步管理器                                                                                                                                  |

## Type Aliases

| Type Alias                                                                                   | Description                                                          |
| -------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| [DependencyGraph](/api/rxio-plugin-sync/type-aliases/DependencyGraph.md)                     | 依赖图 键：`{namespace}:{entity}`。                                  |
| [RxDBForeignKeyCycleReason](/api/rxio-plugin-sync/type-aliases/RxDBForeignKeyCycleReason.md) | 外键成环的仓库推拉不了的原因（US-038）                               |
| [RxDBPluginSyncOptions](/api/rxio-plugin-sync/type-aliases/RxDBPluginSyncOptions.md)         | 本插件当前不接受任何选项                                             |
| [ScopedIdentityKind](/api/rxio-plugin-sync/type-aliases/ScopedIdentityKind.md)               | 绑定身份的种类：未登录的访客共用一个 `anon`，登录用户各自一个 `user` |
| [ScopedSyncIdentity](/api/rxio-plugin-sync/type-aliases/ScopedSyncIdentity.md)               | 同步插件绑定本地库时用的身份，与核心的 `RxDBIdentity` 同形状         |
| [SyncBranchSkipReason](/api/rxio-plugin-sync/type-aliases/SyncBranchSkipReason.md)           | 一条远端分支本轮被跳过的具体原因。                                   |

## Variables

| Variable                                                            | Description    |
| ------------------------------------------------------------------- | -------------- |
| [rxDBPluginSync](/api/rxio-plugin-sync/variables/rxDBPluginSync.md) | 同步插件工厂。 |

## Functions

| Function                                                                                    | Description                                                                                           |
| ------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| [canonicalize](/api/rxio-plugin-sync/functions/canonicalize.md)                             | 与键序无关的 JSON 编码                                                                                |
| [countQueryCacheOutbox](/api/rxio-plugin-sync/functions/countQueryCacheOutbox.md)           | 数一遍所有 QueryCache 仓库在当前分支上还没推回远端的变更行。                                          |
| [filterFingerprint](/api/rxio-plugin-sync/functions/filterFingerprint.md)                   | 实体同步规则的指纹：规则变了，分区进度要重建                                                          |
| [flushQueryCacheOutbox](/api/rxio-plugin-sync/functions/flushQueryCacheOutbox.md)           | 把某个 QueryCache 仓库积压的离线改动重放回远端。                                                      |
| [identityFingerprint](/api/rxio-plugin-sync/functions/identityFingerprint.md)               | 身份指纹：对「后端标识 + 身份」取 SHA-256                                                             |
| [pendingQueryCacheWriteIds](/api/rxio-plugin-sync/functions/pendingQueryCacheWriteIds.md)   | 取出某个 QueryCache 仓库当前**被出站队列占着**的实体 id。                                             |
| [queryCacheEntityIdentifier](/api/rxio-plugin-sync/functions/queryCacheEntityIdentifier.md) | QueryCache 适配器契约里的实体标识：`public` 命名空间写裸实体名，其余命名空间写成 `namespace:entity`。 |
| [scopedDatabaseName](/api/rxio-plugin-sync/functions/scopedDatabaseName.md)                 | 按身份算本地库名                                                                                      |
| [scopedIdentityKind](/api/rxio-plugin-sync/functions/scopedIdentityKind.md)                 | 身份的种类                                                                                            |
