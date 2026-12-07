# mapPropertyType()

```ts
function mapPropertyType(type): PropertyType;
```

Defined in: [rxio-model/src/query-builder/utils/metadata-field-extractor.ts:67](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/query-builder/utils/metadata-field-extractor.ts#L67)

将 PropertyType 映射到 FieldMetadata 的 type

## Parameters

| Parameter | Type                                                     | Description   |
| --------- | -------------------------------------------------------- | ------------- |
| `type`    | [`PropertyType`](/api/rxio/enumerations/PropertyType.md) | RxDB 属性类型 |

## Returns

[`PropertyType`](/api/rxio-model/type-aliases/PropertyType.md)

QueryBuilder 属性类型

## Example

```typescript
mapPropertyType(PropertyType.string); // 'string'
mapPropertyType(PropertyType.number); // 'number'
mapPropertyType(PropertyType.boolean); // 'boolean'
```
