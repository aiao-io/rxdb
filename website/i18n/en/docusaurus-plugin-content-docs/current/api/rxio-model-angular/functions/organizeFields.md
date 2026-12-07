# organizeFields()

```ts
function organizeFields(fields): FieldMetadata[];
```

Defined in: [rxio-model/dist/query-builder/utils/metadata-field-extractor.d.ts:159](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/query-builder/utils/metadata-field-extractor.d.ts#L159)

对字段进行分组和排序

## Parameters

| Parameter | Type                                                                     | Description    |
| --------- | ------------------------------------------------------------------------ | -------------- |
| `fields`  | [`FieldMetadata`](/api/rxio-model-angular/interfaces/FieldMetadata.md)[] | 字段元数据列表 |

## Returns

[`FieldMetadata`](/api/rxio-model-angular/interfaces/FieldMetadata.md)[]

排序后的字段列表

## Remarks

排序规则：

1. 按层级深度排序（字段名中 '.' 的数量）
2. 同一层级按字段名字母顺序排序

## Example

```typescript
const fields = [
  { name: 'orders.id', ... },
  { name: 'name', ... },
  { name: 'id', ... },
  `{ name: 'orders.total', ... }`
];

const sorted = organizeFields(fields);
// 返回: [
//   { name: 'id', ... },
//   { name: 'name', ... },
//   { name: 'orders.id', ... },
//   `{ name: 'orders.total', ... }`
// ]
```
