# mapPropertyType()

```ts
function mapPropertyType(type): PropertyType;
```

Defined in: [packages/rx-model/src/query-builder/utils/metadata-field-extractor.ts:67](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/query-builder/utils/metadata-field-extractor.ts#L67)

将 PropertyType 映射到 FieldMetadata 的 type

## Parameters

| Parameter | Type                                                   | Description     |
| --------- | ------------------------------------------------------ | --------------- |
| `type`    | [`PropertyType`](/api/rx/enumerations/PropertyType.md) | AiaoRx 属性类型 |

## Returns

[`PropertyType`](/api/rx-model/type-aliases/PropertyType.md)

QueryBuilder 属性类型

## Example

```typescript
mapPropertyType(PropertyType.string); // 'string'
mapPropertyType(PropertyType.number); // 'number'
mapPropertyType(PropertyType.boolean); // 'boolean'
```
