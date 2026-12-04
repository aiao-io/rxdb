# EntityFieldDescriptor

```ts
type EntityFieldDescriptor =
  EntityComputedFieldDescriptor | EntityPropertyFieldDescriptor | EntityRelationFieldDescriptor;
```

Defined in: [rx/src/entity/entity-field.utils.ts:324](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/src/entity/entity-field.utils.ts#L324)

单个字段的描述。用 `source` 收窄到具体分支（INV-5）。
