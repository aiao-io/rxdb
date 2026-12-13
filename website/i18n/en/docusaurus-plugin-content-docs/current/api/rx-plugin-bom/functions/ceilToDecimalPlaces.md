# ceilToDecimalPlaces()

```ts
function ceilToDecimalPlaces(decimal, places): Decimal;
```

Defined in: [packages/rx-plugin-bom/src/quantity/decimal.ts:192](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/quantity/decimal.ts#L192)

向上取整到指定小数位（需求行舍入；零值不动）。

## Parameters

| Parameter | Type                                                  | Description                                    |
| --------- | ----------------------------------------------------- | ---------------------------------------------- |
| `decimal` | [`Decimal`](/api/rx-plugin-bom/interfaces/Decimal.md) | 待舍入值（负值向零方向取整，即数学 ceil 语义） |
| `places`  | `number`                                              | 保留小数位（非负）                             |

## Returns

[`Decimal`](/api/rx-plugin-bom/interfaces/Decimal.md)
