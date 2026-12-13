# timeInZone()

```ts
function timeInZone(zone, date): string;
```

Defined in: [rx-admin/src/widgets/timezone.ts:105](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-admin/src/widgets/timezone.ts#L105)

给定时区下该时刻的本地时间。

## Parameters

| Parameter | Type     | Description |
| --------- | -------- | ----------- |
| `zone`    | `string` | IANA 名。   |
| `date`    | `Date`   | 时刻。      |

## Returns

`string`

24 小时制 `HH:mm`。
