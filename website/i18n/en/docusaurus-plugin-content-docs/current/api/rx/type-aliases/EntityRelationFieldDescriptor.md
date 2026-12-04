# EntityRelationFieldDescriptor

```ts
type EntityRelationFieldDescriptor = EntityToManyRelationFieldDescriptor | EntityToOneRelationFieldDescriptor;
```

Defined in: [rx/src/entity/entity-field.utils.ts:321](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/src/entity/entity-field.utils.ts#L321)

关系字段描述。用顶层 `cardinality` 收窄到具体分支。
