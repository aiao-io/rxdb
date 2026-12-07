# PermissionRuleViolationReason

```ts
type PermissionRuleViolationReason = 'missing-permission' | 'grants-unknown';
```

Defined in: [rxio/src/entity/entity-permissions.ts:139](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/entity-permissions.ts#L139)

规则形式违规的原因

- `'missing-permission'`：快照在这一行的作用域上没有所需权限（作用域属性没有值时同样算）
- `'grants-unknown'`：授权快照还没取到，声明了规则的写一律拒绝
