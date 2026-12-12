# storageIndexExpressions()

```ts
function storageIndexExpressions(sql): readonly string[];
```

Defined in: [rx/src/entity/storage-catalog.ts:130](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx/src/entity/storage-catalog.ts#L130)

从 SQLite 索引目录 DDL 读取索引项，表达式仍交由白名单结构解析。

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `sql`     | `string` |

## Returns

readonly `string`[]
