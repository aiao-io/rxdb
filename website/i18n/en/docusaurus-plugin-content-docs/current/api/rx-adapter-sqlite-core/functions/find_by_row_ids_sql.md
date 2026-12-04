# find_by_row_ids_sql()

```ts
function find_by_row_ids_sql(metadata, tableSet, rowIds): GenerateSqlResult;
```

Defined in: [rx-adapter-sqlite-core/src/query/find\_by\_row\_ids\_sql.ts:9](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-adapter-sqlite-core/src/query/find_by_row_ids_sql.ts#L9)

生成 findByRowIds 查询

## Parameters

| Parameter  | Type                                                       |
| ---------- | ---------------------------------------------------------- |
| `metadata` | [`EntityMetadata`](/api/rx/type-aliases/EntityMetadata.md) |
| `tableSet` | [`WorktreeTableSet`](/api/rx/classes/WorktreeTableSet.md)  |
| `rowIds`   | `bigint`[]                                                 |

## Returns

[`GenerateSqlResult`](/api/rx-adapter-sqlite-core/interfaces/GenerateSqlResult.md)
