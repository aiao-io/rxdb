# rx-adapter-sqlite-wasm

AiaoRX SQLite 适配器，基于 [@subframe7536/sqlite-wasm](https://github.com/subframe7536/sqlite-wasm)。

与 `@aiao/rx-adapter-wa-sqlite` 共享 `@aiao/rx-adapter-sqlite-core` 中的核心能力；差异在于底层 SQLite WASM 由 subframe 包提供（自定义 wa-sqlite，支持 FTS5 / UPDATE DELETE LIMIT，内置 typesafe VFS 预设）。

## 何时使用

- 需要 subframe 提供的增强 SQLite 特性（UPDATE/DELETE LIMIT）
- 需要类型安全的 VFS 预设
- 需要更灵活的 VFS 选择（包括 OPFS FileHandle）

## 与其他 SQLite 适配器对比

| 特性                | sqlite-wasm               | wa-sqlite | sqlite-wasm (官方)      |
| ------------------- | ------------------------- | --------- | ----------------------- |
| 底层库              | @subframe7536/sqlite-wasm | wa-sqlite | @sqlite.org/sqlite-wasm |
| UPDATE/DELETE LIMIT | ✅                        | ❌        | ❌                      |
| VFS 预设            | 类型安全                  | 手动配置  | 手动配置                |
| OPFS FileHandle     | ✅                        | ❌        | ✅                      |
| 包大小              | ~800KB                    | ~500KB    | ~1MB                    |

## 支持的存储（VFS 预设）

| `vfs` 取值   | 说明                                          | 运行环境        |
| ------------ | --------------------------------------------- | --------------- |
| `memory`     | 纯内存，`MemoryVFS`                           | 主线程/Worker   |
| `idb`        | IndexedDB，`IDBBatchAtomicVFS`                | 主线程/Worker   |
| `idb-memory` | 内存 + IndexedDB 镜像，`IDBMirrorVFS`         | 主线程/Worker   |
| `opfs`       | OPFS，`OPFSCoopSyncVFS`                       | **必须 Worker** |
| `fs-handle`  | 本地文件/OPFS FileHandle，`OPFSAnyContextVFS` | 主线程/Worker   |

## 安装

```bash
npm install @aiao/rx @aiao/rx-adapter-sqlite-wasm
# 或
pnpm add @aiao/rx @aiao/rx-adapter-sqlite-wasm
```

走 Worker / SharedWorker（`opfs` 强制要求）时，Worker 文件需要你自己 `import { expose } from 'comlink'`，
因此还要装 comlink —— 它是本包的**可选 peer 依赖**，严格模式的 pnpm 不会把 core 的传递依赖暴露给你：

```bash
npm install comlink
# 或
pnpm add comlink
```

## 用法

```ts
import { RxDB, SyncType } from '@aiao/rx';
import { RxDBAdapterSqlite } from '@aiao/rx-adapter-sqlite-wasm';

const rxdb = new RxDB({
  dbName: 'my-app',
  entities: [/* 实体类 */],
  sync: {
    local: { adapter: 'sqlite-wasm' },
    type: SyncType.None
  }
});

rxdb.adapter('sqlite-wasm', async db => new RxDBAdapterSqlite(db, { vfs: 'idb' }));

await rxdb.connect('sqlite-wasm');
```

在 Worker 中运行（`opfs` VFS 必须 Worker）：

```ts
// sqlite-wasm.worker.ts
import { SqliteClient } from '@aiao/rx-adapter-sqlite-wasm';
import { expose } from 'comlink';

expose(new SqliteClient());
```

```ts
// 主线程：workerInstance 本身即可选择 Worker transport
rxdb.adapter(
  'sqlite-wasm',
  async db =>
    new RxDBAdapterSqlite(db, {
      vfs: 'opfs',
      worker: true,
      workerInstance: new Worker(new URL('./sqlite-wasm.worker', import.meta.url), { type: 'module' }),
      workerOwnership: 'client'
    })
);
```

`workerOwnership` 默认是 `caller`：同一个 Worker 可在 `disconnect` 后建立新连接，
但调用方最终必须执行 `worker.terminate()`。像上例一样在 adapter 工厂内创建 Worker 时，
应使用 `client`，这样断开或初始化失败都会释放 Comlink 端口并终止线程。

直接调用 `createSqliteClient` 时，先 `await client.disconnect()`，再调用包根入口导出的
`releaseComlinkProxy(client)`；`RxDBAdapterSqlite` 已在 `disconnect()` 内自动完成代理释放。

### 多个标签页共用一条连接（SharedWorker）

SharedWorker 里放一个 `SqliteClient`、每个连上来的端口都 `expose` 它，多个标签页就共用这一条连接：事务按库名在一把跨标签页的
Web Lock（`navigator.locks`）里排队，死在事务中间的标签页留下的事务由下一个拿到锁的标签页回滚；一个标签页断开只交还自己那一份，
最后一个断开时才关库，之后还能再连（`SqliteClient.release(owner)`）。与 Worker 一样，只传 `sharedWorkerInstance`、不写
`sharedWorker: true` 也选中 SharedWorker transport，排队与断开规则完全相同。

## 备份与恢复

`backup()` / `restore()` / `cleanupIncompleteRestore()` 由 [`@aiao/rx-adapter-sqlite-core`](/api/rx-adapter-sqlite-core/README.md) 提供，语义与错误码见那里。

| VFS / 传输          | 备份 / 恢复                                     |
| ------------------- | ----------------------------------------------- |
| 主线程 `memory`     | ✅ 内存库                                       |
| 主线程 `idb`        | ✅ IndexedDB，持久化 `journal_mode` 为 `delete` |
| 专用 Worker `opfs`  | ✅ OPFS，一致快照、独占恢复、失败清理与强杀恢复 |
| 其余 VFS / 传输组合 | ❌ `unsupported_combination`                    |

OPFS 恢复及 `cleanupIncompleteRestore()` 要求 `workerOwnership: 'caller'`（默认值）：临时恢复连接会关闭，随后 `rxdb.connect()` 重新初始化同一个 Worker。调用方在数据库最终销毁后负责 `worker.terminate()`。`'client'` 所有权支持导出备份，但恢复和清理会在打开目标前明确拒绝，因为关闭临时连接会终止这个一次性 Worker。

`idb` / `memory` 的 Worker 传输以及所有 SharedWorker 传输仍未交付备份能力，三个入口均明确拒绝。

## 完整示例

参考 [dev-rx-angular](https://github.com/aiao-io/rx/tree/main/apps/dev-rx-angular) 中的集成示例。

## Fileoverview

`@aiao/rx-adapter-sqlite-wasm` 包入口。

浏览器侧 @subframe7536/sqlite-wasm 适配器。结构与 `rx-adapter-wa-sqlite` 一一对应，
只是底层 SQLite 实现换成 sqlite-wasm + 派生 VFS 加载逻辑。

入口分层：

- core 共享类型与函数（从 `@aiao/rx-adapter-sqlite-core` 再导出）
- 适配器主体 `RxDBAdapterSqlite`
- 客户端 `SqliteClient`，负责 SQLite 连接、变更拦截与批量派发
- 加载工具 `sqliteLoad`：按 VFS 选型懒加载 sqlite-wasm 产物

## Classes

| Class                                                                                   | Description                               |
| --------------------------------------------------------------------------------------- | ----------------------------------------- |
| [RxDBAdapterSqlite](/api/rx-adapter-sqlite-wasm/classes/RxDBAdapterSqlite.md)           | 浏览器 @subframe7536/sqlite-wasm 适配器。 |
| [RxDBAdapterSqliteError](/api/rx-adapter-sqlite-wasm/classes/RxDBAdapterSqliteError.md) | RxDB SQLite 适配器错误类                  |
| [SqliteClient](/api/rx-adapter-sqlite-wasm/classes/SqliteClient.md)                     | 类型安全的同步事件调度器。                |
| [SqliteRepository](/api/rx-adapter-sqlite-wasm/classes/SqliteRepository.md)             | 操作实体仓库                              |

## Interfaces

| Interface                                                                                | Description                                     |
| ---------------------------------------------------------------------------------------- | ----------------------------------------------- |
| [GenerateSqlResult](/api/rx-adapter-sqlite-wasm/interfaces/GenerateSqlResult.md)         | SQL 生成结果：完整的 SQL 语句与可选的参数绑定。 |
| [RxDBAdapterSqliteBase](/api/rx-adapter-sqlite-wasm/interfaces/RxDBAdapterSqliteBase.md) | 与后端无关的 SQLite adapter 基类。              |
| [SqliteOptions](/api/rx-adapter-sqlite-wasm/interfaces/SqliteOptions.md)                 | SQLite 适配器配置接口                           |

## Type Aliases

| Type Alias                                                           | Description                               |
| -------------------------------------------------------------------- | ----------------------------------------- |
| [SupportVFS](/api/rx-adapter-sqlite-wasm/type-aliases/SupportVFS.md) | 支持的 @subframe7536/sqlite-wasm 存储预设 |

## Variables

| Variable                                                                                              | Description                               |
| ----------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| [buildRuleGroup](/api/rx-adapter-sqlite-wasm/variables/buildRuleGroup.md)                             | 生成 ruleGroup sql 查询条件               |
| [ROWID](/api/rx-adapter-sqlite-wasm/variables/ROWID.md)                                               | sqlite 行 id 列名                         |
| [SQLITE\_WASM\_VFS\_LIST](/api/rx-adapter-sqlite-wasm/variables/SQLITE_WASM_VFS_LIST.md)              | -                                         |
| [sqliteGetTableName](/api/rx-adapter-sqlite-wasm/variables/sqliteGetTableName.md)                     | 拼主表集的物理名：`<命名空间>$<逻辑名>`。 |
| [sqliteGetTableNameByMetadata](/api/rx-adapter-sqlite-wasm/variables/sqliteGetTableNameByMetadata.md) | 实体在给定表集里的物理表名。              |

## Functions

| Function                                                                            | Description                            |
| ----------------------------------------------------------------------------------- | -------------------------------------- |
| [createSqliteClient](/api/rx-adapter-sqlite-wasm/functions/createSqliteClient.md)   | 创建并初始化 sqlite-wasm 客户端。      |
| [releaseComlinkProxy](/api/rx-adapter-sqlite-wasm/functions/releaseComlinkProxy.md) | 释放 Comlink 代理占用的 MessagePort。  |
| [sqliteLoad](/api/rx-adapter-sqlite-wasm/functions/sqliteLoad.md)                   | 加载并初始化 @subframe7536/sqlite-wasm |
