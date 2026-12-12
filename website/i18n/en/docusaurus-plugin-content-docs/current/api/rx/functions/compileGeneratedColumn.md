# compileGeneratedColumn()

```ts
function compileGeneratedColumn(metadata, column, dialect): CompiledGeneratedColumn;
```

Defined in: [rx/src/entity/generated-column.ts:72](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx/src/entity/generated-column.ts#L72)

编译生成列，验证只读边界、命名和允许的 JSON 标量来源。

## Parameters

| Parameter  | Type                                                                                                 |
| ---------- | ---------------------------------------------------------------------------------------------------- |
| `metadata` | [`EntityMetadata`](/api/rx/type-aliases/EntityMetadata.md)                                           |
| `column`   | [`EntityGeneratedColumnMetadataOptions`](/api/rx/interfaces/EntityGeneratedColumnMetadataOptions.md) |
| `dialect`  | [`StorageDialect`](/api/rx/type-aliases/StorageDialect.md)                                           |

## Returns

[`CompiledGeneratedColumn`](/api/rx/interfaces/CompiledGeneratedColumn.md)
