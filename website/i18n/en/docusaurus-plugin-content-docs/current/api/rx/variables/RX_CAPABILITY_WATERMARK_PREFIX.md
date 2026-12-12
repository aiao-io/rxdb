# RX_CAPABILITY_WATERMARK_PREFIX

```ts
const RX_CAPABILITY_WATERMARK_PREFIX: "__rxdb_capability__:";
```

Defined in: [rx/src/system/capability-watermark.ts:28](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx/src/system/capability-watermark.ts#L28)

能力认领水位行的名字前缀

## Remarks

与 `RX_SYSTEM_SCHEMA_WATERMARK_PREFIX` / `RX_CHANGE_CODEC_WATERMARK_PREFIX` 互不重叠，
因此 `readWatermarkVersion()` 读不到这些行、`runMigrations()` 的已执行名字集合也不会与它们撞名。
