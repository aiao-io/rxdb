# decimalDiv()

```ts
function decimalDiv(a, b): Decimal;
```

Defined in: [packages/rx-plugin-bom/src/quantity/decimal.ts:145](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/quantity/decimal.ts#L145)

除法（34 位有效数字 half-even；除数为零抛错）。

## Parameters

| Parameter | Type                                                  |
| --------- | ----------------------------------------------------- |
| `a`       | [`Decimal`](/api/rx-plugin-bom/interfaces/Decimal.md) |
| `b`       | [`Decimal`](/api/rx-plugin-bom/interfaces/Decimal.md) |

## Returns

[`Decimal`](/api/rx-plugin-bom/interfaces/Decimal.md)

## Remarks

在绝对值上放大被除数到商至少 34 位有效数字，整除后连同余数只舍入一次，最后再补符号——
中间不产生浮点，舍入方向与符号象限无关。
