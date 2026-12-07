# RXIO_CHANGE_ENTITY_ID_PREFIX

```ts
const RXIO_CHANGE_ENTITY_ID_PREFIX: '__rxdb_change_id__:';
```

Defined in: [rxio/src/system/change-codec.ts:36](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/change-codec.ts#L36)

编码后 entityId 的固定前缀，便于反序列化时判断"是不是已被编码"。
