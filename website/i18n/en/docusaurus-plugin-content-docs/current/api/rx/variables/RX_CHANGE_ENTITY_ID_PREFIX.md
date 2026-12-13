# RX_CHANGE_ENTITY_ID_PREFIX

```ts
const RX_CHANGE_ENTITY_ID_PREFIX: '__rxdb_change_id__:';
```

Defined in: [packages/rx/src/system/change-codec.ts:36](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/system/change-codec.ts#L36)

编码后 entityId 的固定前缀，便于反序列化时判断"是不是已被编码"。
