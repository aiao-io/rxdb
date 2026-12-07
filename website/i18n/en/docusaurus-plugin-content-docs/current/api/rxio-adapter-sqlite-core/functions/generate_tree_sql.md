# generate_tree_sql()

```ts
function generate_tree_sql(adapter, metadata, options): GenerateSqlResult;
```

Defined in: [rxio-adapter-sqlite-core/src/query/query\_tree\_sql.ts:88](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-sqlite-core/src/query/query_tree_sql.ts#L88)

生成树查询

## Parameters

| Parameter  | Type                                                                                      |
| ---------- | ----------------------------------------------------------------------------------------- |
| `adapter`  | [`RxDBAdapterSqliteBase`](/api/rxio-adapter-sqlite-core/classes/RxDBAdapterSqliteBase.md) |
| `metadata` | [`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md)                              |
| `options`  | `TreeOptions`                                                                             |

## Returns

[`GenerateSqlResult`](/api/rxio-adapter-sqlite-core/interfaces/GenerateSqlResult.md)
