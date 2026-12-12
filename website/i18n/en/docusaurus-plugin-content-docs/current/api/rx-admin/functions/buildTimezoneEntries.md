# buildTimezoneEntries()

```ts
function buildTimezoneEntries(now): TimezoneEntry[];
```

Defined in: [rx-admin/src/widgets/timezone.ts:136](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/widgets/timezone.ts#L136)

为每个常用时区计算当前偏移。

## Parameters

| Parameter | Type   | Description |
| --------- | ------ | ----------- |
| `now`     | `Date` | 时刻。      |

## Returns

[`TimezoneEntry`](/api/rx-admin/interfaces/TimezoneEntry.md)[]

时区条目。
