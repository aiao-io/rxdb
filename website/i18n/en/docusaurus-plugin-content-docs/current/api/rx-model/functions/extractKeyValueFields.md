# extractKeyValueFields()

```ts
function extractKeyValueFields(properties): FieldMetadata[];
```

Defined in: [rx-model/src/query-builder/utils/metadata-field-extractor.ts:407](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/src/query-builder/utils/metadata-field-extractor.ts#L407)

从 keyValue 属性的 properties 提取子字段列表

## Parameters

| Parameter    | Type                                                                             | Description                     |
| ------------ | -------------------------------------------------------------------------------- | ------------------------------- |
| `properties` | [`KeyValuePropertyMetadata`](/api/rx/type-aliases/KeyValuePropertyMetadata.md)[] | keyValue 属性的子属性元数据列表 |

## Returns

[`FieldMetadata`](/api/rx-model/interfaces/FieldMetadata.md)[]

子字段元数据列表
