# DevToolsEntityFieldType

```ts
type DevToolsEntityFieldType = 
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

Defined in: [rx-devtools/src/types.ts:238](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-devtools/src/types.ts#L238)

模型字段类型；只允许表格展示所需的稳定字符串。
