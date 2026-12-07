# formatInTimezone()

```ts
function formatInTimezone(date, zone, options?, locale?): string;
```

Defined in: [widgets/timezone.ts:122](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/widgets/timezone.ts#L122)

按时区格式化日期。

## Parameters

| Parameter  | Type                    | Description                  |
| ---------- | ----------------------- | ---------------------------- |
| `date`     | `Date`                  | 时刻。                       |
| `zone`     | `string`                | IANA 名。                    |
| `options?` | `DateTimeFormatOptions` | `Intl.DateTimeFormat` 选项。 |
| `locale?`  | `string`                | 语言，缺省使用浏览器语言。   |

## Returns

`string`

格式化文本。
