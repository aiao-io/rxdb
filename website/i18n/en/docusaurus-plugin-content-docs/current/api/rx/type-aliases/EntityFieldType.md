# ~~Type Alias: EntityFieldType~~

```ts
type EntityFieldType = 
  | PropertyType
  | "oneToOne"
  | "manyToOne"
  | "computed";
```

Defined in: [rx/src/entity/entity-field.utils.ts:44](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx/src/entity/entity-field.utils.ts#L44)

## Deprecated

用 [EntityFieldDescriptor](/api/rx/type-aliases/EntityFieldDescriptor.md) 的 `valueType` / `source` 取代。
本别名把计算属性塌缩成 `'computed'`、把关系塌缩成 `'oneToOne'` / `'manyToOne'`，
丢失了真实值类型，也表达不了 `1:m` / `m:n`。
