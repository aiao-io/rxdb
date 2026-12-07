# RXIO_CAPABILITY_WATERMARK_PREFIX

```ts
const RXIO_CAPABILITY_WATERMARK_PREFIX: '__rxdb_capability__:';
```

Defined in: [rxio/src/system/capability-watermark.ts:28](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/system/capability-watermark.ts#L28)

能力认领水位行的名字前缀

## Remarks

与 `RXIO_SYSTEM_SCHEMA_WATERMARK_PREFIX` / `RXIO_CHANGE_CODEC_WATERMARK_PREFIX` 互不重叠，
因此 `readWatermarkVersion()` 读不到这些行、`runMigrations()` 的已执行名字集合也不会与它们撞名。
