# dateStringWithTimezone()

```ts
function dateStringWithTimezone(date, time, offset): string;
```

Defined in: [utils/src/date/dateStringWithTimezone.ts:26](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/utils/src/date/dateStringWithTimezone.ts#L26)

UTC 时间转换

## Parameters

| Parameter | Type     | Description                                                               |
| --------- | -------- | ------------------------------------------------------------------------- |
| `date`    | `string` | 2018-12-04                                                                |
| `time`    | `string` | 19:09:10                                                                  |
| `offset`  | `number` | 本地时间 减去 格林威治标准时间 (GMT) 的分钟量 与 getTimezoneOffset 相反数 |

## Returns

`string`

## Example

```ts
dateStringWithTimezone('2018-12-04', '19:09:10', 480) => '2018-12-04T19:09:10+08:00'
```
