# EntityAccessScope

```ts
type EntityAccessScope = EntityPropertyAccessScope | EntityDatabaseAccessScope;
```

Defined in: [packages/rx/src/entity/entity-permissions.ts:89](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/entity/entity-permissions.ts#L89)

读出来的作用域声明：按 `kind` 区分按属性（`prefix` 已补齐）与库级两种
