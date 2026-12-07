# rxio-adapter-sqliteai

`@aiao/rxio` 的 [sqliteai](https://github.com/sqliteai) 存储适配器，为核心引擎提供基于 sqliteai 运行时的 SQLite 后端。

## 安装

```bash
pnpm add @aiao/rxio @aiao/rxio-adapter-sqliteai rxjs
```

## 用法

```typescript
import { createSqliteClient, RxDBAdapterSqliteai, sqliteaiLoad } from '@aiao/rxio-adapter-sqliteai';
```

- `RxDBAdapterSqliteai`：接入 `@aiao/rxio` 的适配器实现
- `createSqliteClient` / `SqliteaiClient`：sqliteai 客户端
- `sqliteaiLoad`：运行时加载
- 类型：`SqliteaiOptions`

适配器共享内核（表名解析、规则编译、基础 Repository）来自 [`@aiao/rxio-adapter-sqlite-core`](/api/rxio-adapter-sqlite-core/README.md)。

## 备份与恢复

`backup()` / `restore()` / `cleanupIncompleteRestore()` 由 [`@aiao/rxio-adapter-sqlite-core`](/api/rxio-adapter-sqlite-core/README.md) 提供，语义与错误码见那里。

| 配置                                 | 备份 / 恢复                                                                               |
| ------------------------------------ | ----------------------------------------------------------------------------------------- |
| 不开 `opfs`                          | ✅ 内存库                                                                                 |
| `opfs: true`                         | ✅ OPFS，持久化 `journal_mode` 为 `delete`                                                |
| `opfs: true, opfsFallback: 'memory'` | ❌ `unsupported_combination`（`opfsFallback`）：OPFS 打不开时静默落到内存，恢复目标不确定 |

内置的 vector 与 memory 扩展在每条新连接上建出自己的表（`_sqliteai_vector`、`dbmem_*` 及其 FTS5 影子表，部分带初始行）。
这些表连同初始行就是「空库」本来的样子：恢复只把恰好等于新建空库的目标当作空的，写进这些表的用户数据随归档往返。

在 Worker 里跑时，每次连接租用 Worker 的一条独立子端口：恢复用一条连接写库，之后的 `connect()` 在同一个 Worker 上再开一条。
同一个 `workerInstance` 同一时间只借给一条连接：第二条并发连接会抛 `Worker transport already has an active SQLite client`。
直接调用 `createSqliteClient` 时，先 `await client.disconnect()`，再调用 `@aiao/rxio-adapter-sqlite-core` 导出的
`releaseComlinkProxy(client)` 归还子端口，之后才能在同一个 Worker 上重连；适配器已在 `disconnect()` 内自动完成这一步。

## 文档

- 仓库主页：[https://github.com/aiao-io/rxio](https://github.com/aiao-io/rxio)
- 适配器与存储后端指南见项目文档站

## License

[MIT](https://github.com/aiao-io/rxio/blob/main/LICENSE)

## Classes

| Class                                                                                  | Description                                           |
| -------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| [RxDBAdapterSqliteai](/api/rxio-adapter-sqliteai/classes/RxDBAdapterSqliteai.md)       | 基于 `@sqliteai/sqlite-wasm` 的 RxDB 本地存储适配器。 |
| [RxDBAdapterSqliteError](/api/rxio-adapter-sqliteai/classes/RxDBAdapterSqliteError.md) | RxDB SQLite 适配器错误类                              |
| [SqliteaiClient](/api/rxio-adapter-sqliteai/classes/SqliteaiClient.md)                 | SqliteAI 的 oo1 客户端实现。                          |
| [SqliteRepository](/api/rxio-adapter-sqliteai/classes/SqliteRepository.md)             | 操作实体仓库                                          |

## Interfaces

| Interface                                                                       | Description                                                   |
| ------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| [GenerateSqlResult](/api/rxio-adapter-sqliteai/interfaces/GenerateSqlResult.md) | SQL 生成结果：完整的 SQL 语句与可选的参数绑定。               |
| [SqliteaiOptions](/api/rxio-adapter-sqliteai/interfaces/SqliteaiOptions.md)     | SqliteAI 适配器完整选项（含可选的自定义 Repository 注册表）。 |

## Type Aliases

| Type Alias                                                                                                | Description                                                                      |
| --------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| [SqliteaiLoadOptions](/api/rxio-adapter-sqliteai/type-aliases/SqliteaiLoadOptions.md)                     | `sqliteaiLoad` 接受的运行期选项子集（剥离 worker / repository 配置）。           |
| [SqliteaiRepositoryConstructor](/api/rxio-adapter-sqliteai/type-aliases/SqliteaiRepositoryConstructor.md) | 自定义 Repository 类的构造器签名（用户可覆盖默认 Repository / TreeRepository）。 |

## Variables

| Variable                                                                                             | Description                                                                                                                                                                                                                                           |
| ---------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [BATCH\_TIMEOUT](/api/rxio-adapter-sqliteai/variables/BATCH_TIMEOUT.md)                              | 变更事件批处理超时档位（毫秒）。 越短延迟越低但 CPU 唤醒越频繁；越长越省电但 UI 响应延后。 - `IMMEDIATE` (0): 同步派发，仅在测试场景使用 - `FAST` (4): 约一帧内合并 - `BALANCED` (16): 默认值，约一帧（60fps） - `POWER_SAVE` (50): 移动端 / 后台场景 |
| [buildRuleGroup](/api/rxio-adapter-sqliteai/variables/buildRuleGroup.md)                             | 生成 ruleGroup sql 查询条件                                                                                                                                                                                                                           |
| [ROWID](/api/rxio-adapter-sqliteai/variables/ROWID.md)                                               | sqlite 行 id 列名                                                                                                                                                                                                                                     |
| [sqliteGetTableName](/api/rxio-adapter-sqliteai/variables/sqliteGetTableName.md)                     | 拼主表集的物理名：`<命名空间>$<逻辑名>`。                                                                                                                                                                                                             |
| [sqliteGetTableNameByMetadata](/api/rxio-adapter-sqliteai/variables/sqliteGetTableNameByMetadata.md) | 实体在给定表集里的物理表名。                                                                                                                                                                                                                          |

## Functions

| Function                                                                         | Description                               |
| -------------------------------------------------------------------------------- | ----------------------------------------- |
| [createSqliteClient](/api/rxio-adapter-sqliteai/functions/createSqliteClient.md) | 创建 SqliteAI 客户端实例并完成初始化。    |
| [sqliteaiLoad](/api/rxio-adapter-sqliteai/functions/sqliteaiLoad.md)             | 加载 SqliteAI WASM 模块（带模块级缓存）。 |
