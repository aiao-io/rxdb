# isFloat()

```ts
function isFloat(value): value is number;
```

Defined in: [utils/src/types/isFloat.ts:10](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/utils/src/types/isFloat.ts#L10)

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
