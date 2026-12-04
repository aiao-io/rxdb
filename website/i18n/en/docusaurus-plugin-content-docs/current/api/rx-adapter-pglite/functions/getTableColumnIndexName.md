# getTableColumnIndexName()

```ts
function getTableColumnIndexName(metadata, property): string;
```

Defined in: [rx-adapter-pglite/src/pglite.utils.ts:297](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-adapter-pglite/src/pglite.utils.ts#L297)

获取表列索引名称

## Parameters

| Parameter  | Type                                                                                                                                                        |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `metadata` | [`EntityMetadata`](/api/rx/type-aliases/EntityMetadata.md)                                                                                                  |
| `property` | \| [`EntityPropertyMetadata`](/api/rx/type-aliases/EntityPropertyMetadata.md) \| [`EntityRelationMetadata`](/api/rx/type-aliases/EntityRelationMetadata.md) |

## Returns

`string`
