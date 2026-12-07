# timeInZone()

```ts
function timeInZone(zone, date): string;
```

Defined in: [widgets/timezone.ts:105](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/widgets/timezone.ts#L105)

给定时区下该时刻的本地时间。

## Parameters

| Parameter | Type     | Description |
| --------- | -------- | ----------- |
| `zone`    | `string` | IANA 名。   |
| `date`    | `Date`   | 时刻。      |

## Returns

`string`

24 小时制 `HH:mm`。
