# capabilityWatermarkName()

```ts
function capabilityWatermarkName(claim): string;
```

Defined in: [packages/rx/src/system/capability-watermark.ts:72](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/system/capability-watermark.ts#L72)

把一次能力认领编码成迁移行名

## Parameters

| Parameter | Type                                                                   | Description          |
| --------- | ---------------------------------------------------------------------- | -------------------- |
| `claim`   | [`AiaoRxCapabilityClaim`](/api/rx/interfaces/AiaoRxCapabilityClaim.md) | 能力、版本与包说明符 |

## Returns

`string`

`rxdb_migration."name"` 的行名
