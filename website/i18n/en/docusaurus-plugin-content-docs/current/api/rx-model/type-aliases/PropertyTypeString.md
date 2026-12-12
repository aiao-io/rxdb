# PropertyTypeString

```ts
type PropertyTypeString = 
  | "uuid"
  | "string"
  | "enum"
  | "number"
  | "integer"
  | "bigint"
  | "boolean"
  | "date"
  | "binary"
  | "stringArray"
  | "numberArray"
  | "keyValue"
  | "json"
  | "oneToOne"
  | "manyToOne"
  | "computed";
```

Defined in: [rx-model/src/entity-table/columns/column-utils.ts:28](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-model/src/entity-table/columns/column-utils.ts#L28)

实体属性类型字符串字面量
与 `@aiao/rx` 的 `PropertyType` 枚举值一一对应，另扩展关系类型与计算属性
