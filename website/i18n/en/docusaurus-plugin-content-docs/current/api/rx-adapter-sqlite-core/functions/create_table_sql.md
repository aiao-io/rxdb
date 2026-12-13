# create_table_sql()

```ts
function create_table_sql(adapter, metadata, tableSet): string;
```

Defined in: [packages/rx-adapter-sqlite-core/src/table/create\_table\_sql.ts:337](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-sqlite-core/src/table/create_table_sql.ts#L337)

计算创建表的 sql

## Parameters

| Parameter  | Type                                                                                        | Description        |
| ---------- | ------------------------------------------------------------------------------------------- | ------------------ |
| `adapter`  | [`AiaoRxAdapterSqliteBase`](/api/rx-adapter-sqlite-core/classes/AiaoRxAdapterSqliteBase.md) | 适配器实例         |
| `metadata` | [`EntityMetadata`](/api/rx/type-aliases/EntityMetadata.md)                                  | 实体元数据         |
| `tableSet` | [`WorktreeTableSet`](/api/rx/classes/WorktreeTableSet.md)                                   | 建在哪一套业务表里 |

## Returns

`string`
