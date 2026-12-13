# compileStorageExpression()

```ts
function compileStorageExpression(metadata, expression, dialect): CompiledStorageExpression;
```

Defined in: [packages/rx/src/entity/storage-expression.ts:112](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/entity/storage-expression.ts#L112)

按方言编译白名单 JSON 表达式，并拒绝无效来源或类型。

## Parameters

| Parameter    | Type                                                             |
| ------------ | ---------------------------------------------------------------- |
| `metadata`   | [`EntityMetadata`](/api/rx/type-aliases/EntityMetadata.md)       |
| `expression` | [`StorageExpression`](/api/rx/type-aliases/StorageExpression.md) |
| `dialect`    | [`StorageDialect`](/api/rx/type-aliases/StorageDialect.md)       |

## Returns

[`CompiledStorageExpression`](/api/rx/interfaces/CompiledStorageExpression.md)
