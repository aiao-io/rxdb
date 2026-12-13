# roundToDecimalPlaces()

```ts
function roundToDecimalPlaces(decimal, places): Decimal;
```

Defined in: [packages/rx-plugin-bom/src/quantity/decimal.ts:61](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/quantity/decimal.ts#L61)

按指定小数位数做偶数舍入，保留有符号中间量的精确十进制语义。

## Parameters

| Parameter | Type                                                  |
| --------- | ----------------------------------------------------- |
| `decimal` | [`Decimal`](/api/rx-plugin-bom/interfaces/Decimal.md) |
| `places`  | `number`                                              |

## Returns

[`Decimal`](/api/rx-plugin-bom/interfaces/Decimal.md)
