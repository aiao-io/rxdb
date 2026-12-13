# RX_CAPABILITY_WATERMARK_PREFIX

```ts
const RX_CAPABILITY_WATERMARK_PREFIX: '__rxdb_capability__:';
```

Defined in: [packages/rx/src/system/capability-watermark.ts:28](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/system/capability-watermark.ts#L28)

能力认领水位行的名字前缀

## Remarks

与 `RX_SYSTEM_SCHEMA_WATERMARK_PREFIX` / `RX_CHANGE_CODEC_WATERMARK_PREFIX` 互不重叠，
因此 `readWatermarkVersion()` 读不到这些行、`runMigrations()` 的已执行名字集合也不会与它们撞名。
