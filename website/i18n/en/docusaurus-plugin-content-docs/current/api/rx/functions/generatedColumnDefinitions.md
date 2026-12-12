# generatedColumnDefinitions()

```ts
function generatedColumnDefinitions(metadata, dialect): string[];
```

Defined in: [rx/src/entity/storage-ddl.ts:8](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx/src/entity/storage-ddl.ts#L8)

生成只读列的 DDL 片段，不改变可写实体属性集。

## Parameters

| Parameter  | Type                                                       |
| ---------- | ---------------------------------------------------------- |
| `metadata` | [`EntityMetadata`](/api/rx/type-aliases/EntityMetadata.md) |
| `dialect`  | [`StorageDialect`](/api/rx/type-aliases/StorageDialect.md) |

## Returns

`string`[]
