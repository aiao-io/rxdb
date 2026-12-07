# extractKeyValueFields()

```ts
function extractKeyValueFields(properties): FieldMetadata[];
```

Defined in: [rxio-model/src/query-builder/utils/metadata-field-extractor.ts:407](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/query-builder/utils/metadata-field-extractor.ts#L407)

从 keyValue 属性的 properties 提取子字段列表

## Parameters

| Parameter    | Type                                                                               | Description                     |
| ------------ | ---------------------------------------------------------------------------------- | ------------------------------- |
| `properties` | [`KeyValuePropertyMetadata`](/api/rxio/type-aliases/KeyValuePropertyMetadata.md)[] | keyValue 属性的子属性元数据列表 |

## Returns

[`FieldMetadata`](/api/rxio-model/interfaces/FieldMetadata.md)[]

子字段元数据列表
