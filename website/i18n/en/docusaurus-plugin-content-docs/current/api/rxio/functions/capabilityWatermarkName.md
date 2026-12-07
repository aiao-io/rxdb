# capabilityWatermarkName()

```ts
function capabilityWatermarkName(claim): string;
```

Defined in: [rxio/src/system/capability-watermark.ts:72](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/system/capability-watermark.ts#L72)

把一次能力认领编码成迁移行名

## Parameters

| Parameter | Type                                                                 | Description          |
| --------- | -------------------------------------------------------------------- | -------------------- |
| `claim`   | [`RxDBCapabilityClaim`](/api/rxio/interfaces/RxDBCapabilityClaim.md) | 能力、版本与包说明符 |

## Returns

`string`

`rxdb_migration."name"` 的行名
