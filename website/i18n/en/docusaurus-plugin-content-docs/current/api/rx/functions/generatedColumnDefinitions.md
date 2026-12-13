# generatedColumnDefinitions()

```ts
function generatedColumnDefinitions(metadata, dialect): string[];
```

Defined in: [rx/src/entity/storage-ddl.ts:8](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx/src/entity/storage-ddl.ts#L8)

生成只读列的 DDL 片段，不改变可写实体属性集。

## Parameters

| Parameter  | Type                                                       |
| ---------- | ---------------------------------------------------------- |
| `metadata` | [`EntityMetadata`](/api/rx/type-aliases/EntityMetadata.md) |
| `dialect`  | [`StorageDialect`](/api/rx/type-aliases/StorageDialect.md) |

## Returns

`string`[]
