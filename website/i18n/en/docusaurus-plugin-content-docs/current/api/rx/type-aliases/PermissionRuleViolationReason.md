# PermissionRuleViolationReason

```ts
type PermissionRuleViolationReason = 'missing-permission' | 'grants-unknown';
```

Defined in: [packages/rx/src/entity/entity-permissions.ts:188](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/entity/entity-permissions.ts#L188)

规则形式违规的原因

- `'missing-permission'`：快照在这一行的作用域上没有所需权限（作用域属性没有值时同样算）
- `'grants-unknown'`：授权快照还没取到，声明了规则的写一律拒绝
