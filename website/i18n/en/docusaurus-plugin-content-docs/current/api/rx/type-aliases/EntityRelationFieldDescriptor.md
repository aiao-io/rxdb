# EntityRelationFieldDescriptor

```ts
type EntityRelationFieldDescriptor = 
  | EntityToManyRelationFieldDescriptor
  | EntityToOneRelationFieldDescriptor;
```

Defined in: [rx/src/entity/entity-field.utils.ts:321](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx/src/entity/entity-field.utils.ts#L321)

关系字段描述。用顶层 `cardinality` 收窄到具体分支。
