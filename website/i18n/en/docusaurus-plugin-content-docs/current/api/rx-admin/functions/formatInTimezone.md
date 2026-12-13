# formatInTimezone()

```ts
function formatInTimezone(date, zone, options?, locale?): string;
```

Defined in: [packages/rx-admin/src/widgets/timezone.ts:122](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/widgets/timezone.ts#L122)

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
