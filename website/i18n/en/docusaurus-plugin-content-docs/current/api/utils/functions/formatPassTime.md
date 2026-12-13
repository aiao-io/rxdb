# formatPassTime()

```ts
function formatPassTime(startDate, endDate, config?): string;
```

Defined in: [packages/utils/src/date/formatPassTime.ts:10](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/utils/src/date/formatPassTime.ts#L10)

格式化流逝时间（如"3小时前"）

## Parameters

| Parameter   | Type                                      |
| ----------- | ----------------------------------------- |
| `startDate` | `Date`                                    |
| `endDate`   | `Date`                                    |
| `config?`   | `ParseTimeConfig` \| `FormatPassFunction` |

## Returns

`string`
