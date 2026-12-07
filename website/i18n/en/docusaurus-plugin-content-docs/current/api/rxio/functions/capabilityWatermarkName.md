# capabilityWatermarkName()

```ts
function capabilityWatermarkName(claim): string;
```

Defined in: [rxio/src/system/capability-watermark.ts:72](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/capability-watermark.ts#L72)

把一次能力认领编码成迁移行名

## Parameters

| Parameter | Type                                                                 | Description          |
| --------- | -------------------------------------------------------------------- | -------------------- |
| `claim`   | [`RxDBCapabilityClaim`](/api/rxio/interfaces/RxDBCapabilityClaim.md) | 能力、版本与包说明符 |

## Returns

`string`

`rxdb_migration."name"` 的行名
