# PermissionRuleViolationReason

```ts
type PermissionRuleViolationReason = 'missing-permission' | 'grants-unknown';
```

Defined in: [rx/src/entity/entity-permissions.ts:139](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx/src/entity/entity-permissions.ts#L139)

规则形式违规的原因

- `'missing-permission'`：快照在这一行的作用域上没有所需权限（作用域属性没有值时同样算）
- `'grants-unknown'`：授权快照还没取到，声明了规则的写一律拒绝
