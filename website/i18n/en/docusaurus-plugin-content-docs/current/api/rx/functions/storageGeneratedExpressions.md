# storageGeneratedExpressions()

```ts
function storageGeneratedExpressions(sql): ReadonlyMap<string, string>;
```

Defined in: [rx/src/entity/storage-catalog.ts:139](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx/src/entity/storage-catalog.ts#L139)

从 SQLite 建表目录读取托管生成列的真实表达式，不匹配字符串中的伪声明。

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `sql`     | `string` |

## Returns

`ReadonlyMap`&lt;`string`, `string`&gt;
