# createSqliteClient()

```ts
function createSqliteClient(dbName, options, owner?): Promise<SqliteClientLike>;
```

Defined in: [rxio-adapter-sqlite-wasm/src/create\_sqlite\_client.ts:46](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-wasm/src/create_sqlite_client.ts#L46)

创建并初始化 sqlite-wasm 客户端。

## Parameters

| Parameter | Type                                                                         | Description                                                                      |
| --------- | ---------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `dbName`  | `string`                                                                     | 库名                                                                             |
| `options` | [`SqliteOptions`](/api/rxio-adapter-sqlite-wasm/interfaces/SqliteOptions.md) | 适配器配置                                                                       |
| `owner?`  | `string`                                                                     | 持有者键：SharedWorker 上共用一个客户端时，断开凭它只交还自己那一份（`release`） |

## Returns

`Promise`&lt;[`SqliteClientLike`](/api/rxio-adapter-sqlite-core/interfaces/SqliteClientLike.md)&gt;

主线程客户端或 Worker / SharedWorker 上那个客户端的远端代理
