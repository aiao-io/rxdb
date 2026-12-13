# storageIndexExpressions()

```ts
function storageIndexExpressions(sql): readonly string[];
```

Defined in: [packages/rx/src/entity/storage-catalog.ts:130](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/entity/storage-catalog.ts#L130)

从 SQLite 索引目录 DDL 读取索引项，表达式仍交由白名单结构解析。

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `sql`     | `string` |

## Returns

readonly `string`[]
