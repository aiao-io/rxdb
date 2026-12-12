# CapabilityDeniedReason

```ts
type CapabilityDeniedReason = 
  | "read-only-instance"
  | "system"
  | "grants-unknown"
  | "missing-permission";
```

Defined in: [rx-model/src/entity-capabilities.ts:61](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-model/src/entity-capabilities.ts#L61)

某个操作在界面上不可用的原因

- `'read-only-instance'`：实例只读
- `'system'`：只许系统写
- `'grants-unknown'`：规则形式而授权快照还没取到
- `'missing-permission'`：规则形式而快照在这一行（实体级：任何一个）作用域上没有所需权限
