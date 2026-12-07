# collectInvalidSearchableFields()

```ts
function collectInvalidSearchableFields(metadatas): readonly InvalidSearchableField[];
```

Defined in: [rxio-plugin-search/src/core/schema-validator.ts:54](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-search/src/core/schema-validator.ts#L54)

扫描 entity metadata 中所有被显式标注 `searchable: true` 的字段，
收集类型不合法（非 string/enum/stringArray）的条目。

## Parameters

| Parameter   | Type                                                                                            |
| ----------- | ----------------------------------------------------------------------------------------------- |
| `metadatas` | readonly `Readonly`&lt;[`EntityMetadataType`](/api/rxio/interfaces/EntityMetadataType.md)&gt;[] |

## Returns

readonly [`InvalidSearchableField`](/api/rxio-plugin-search/interfaces/InvalidSearchableField.md)[]

非法字段列表；若全部合法返回空数组。
