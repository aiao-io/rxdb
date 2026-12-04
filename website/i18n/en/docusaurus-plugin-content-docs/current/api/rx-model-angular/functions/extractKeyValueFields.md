# extractKeyValueFields()

```ts
function extractKeyValueFields(properties): FieldMetadata[];
```

Defined in: [rx-model/dist/query-builder/utils/metadata-field-extractor.d.ts:129](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/dist/query-builder/utils/metadata-field-extractor.d.ts#L129)

从 keyValue 属性的 properties 提取子字段列表

## Parameters

| Parameter    | Type                                                                             | Description                     |
| ------------ | -------------------------------------------------------------------------------- | ------------------------------- |
| `properties` | [`KeyValuePropertyMetadata`](/api/rx/type-aliases/KeyValuePropertyMetadata.md)[] | keyValue 属性的子属性元数据列表 |

## Returns

[`FieldMetadata`](/api/rx-model-angular/interfaces/FieldMetadata.md)[]

子字段元数据列表
