# extractKeyValueFields()

```ts
function extractKeyValueFields(properties): FieldMetadata[];
```

Defined in: [rxio-model/dist/query-builder/utils/metadata-field-extractor.d.ts:129](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/query-builder/utils/metadata-field-extractor.d.ts#L129)

从 keyValue 属性的 properties 提取子字段列表

## Parameters

| Parameter    | Type                                                                               | Description                     |
| ------------ | ---------------------------------------------------------------------------------- | ------------------------------- |
| `properties` | [`KeyValuePropertyMetadata`](/api/rxio/type-aliases/KeyValuePropertyMetadata.md)[] | keyValue 属性的子属性元数据列表 |

## Returns

[`FieldMetadata`](/api/rxio-model-angular/interfaces/FieldMetadata.md)[]

子字段元数据列表
