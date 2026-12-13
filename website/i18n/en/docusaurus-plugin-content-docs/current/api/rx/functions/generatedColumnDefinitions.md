# generatedColumnDefinitions()

```ts
function generatedColumnDefinitions(metadata, dialect): string[];
```

Defined in: [packages/rx/src/entity/storage-ddl.ts:8](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/entity/storage-ddl.ts#L8)

生成只读列的 DDL 片段，不改变可写实体属性集。

## Parameters

| Parameter  | Type                                                       |
| ---------- | ---------------------------------------------------------- |
| `metadata` | [`EntityMetadata`](/api/rx/type-aliases/EntityMetadata.md) |
| `dialect`  | [`StorageDialect`](/api/rx/type-aliases/StorageDialect.md) |

## Returns

`string`[]
