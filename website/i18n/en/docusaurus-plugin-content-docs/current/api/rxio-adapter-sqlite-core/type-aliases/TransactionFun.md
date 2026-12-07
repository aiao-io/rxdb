# TransactionFun

```ts
type TransactionFun = (executor) => Promise<unknown>;
```

Defined in: [rxio-adapter-sqlite-core/src/RxDBAdapterSqliteBase.ts:400](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/RxDBAdapterSqliteBase.ts#L400)

事务回调。

## Parameters

| Parameter  | Type                                                                                              |
| ---------- | ------------------------------------------------------------------------------------------------- |
| `executor` | [`SqliteTransactionExecutor`](/api/rxio-adapter-sqlite-core/classes/SqliteTransactionExecutor.md) |

## Returns

`Promise`&lt;`unknown`&gt;

## Remarks

参数是本次事务的 [SqliteTransactionExecutor](/api/rxio-adapter-sqlite-core/classes/SqliteTransactionExecutor.md) —— 持有它才算「在本事务内」。
它保留 `execute()` 透传，因此既有的 `transaction(async tx => tx.execute(sql))` 写法不受影响；
跨适配器可移植的入口是 `tx.query()` / `tx.getRepository()`。
