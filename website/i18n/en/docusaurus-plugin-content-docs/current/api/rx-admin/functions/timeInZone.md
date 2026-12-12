# timeInZone()

```ts
function timeInZone(zone, date): string;
```

Defined in: [rx-admin/src/widgets/timezone.ts:105](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/widgets/timezone.ts#L105)

给定时区下该时刻的本地时间。

## Parameters

| Parameter | Type     | Description |
| --------- | -------- | ----------- |
| `zone`    | `string` | IANA 名。   |
| `date`    | `Date`   | 时刻。      |

## Returns

`string`

24 小时制 `HH:mm`。
