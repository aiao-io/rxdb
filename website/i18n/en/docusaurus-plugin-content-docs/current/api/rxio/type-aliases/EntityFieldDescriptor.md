# EntityFieldDescriptor

```ts
type EntityFieldDescriptor =
  EntityComputedFieldDescriptor | EntityPropertyFieldDescriptor | EntityRelationFieldDescriptor;
```

Defined in: [rxio/src/entity/entity-field.utils.ts:324](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/entity-field.utils.ts#L324)

单个字段的描述。用 `source` 收窄到具体分支（INV-5）。
