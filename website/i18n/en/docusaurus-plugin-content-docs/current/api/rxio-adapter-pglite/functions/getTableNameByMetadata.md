# getTableNameByMetadata()

```ts
function getTableNameByMetadata(metadata, tableSet): string;
```

Defined in: [rxio-adapter-pglite/src/table-name-resolver.ts:103](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-pglite/src/table-name-resolver.ts#L103)

实体在给定表集里的完全限定表名。

## Parameters

| Parameter  | Type                                                         | Description |
| ---------- | ------------------------------------------------------------ | ----------- |
| `metadata` | [`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md) | 实体元数据  |
| `tableSet` | [`WorktreeTableSet`](/api/rxio/classes/WorktreeTableSet.md)  | 表集        |

## Returns

`string`

双引号包裹的 `"schema"."table"` 字符串
