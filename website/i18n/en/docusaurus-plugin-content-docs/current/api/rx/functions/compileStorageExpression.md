# compileStorageExpression()

```ts
function compileStorageExpression(metadata, expression, dialect): CompiledStorageExpression;
```

Defined in: [rx/src/entity/storage-expression.ts:111](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx/src/entity/storage-expression.ts#L111)

按方言编译白名单 JSON 表达式，并拒绝无效来源或类型。

## Parameters

| Parameter    | Type                                                             |
| ------------ | ---------------------------------------------------------------- |
| `metadata`   | [`EntityMetadata`](/api/rx/type-aliases/EntityMetadata.md)       |
| `expression` | [`StorageExpression`](/api/rx/type-aliases/StorageExpression.md) |
| `dialect`    | [`StorageDialect`](/api/rx/type-aliases/StorageDialect.md)       |

## Returns

[`CompiledStorageExpression`](/api/rx/interfaces/CompiledStorageExpression.md)
