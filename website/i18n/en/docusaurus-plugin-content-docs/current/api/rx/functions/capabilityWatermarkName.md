# capabilityWatermarkName()

```ts
function capabilityWatermarkName(claim): string;
```

Defined in: [rx/src/system/capability-watermark.ts:72](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx/src/system/capability-watermark.ts#L72)

把一次能力认领编码成迁移行名

## Parameters

| Parameter | Type                                                               | Description          |
| --------- | ------------------------------------------------------------------ | -------------------- |
| `claim`   | [`RxDBCapabilityClaim`](/api/rx/interfaces/RxDBCapabilityClaim.md) | 能力、版本与包说明符 |

## Returns

`string`

`rxdb_migration."name"` 的行名
