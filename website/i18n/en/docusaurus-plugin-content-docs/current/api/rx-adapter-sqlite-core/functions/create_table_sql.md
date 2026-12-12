# create_table_sql()

```ts
function create_table_sql(adapter, metadata, tableSet): string;
```

Defined in: [rx-adapter-sqlite-core/src/table/create\_table\_sql.ts:337](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-adapter-sqlite-core/src/table/create_table_sql.ts#L337)

计算创建表的 sql

## Parameters

| Parameter  | Type                                                                                    | Description        |
| ---------- | --------------------------------------------------------------------------------------- | ------------------ |
| `adapter`  | [`RxDBAdapterSqliteBase`](/api/rx-adapter-sqlite-core/classes/RxDBAdapterSqliteBase.md) | 适配器实例         |
| `metadata` | [`EntityMetadata`](/api/rx/type-aliases/EntityMetadata.md)                              | 实体元数据         |
| `tableSet` | [`WorktreeTableSet`](/api/rx/classes/WorktreeTableSet.md)                               | 建在哪一套业务表里 |

## Returns

`string`
