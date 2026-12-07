# update_entity_from_sqlite_result()

```ts
function update_entity_from_sqlite_result<T>(adapter, EntityType, sqliteSuccessResult): Promise<void>;
```

Defined in: [rxio-adapter-sqlite-core/src/transaction\_sqlite\_result.ts:174](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/transaction_sqlite_result.ts#L174)

更新实体缓存
只更新已有的实体，委托给 transaction_sqlite_result

## Type Parameters

| Type Parameter                                                                                   |
| ------------------------------------------------------------------------------------------------ |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityType`](/api/rxio/type-aliases/EntityType.md) |

## Parameters

| Parameter             | Type                                                                                      |
| --------------------- | ----------------------------------------------------------------------------------------- |
| `adapter`             | [`RxDBAdapterSqliteBase`](/api/rxio-adapter-sqlite-core/classes/RxDBAdapterSqliteBase.md) |
| `EntityType`          | `T`                                                                                       |
| `sqliteSuccessResult` | [`SqliteSuccessResult`](/api/rxio-adapter-sqlite-core/interfaces/SqliteSuccessResult.md)  |

## Returns

`Promise`&lt;`void`&gt;
