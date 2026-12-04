# canBeDate()

```ts
function canBeDate(value?): boolean;
```

Defined in: [utils/src/date/canBeDate.ts:10](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/utils/src/date/canBeDate.ts#L10)

判断值能否表示有效日期。

## Parameters

| Parameter | Type      | Description              |
| --------- | --------- | ------------------------ |
| `value?`  | `unknown` | Date、时间戳或日期字符串 |

## Returns

`boolean`

是否能转换为有限时间戳；声明域之外的值（bigint、Symbol、普通对象、数组、函数等）一律返回 false，不抛错
