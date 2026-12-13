# timeInZone()

```ts
function timeInZone(zone, date): string;
```

Defined in: [packages/rx-admin/src/widgets/timezone.ts:105](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/widgets/timezone.ts#L105)

给定时区下该时刻的本地时间。

## Parameters

| Parameter | Type     | Description |
| --------- | -------- | ----------- |
| `zone`    | `string` | IANA 名。   |
| `date`    | `Date`   | 时刻。      |

## Returns

`string`

24 小时制 `HH:mm`。
