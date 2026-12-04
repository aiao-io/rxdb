# generate_entity_count_ancestors_sql()

```ts
function generate_entity_count_ancestors_sql(adapter, metadata, options): GenerateSqlResult;
```

Defined in: [rx-adapter-sqlite-core/src/query/query\_tree\_sql.ts:223](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-adapter-sqlite-core/src/query/query_tree_sql.ts#L223)

查询祖先节点数量

## Parameters

| Parameter  | Type                                                                                    |
| ---------- | --------------------------------------------------------------------------------------- |
| `adapter`  | [`RxDBAdapterSqliteBase`](/api/rx-adapter-sqlite-core/classes/RxDBAdapterSqliteBase.md) |
| `metadata` | [`EntityMetadata`](/api/rx/type-aliases/EntityMetadata.md)                              |
| `options`  | [`FindTreeOptions`](/api/rx-plugin-tree/interfaces/FindTreeOptions.md)                  |

## Returns

[`GenerateSqlResult`](/api/rx-adapter-sqlite-core/interfaces/GenerateSqlResult.md)
