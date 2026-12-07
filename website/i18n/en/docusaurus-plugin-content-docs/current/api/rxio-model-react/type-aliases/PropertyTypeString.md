# PropertyTypeString

```ts
type PropertyTypeString =
  | 'uuid'
  | 'string'
  | 'enum'
  | 'number'
  | 'integer'
  | 'bigint'
  | 'boolean'
  | 'date'
  | 'binary'
  | 'stringArray'
  | 'numberArray'
  | 'keyValue'
  | 'json'
  | 'oneToOne'
  | 'manyToOne'
  | 'computed';
```

Defined in: [rxio-model/dist/entity-table/columns/column-utils.d.ts:12](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-table/columns/column-utils.d.ts#L12)

实体属性类型字符串字面量
与 `@aiao/rxio` 的 `PropertyType` 枚举值一一对应，另扩展关系类型与计算属性
