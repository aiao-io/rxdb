# timeInZone()

```ts
function timeInZone(zone, date): string;
```

Defined in: [widgets/timezone.ts:105](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/widgets/timezone.ts#L105)

给定时区下该时刻的本地时间。

## Parameters

| Parameter | Type     | Description |
| --------- | -------- | ----------- |
| `zone`    | `string` | IANA 名。   |
| `date`    | `Date`   | 时刻。      |

## Returns

`string`

24 小时制 `HH:mm`。
