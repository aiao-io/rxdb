# getTableColumnIndexName()

```ts
function getTableColumnIndexName(metadata, property, tableSet): string;
```

Defined in: [rxio-adapter-sqlite-core/src/table-name-resolver.ts:138](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-sqlite-core/src/table-name-resolver.ts#L138)

列（或关系列）索引名：`idx_<物理表名>_<属性名>`，跟着物理表名走，所以各套天然不撞。

## Parameters

| Parameter  | Type                                                                                                                                                            | Description      |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------- |
| `metadata` | [`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md)                                                                                                    | 实体元数据       |
| `property` | \| [`EntityPropertyMetadata`](/api/rxio/type-aliases/EntityPropertyMetadata.md) \| [`EntityRelationMetadata`](/api/rxio/type-aliases/EntityRelationMetadata.md) | 属性或关系元数据 |
| `tableSet` | [`WorktreeTableSet`](/api/rxio/classes/WorktreeTableSet.md)                                                                                                     | 表集             |

## Returns

`string`

索引名
