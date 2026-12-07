# create_table_sql()

```ts
function create_table_sql(adapter, metadata, tableSet): string;
```

Defined in: [rxio-adapter-sqlite-core/src/table/create\_table\_sql.ts:328](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/table/create_table_sql.ts#L328)

计算创建表的 sql

## Parameters

| Parameter  | Type                                                                                      | Description        |
| ---------- | ----------------------------------------------------------------------------------------- | ------------------ |
| `adapter`  | [`RxDBAdapterSqliteBase`](/api/rxio-adapter-sqlite-core/classes/RxDBAdapterSqliteBase.md) | 适配器实例         |
| `metadata` | [`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md)                              | 实体元数据         |
| `tableSet` | [`WorktreeTableSet`](/api/rxio/classes/WorktreeTableSet.md)                               | 建在哪一套业务表里 |

## Returns

`string`
