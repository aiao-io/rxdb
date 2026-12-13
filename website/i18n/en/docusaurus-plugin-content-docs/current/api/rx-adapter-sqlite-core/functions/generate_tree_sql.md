# generate_tree_sql()

```ts
function generate_tree_sql(adapter, metadata, options): GenerateSqlResult;
```

Defined in: [packages/rx-adapter-sqlite-core/src/query/query\_tree\_sql.ts:88](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-sqlite-core/src/query/query_tree_sql.ts#L88)

生成树查询

## Parameters

| Parameter  | Type                                                                                        |
| ---------- | ------------------------------------------------------------------------------------------- |
| `adapter`  | [`AiaoRxAdapterSqliteBase`](/api/rx-adapter-sqlite-core/classes/AiaoRxAdapterSqliteBase.md) |
| `metadata` | [`EntityMetadata`](/api/rx/type-aliases/EntityMetadata.md)                                  |
| `options`  | `TreeOptions`                                                                               |

## Returns

[`GenerateSqlResult`](/api/rx-adapter-sqlite-core/interfaces/GenerateSqlResult.md)
