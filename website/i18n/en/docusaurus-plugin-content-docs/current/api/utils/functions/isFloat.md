# isFloat()

```ts
function isFloat(value): value is number;
```

Defined in: [utils/src/types/isFloat.ts:10](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/utils/src/types/isFloat.ts#L10)

判断是否为浮点数（有限且带小数部分）。

## Parameters

| Parameter | Type      |
| --------- | --------- |
| `value`   | `unknown` |

## Returns

`value is number`

## Remarks

必须带 `Number.isFinite`：`Infinity % 1` 求值为 `NaN`，`NaN !== 0` 为真，
于是 `±Infinity` 会被判成浮点数（UTL-029）。
