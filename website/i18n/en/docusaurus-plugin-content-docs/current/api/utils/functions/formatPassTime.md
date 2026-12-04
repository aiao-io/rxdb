# formatPassTime()

```ts
function formatPassTime(startDate, endDate, config?): string;
```

Defined in: [utils/src/date/formatPassTime.ts:10](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/utils/src/date/formatPassTime.ts#L10)

格式化流逝时间（如"3小时前"）

## Parameters

| Parameter   | Type                                      |
| ----------- | ----------------------------------------- |
| `startDate` | `Date`                                    |
| `endDate`   | `Date`                                    |
| `config?`   | `ParseTimeConfig` \| `FormatPassFunction` |

## Returns

`string`
