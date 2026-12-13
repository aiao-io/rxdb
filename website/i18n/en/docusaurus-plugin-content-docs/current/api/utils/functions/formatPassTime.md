# formatPassTime()

```ts
function formatPassTime(startDate, endDate, config?): string;
```

Defined in: [utils/src/date/formatPassTime.ts:10](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/utils/src/date/formatPassTime.ts#L10)

格式化流逝时间（如"3小时前"）

## Parameters

| Parameter   | Type                                      |
| ----------- | ----------------------------------------- |
| `startDate` | `Date`                                    |
| `endDate`   | `Date`                                    |
| `config?`   | `ParseTimeConfig` \| `FormatPassFunction` |

## Returns

`string`
