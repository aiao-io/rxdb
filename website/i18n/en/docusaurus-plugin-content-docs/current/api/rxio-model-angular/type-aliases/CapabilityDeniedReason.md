# CapabilityDeniedReason

```ts
type CapabilityDeniedReason = 'read-only-instance' | 'system' | 'grants-unknown' | 'missing-permission';
```

Defined in: [rxio-model/dist/entity-capabilities.d.ts:38](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-capabilities.d.ts#L38)

某个操作在界面上不可用的原因

- `'read-only-instance'`：实例只读
- `'system'`：只许系统写
- `'grants-unknown'`：规则形式而授权快照还没取到
- `'missing-permission'`：规则形式而快照在这一行（实体级：任何一个）作用域上没有所需权限
