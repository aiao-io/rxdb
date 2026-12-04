# DevToolsEntityFieldType

```ts
type DevToolsEntityFieldType =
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

Defined in: [types.ts:238](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/types.ts#L238)

模型字段类型；只允许表格展示所需的稳定字符串。
