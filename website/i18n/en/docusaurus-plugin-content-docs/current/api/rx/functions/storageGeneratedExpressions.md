# storageGeneratedExpressions()

```ts
function storageGeneratedExpressions(sql): ReadonlyMap<string, string>;
```

Defined in: [packages/rx/src/entity/storage-catalog.ts:139](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/entity/storage-catalog.ts#L139)

从 SQLite 建表目录读取托管生成列的真实表达式，不匹配字符串中的伪声明。

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `sql`     | `string` |

## Returns

`ReadonlyMap`&lt;`string`, `string`&gt;
