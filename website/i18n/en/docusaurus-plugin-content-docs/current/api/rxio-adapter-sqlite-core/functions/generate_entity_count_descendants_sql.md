# generate_entity_count_descendants_sql()

```ts
function generate_entity_count_descendants_sql(adapter, metadata, options): GenerateSqlResult;
```

Defined in: [rxio-adapter-sqlite-core/src/query/query\_tree\_sql.ts:200](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/query/query_tree_sql.ts#L200)

查询子孙节点数量

## Parameters

| Parameter  | Type                                                                                      |
| ---------- | ----------------------------------------------------------------------------------------- |
| `adapter`  | [`RxDBAdapterSqliteBase`](/api/rxio-adapter-sqlite-core/classes/RxDBAdapterSqliteBase.md) |
| `metadata` | [`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md)                              |
| `options`  | [`FindTreeOptions`](/api/rxio-plugin-tree/interfaces/FindTreeOptions.md)                  |

## Returns

[`GenerateSqlResult`](/api/rxio-adapter-sqlite-core/interfaces/GenerateSqlResult.md)
