# get_table_name_by_metadata()

```ts
function get_table_name_by_metadata(metadata, tableSet): string;
```

Defined in: [rxio-adapter-sqlite-core/src/table-name-resolver.ts:76](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-sqlite-core/src/table-name-resolver.ts#L76)

实体在给定表集里的物理表名。

## Parameters

| Parameter  | Type                                                         | Description |
| ---------- | ------------------------------------------------------------ | ----------- |
| `metadata` | [`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md) | 实体元数据  |
| `tableSet` | [`WorktreeTableSet`](/api/rxio/classes/WorktreeTableSet.md)  | 表集        |

## Returns

`string`

未加引号的物理表名
