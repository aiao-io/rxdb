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

Defined in: [packages/rx-model/src/entity-table/columns/column-utils.ts:31](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/entity-table/columns/column-utils.ts#L31)

实体属性类型字符串字面量
与 `@aiao/rx` 的 `PropertyType` 枚举值一一对应，另扩展关系类型与计算属性
