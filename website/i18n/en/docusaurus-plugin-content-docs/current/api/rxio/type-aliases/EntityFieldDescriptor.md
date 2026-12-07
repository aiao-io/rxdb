# EntityFieldDescriptor

```ts
type EntityFieldDescriptor =
  EntityComputedFieldDescriptor | EntityPropertyFieldDescriptor | EntityRelationFieldDescriptor;
```

Defined in: [rxio/src/entity/entity-field.utils.ts:324](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/entity-field.utils.ts#L324)

单个字段的描述。用 `source` 收窄到具体分支（INV-5）。
