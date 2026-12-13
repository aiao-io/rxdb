# getTableNameByMetadata()

```ts
function getTableNameByMetadata(metadata, tableSet): string;
```

Defined in: [rx-adapter-pglite/src/table-name-resolver.ts:103](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-adapter-pglite/src/table-name-resolver.ts#L103)

实体在给定表集里的完全限定表名。

## Parameters

| Parameter  | Type                                                       | Description |
| ---------- | ---------------------------------------------------------- | ----------- |
| `metadata` | [`EntityMetadata`](/api/rx/type-aliases/EntityMetadata.md) | 实体元数据  |
| `tableSet` | [`WorktreeTableSet`](/api/rx/classes/WorktreeTableSet.md)  | 表集        |

## Returns

`string`

双引号包裹的 `"schema"."table"` 字符串
