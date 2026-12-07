# isValidDueDate()

```ts
function isValidDueDate(value): boolean;
```

Defined in: [rxio-plugin-board/src/title.ts:23](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-board/src/title.ts#L23)

`YYYY-MM-DD` 且为合法公历日期（2024-02-29 合法，2026-02-29 / 2026-13-01 非法）。
纯算术实现：不把日期解析成 UTC 时刻，跨时区不漂移（US-536 AC#13）。

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `value`   | `string` |

## Returns

`boolean`
