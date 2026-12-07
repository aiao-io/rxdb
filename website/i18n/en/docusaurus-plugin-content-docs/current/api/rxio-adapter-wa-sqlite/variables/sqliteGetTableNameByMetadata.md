# sqliteGetTableNameByMetadata

```ts
const sqliteGetTableNameByMetadata: (metadata, tableSet) => string;
```

Defined in: [rxio-adapter-sqlite-core/dist/table-name-resolver.d.ts:28](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/table-name-resolver.d.ts#L28)

实体在给定表集里的物理表名。

## Parameters

| Parameter  | Type                                                         | Description |
| ---------- | ------------------------------------------------------------ | ----------- |
| `metadata` | [`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md) | 实体元数据  |
| `tableSet` | [`WorktreeTableSet`](/api/rxio/classes/WorktreeTableSet.md)  | 表集        |

## Returns

`string`

未加引号的物理表名
