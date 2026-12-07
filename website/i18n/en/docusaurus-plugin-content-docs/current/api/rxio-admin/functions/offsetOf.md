# offsetOf()

```ts
function offsetOf(zone, date): string;
```

Defined in: [widgets/timezone.ts:93](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/widgets/timezone.ts#L93)

给定时刻、给定时区相对 UTC 的偏移（含夏令时）。

## Parameters

| Parameter | Type     | Description |
| --------- | -------- | ----------- |
| `zone`    | `string` | IANA 名。   |
| `date`    | `Date`   | 时刻。      |

## Returns

`string`

形如 `GMT+8`、`GMT+5:30`、`GMT`；不同 ICU 版本对零偏移的写法不一致（`GMT` / `GMT+0`），统一为 `GMT`。
