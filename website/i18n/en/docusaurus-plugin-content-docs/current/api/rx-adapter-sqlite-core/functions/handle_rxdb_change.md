# handle_rxdb_change()

```ts
function handle_rxdb_change<T>(adapter, event): Promise<void>;
```

Defined in: [rx-adapter-sqlite-core/src/handle\_rx\_change.ts:257](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-adapter-sqlite-core/src/handle_rx_change.ts#L257)

处理 SQLite 变更事件，将 update_hook 触发的行变更转换为 RxDB 实体事件。

设计为 fire-and-forget：由 update_hook 同步调用，内部异步查询不阻塞调用方。
失败通过 [RxDBAdapterSqliteBase.emitChangeError](/api/rx-adapter-sqlite-core/classes/RxDBAdapterSqliteBase.md#emitchangeerror) 上报（无监听器时降级为
`console.error`）；这条路径没有调用方，抛出只会变成 unhandled rejection（SQLC-012）。
高频场景下事件处理可能堆积，但由于 SqliteClient 内部队列保证串行执行，不会产生并发问题。

## Type Parameters

| Type Parameter                                                                                 |
| ---------------------------------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityType`](/api/rx/type-aliases/EntityType.md) |

## Parameters

| Parameter | Type                                                                                    |
| --------- | --------------------------------------------------------------------------------------- |
| `adapter` | [`RxDBAdapterSqliteBase`](/api/rx-adapter-sqlite-core/classes/RxDBAdapterSqliteBase.md) |
| `event`   | [`SqliteChangeEvent`](/api/rx-adapter-sqlite-core/interfaces/SqliteChangeEvent.md)      |

## Returns

`Promise`&lt;`void`&gt;
