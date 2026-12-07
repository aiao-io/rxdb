# buildTimezoneEntries()

```ts
function buildTimezoneEntries(now): TimezoneEntry[];
```

Defined in: [widgets/timezone.ts:136](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/widgets/timezone.ts#L136)

为每个常用时区计算当前偏移。

## Parameters

| Parameter | Type   | Description |
| --------- | ------ | ----------- |
| `now`     | `Date` | 时刻。      |

## Returns

[`TimezoneEntry`](/api/rxio-admin/interfaces/TimezoneEntry.md)[]

时区条目。
