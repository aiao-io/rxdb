# buildTimezoneEntries()

```ts
function buildTimezoneEntries(now): TimezoneEntry[];
```

Defined in: [widgets/timezone.ts:136](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/widgets/timezone.ts#L136)

为每个常用时区计算当前偏移。

## Parameters

| Parameter | Type   | Description |
| --------- | ------ | ----------- |
| `now`     | `Date` | 时刻。      |

## Returns

[`TimezoneEntry`](/api/rxio-admin/interfaces/TimezoneEntry.md)[]

时区条目。
