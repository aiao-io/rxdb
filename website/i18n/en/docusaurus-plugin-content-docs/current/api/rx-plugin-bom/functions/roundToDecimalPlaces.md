# roundToDecimalPlaces()

```ts
function roundToDecimalPlaces(decimal, places): Decimal;
```

Defined in: [rx-plugin-bom/src/quantity/decimal.ts:61](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/quantity/decimal.ts#L61)

按指定小数位数做偶数舍入，保留有符号中间量的精确十进制语义。

## Parameters

| Parameter | Type                                                  |
| --------- | ----------------------------------------------------- |
| `decimal` | [`Decimal`](/api/rx-plugin-bom/interfaces/Decimal.md) |
| `places`  | `number`                                              |

## Returns

[`Decimal`](/api/rx-plugin-bom/interfaces/Decimal.md)
