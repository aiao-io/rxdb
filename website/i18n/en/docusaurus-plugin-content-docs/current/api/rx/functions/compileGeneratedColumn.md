# compileGeneratedColumn()

```ts
function compileGeneratedColumn(metadata, column, dialect): CompiledGeneratedColumn;
```

Defined in: [packages/rx/src/entity/generated-column.ts:72](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/entity/generated-column.ts#L72)

编译生成列，验证只读边界、命名和允许的 JSON 标量来源。

## Parameters

| Parameter  | Type                                                                                                 |
| ---------- | ---------------------------------------------------------------------------------------------------- |
| `metadata` | [`EntityMetadata`](/api/rx/type-aliases/EntityMetadata.md)                                           |
| `column`   | [`EntityGeneratedColumnMetadataOptions`](/api/rx/interfaces/EntityGeneratedColumnMetadataOptions.md) |
| `dialect`  | [`StorageDialect`](/api/rx/type-aliases/StorageDialect.md)                                           |

## Returns

[`CompiledGeneratedColumn`](/api/rx/interfaces/CompiledGeneratedColumn.md)
