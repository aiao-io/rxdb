# find_sql()

```ts
function find_sql(adapter, metadata, options): GenerateSqlResult;
```

Defined in: [packages/rx-adapter-sqlite-core/src/query/find\_sql.ts:13](https://github.com/aiao-io/rxdb/blob/b5232040240cf1ccfbab0ebf9ba882a4af8268a0/packages/rx-adapter-sqlite-core/src/query/find_sql.ts#L13)

Generates the find query

## Parameters

| Parameter  | Type                                                                                                                     |
| ---------- | ------------------------------------------------------------------------------------------------------------------------ |
| `adapter`  | [`RxDBAdapterSqliteBase`](../classes/RxDBAdapterSqliteBase.md)                                                           |
| `metadata` | [`EntityMetadata`](../../rx/type-aliases/EntityMetadata.md)                                                              |
| `options`  | [`FindOptions`](../../rx/interfaces/FindOptions.md)&lt;[`EntityType`](../../rx/type-aliases/EntityType.md), `object`&gt; |

## Returns

[`GenerateSqlResult`](../interfaces/GenerateSqlResult.md)
