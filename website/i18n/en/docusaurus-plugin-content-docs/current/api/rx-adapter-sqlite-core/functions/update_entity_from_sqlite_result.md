# update_entity_from_sqlite_result()

```ts
function update_entity_from_sqlite_result<T>(adapter, EntityType, sqliteSuccessResult): Promise<void>;
```

Defined in: [rx-adapter-sqlite-core/src/transaction\_sqlite\_result.ts:177](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-adapter-sqlite-core/src/transaction_sqlite_result.ts#L177)

更新实体缓存
只更新已有的实体，委托给 transaction_sqlite_result

## Type Parameters

| Type Parameter                                                                                 |
| ---------------------------------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityType`](/api/rx/type-aliases/EntityType.md) |

## Parameters

| Parameter             | Type                                                                                    |
| --------------------- | --------------------------------------------------------------------------------------- |
| `adapter`             | [`RxDBAdapterSqliteBase`](/api/rx-adapter-sqlite-core/classes/RxDBAdapterSqliteBase.md) |
| `EntityType`          | `T`                                                                                     |
| `sqliteSuccessResult` | [`SqliteSuccessResult`](/api/rx-adapter-sqlite-core/interfaces/SqliteSuccessResult.md)  |

## Returns

`Promise`&lt;`void`&gt;
