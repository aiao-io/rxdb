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

Defined in: [packages/rx-model/src/entity-field.utils.ts:22](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/entity-field.utils.ts#L22)

实体字段类型

## Remarks

兼容 PropertyType 枚举值及其字符串字面量形式，并包含关系字段（oneToOne / manyToOne）与计算字段（computed）的标识
