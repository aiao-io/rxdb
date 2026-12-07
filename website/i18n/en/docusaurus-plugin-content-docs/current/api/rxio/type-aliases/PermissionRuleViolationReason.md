# PermissionRuleViolationReason

```ts
type PermissionRuleViolationReason = 'missing-permission' | 'grants-unknown';
```

Defined in: [rxio/src/entity/entity-permissions.ts:139](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/entity-permissions.ts#L139)

规则形式违规的原因

- `'missing-permission'`：快照在这一行的作用域上没有所需权限（作用域属性没有值时同样算）
- `'grants-unknown'`：授权快照还没取到，声明了规则的写一律拒绝
