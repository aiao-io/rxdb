# compileAdvancedIndex()

```ts
function compileAdvancedIndex(metadata, index, dialect): CompiledAdvancedIndex | null;
```

Defined in: [rx/src/entity/advanced-index.ts:117](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx/src/entity/advanced-index.ts#L117)

编译并验证高级索引；明确排除当前方言时返回 null，生效声明不支持则抛错。

## Parameters

| Parameter  | Type                                                                             |
| ---------- | -------------------------------------------------------------------------------- |
| `metadata` | [`EntityMetadata`](/api/rx/type-aliases/EntityMetadata.md)                       |
| `index`    | [`EntityIndexMetadataOptions`](/api/rx/interfaces/EntityIndexMetadataOptions.md) |
| `dialect`  | [`StorageDialect`](/api/rx/type-aliases/StorageDialect.md)                       |

## Returns

\| [`CompiledAdvancedIndex`](/api/rx/interfaces/CompiledAdvancedIndex.md)
\| `null`
