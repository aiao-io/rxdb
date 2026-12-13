# storageIndexExpressions()

```ts
function storageIndexExpressions(sql): readonly string[];
```

Defined in: [rx/src/entity/storage-catalog.ts:130](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx/src/entity/storage-catalog.ts#L130)

从 SQLite 索引目录 DDL 读取索引项，表达式仍交由白名单结构解析。

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `sql`     | `string` |

## Returns

readonly `string`[]
