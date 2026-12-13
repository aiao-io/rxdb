# buildTimezoneEntries()

```ts
function buildTimezoneEntries(now): TimezoneEntry[];
```

Defined in: [rx-admin/src/widgets/timezone.ts:136](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-admin/src/widgets/timezone.ts#L136)

为每个常用时区计算当前偏移。

## Parameters

| Parameter | Type   | Description |
| --------- | ------ | ----------- |
| `now`     | `Date` | 时刻。      |

## Returns

[`TimezoneEntry`](/api/rx-admin/interfaces/TimezoneEntry.md)[]

时区条目。
