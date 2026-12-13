# compileAdvancedIndex()

```ts
function compileAdvancedIndex(metadata, index, dialect): CompiledAdvancedIndex | null;
```

Defined in: [rx/src/entity/advanced-index.ts:117](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx/src/entity/advanced-index.ts#L117)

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
