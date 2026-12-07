# EntityWriteBlockedReason

```ts
type EntityWriteBlockedReason = 'read-only-instance' | 'grants-unknown';
```

Defined in: [rxio-model/dist/entity-capabilities.d.ts:63](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-capabilities.d.ts#L63)

整个实体的写入口都关着、要告诉用户为什么时的原因

- `'read-only-instance'`：实例只读
- `'grants-unknown'`：实体有规则形式的操作，而授权快照还没取到
