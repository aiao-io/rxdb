# EntityFieldDescriptor

```ts
type EntityFieldDescriptor =
  EntityComputedFieldDescriptor | EntityPropertyFieldDescriptor | EntityRelationFieldDescriptor;
```

Defined in: [packages/rx/src/entity/entity-field.utils.ts:324](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/entity/entity-field.utils.ts#L324)

单个字段的描述。用 `source` 收窄到具体分支（INV-5）。
