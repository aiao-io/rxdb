# rmbUppercase()

```ts
function rmbUppercase(value): string;
```

Defined in: [utils/src/string/rmb.ts:20](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/utils/src/string/rmb.ts#L20)

转换人民币大写

小数部分按四舍五入精确到厘，满一元进位（`0.9999` → `壹元整`）。

## Parameters

| Parameter | Type     | Description            |
| --------- | -------- | ---------------------- |
| `value`   | `number` | 金额，负数以「欠」开头 |

## Returns

`string`

大写金额

## Throws

value 不是有限数

## Throws

绝对值超过 10^22
