# formatPassTime()

```ts
function formatPassTime(startDate, endDate, config?): string;
```

Defined in: [utils/src/date/formatPassTime.ts:10](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/utils/src/date/formatPassTime.ts#L10)

格式化流逝时间（如"3小时前"）

## Parameters

| Parameter   | Type                                      |
| ----------- | ----------------------------------------- |
| `startDate` | `Date`                                    |
| `endDate`   | `Date`                                    |
| `config?`   | `ParseTimeConfig` \| `FormatPassFunction` |

## Returns

`string`
