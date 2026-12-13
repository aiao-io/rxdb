# collectInvalidSearchableFields()

```ts
function collectInvalidSearchableFields(metadatas): readonly InvalidSearchableField[];
```

Defined in: [packages/rx-plugin-search/src/core/schema-validator.ts:54](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-search/src/core/schema-validator.ts#L54)

扫描 entity metadata 中所有被显式标注 `searchable: true` 的字段，
收集类型不合法（非 string/enum/stringArray）的条目。

## Parameters

| Parameter   | Type                                                                                          |
| ----------- | --------------------------------------------------------------------------------------------- |
| `metadatas` | readonly `Readonly`&lt;[`EntityMetadataType`](/api/rx/interfaces/EntityMetadataType.md)&gt;[] |

## Returns

readonly [`InvalidSearchableField`](/api/rx-plugin-search/interfaces/InvalidSearchableField.md)[]

非法字段列表；若全部合法返回空数组。
