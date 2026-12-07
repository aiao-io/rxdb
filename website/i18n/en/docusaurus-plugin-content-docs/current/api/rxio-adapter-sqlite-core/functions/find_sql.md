# find_sql()

```ts
function find_sql(adapter, metadata, options): GenerateSqlResult;
```

Defined in: [rxio-adapter-sqlite-core/src/query/find\_sql.ts:13](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-sqlite-core/src/query/find_sql.ts#L13)

生成 find 查询

## Parameters

| Parameter  | Type                                                                                                                       |
| ---------- | -------------------------------------------------------------------------------------------------------------------------- |
| `adapter`  | [`RxDBAdapterSqliteBase`](/api/rxio-adapter-sqlite-core/classes/RxDBAdapterSqliteBase.md)                                  |
| `metadata` | [`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md)                                                               |
| `options`  | [`FindOptions`](/api/rxio/interfaces/FindOptions.md)&lt;[`EntityType`](/api/rxio/type-aliases/EntityType.md), `object`&gt; |

## Returns

[`GenerateSqlResult`](/api/rxio-adapter-sqlite-core/interfaces/GenerateSqlResult.md)
