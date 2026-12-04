# sqliteGetTableNameByMetadata

```ts
const sqliteGetTableNameByMetadata: (metadata, tableSet) => string;
```

Defined in: packages/rx-adapter-sqlite-core/dist/table-name-resolver.d.ts:28

The physical table name of an entity in the given table set.

## Parameters

| Parameter  | Type                                                        | Description     |
| ---------- | ----------------------------------------------------------- | --------------- |
| `metadata` | [`EntityMetadata`](../../rx/type-aliases/EntityMetadata.md) | Entity metadata |
| `tableSet` | [`WorktreeTableSet`](../../rx/classes/WorktreeTableSet.md)  | Table set       |

## Returns

`string`

The unquoted physical table name
