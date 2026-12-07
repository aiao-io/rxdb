# formatDateToYmd()

```ts
function formatDateToYmd(date): string;
```

Defined in: [rxio-model/dist/query-builder/utils/date.d.ts:7](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/query-builder/utils/date.d.ts#L7)

将日期格式化为 YYYY-MM-DD 字符串。

## Parameters

| Parameter | Type                                        | Description                                     |
| --------- | ------------------------------------------- | ----------------------------------------------- |
| `date`    | `string` \| `Date` \| `null` \| `undefined` | 要格式化的日期（Date 对象或可解析的日期字符串） |

## Returns

`string`

YYYY-MM-DD 格式的日期字符串；输入为空值或无法解析时返回空字符串
