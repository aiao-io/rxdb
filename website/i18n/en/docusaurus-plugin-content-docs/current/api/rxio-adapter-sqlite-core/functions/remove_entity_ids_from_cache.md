# remove_entity_ids_from_cache()

```ts
function remove_entity_ids_from_cache<T>(adapter, EntityType, ids): void;
```

Defined in: [rxio-adapter-sqlite-core/src/transaction\_sqlite\_result.ts:188](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-sqlite-core/src/transaction_sqlite_result.ts#L188)

从缓存中移除已删除实体（按 id），并将其状态标记为 removed

## Type Parameters

| Type Parameter                                                                                   |
| ------------------------------------------------------------------------------------------------ |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityType`](/api/rxio/type-aliases/EntityType.md) |

## Parameters

| Parameter    | Type                                                                                      |
| ------------ | ----------------------------------------------------------------------------------------- |
| `adapter`    | [`RxDBAdapterSqliteBase`](/api/rxio-adapter-sqlite-core/classes/RxDBAdapterSqliteBase.md) |
| `EntityType` | `T`                                                                                       |
| `ids`        | [`EntityStaticType`](/api/rxio/type-aliases/EntityStaticType.md)&lt;`T`, `"idType"`&gt;[] |

## Returns

`void`
