# EntityFieldDescriptor

```ts
type EntityFieldDescriptor = 
  | EntityComputedFieldDescriptor
  | EntityPropertyFieldDescriptor
  | EntityRelationFieldDescriptor;
```

Defined in: [rx/src/entity/entity-field.utils.ts:324](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx/src/entity/entity-field.utils.ts#L324)

单个字段的描述。用 `source` 收窄到具体分支（INV-5）。
