# get_table_name_by_metadata()

```ts
function get_table_name_by_metadata(metadata, tableSet): string;
```

Defined in: [packages/rx-adapter-sqlite-core/src/table-name-resolver.ts:76](https://github.com/aiao-io/rxdb/blob/b5232040240cf1ccfbab0ebf9ba882a4af8268a0/packages/rx-adapter-sqlite-core/src/table-name-resolver.ts#L76)

Physical table name of an entity within a given table set.

## Parameters

| Parameter  | Type                                                        | Description     |
| ---------- | ----------------------------------------------------------- | --------------- |
| `metadata` | [`EntityMetadata`](../../rx/type-aliases/EntityMetadata.md) | Entity metadata |
| `tableSet` | [`WorktreeTableSet`](../../rx/classes/WorktreeTableSet.md)  | Table set       |

## Returns

`string`

Unquoted physical table name
