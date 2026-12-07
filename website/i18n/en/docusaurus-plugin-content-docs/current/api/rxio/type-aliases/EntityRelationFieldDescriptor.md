# EntityRelationFieldDescriptor

```ts
type EntityRelationFieldDescriptor = EntityToManyRelationFieldDescriptor | EntityToOneRelationFieldDescriptor;
```

Defined in: [rxio/src/entity/entity-field.utils.ts:321](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/entity-field.utils.ts#L321)

关系字段描述。用顶层 `cardinality` 收窄到具体分支。
