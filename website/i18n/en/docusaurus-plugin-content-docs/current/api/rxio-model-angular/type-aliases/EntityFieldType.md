# EntityFieldType

```ts
type EntityFieldType =
  | PropertyType
  | `${bigint}`
  | `${binary}`
  | `${boolean}`
  | `${date}`
  | `${enum}`
  | `${integer}`
  | `${number}`
  | `${string}`
  | `${uuid}`
  | `${numberArray}`
  | `${stringArray}`
  | `${keyValue}`
  | `${json}`
  | 'oneToOne'
  | 'manyToOne'
  | 'computed';
```

Defined in: [rxio-model/dist/entity-field.utils.d.ts:7](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-field.utils.d.ts#L7)

实体字段类型

## Remarks

兼容 PropertyType 枚举值及其字符串字面量形式，并包含关系字段（oneToOne / manyToOne）与计算字段（computed）的标识
