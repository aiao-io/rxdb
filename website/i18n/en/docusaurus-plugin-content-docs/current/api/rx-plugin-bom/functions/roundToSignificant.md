# roundToSignificant()

```ts
function roundToSignificant(decimal, digits?): Decimal;
```

Defined in: [rx-plugin-bom/src/quantity/decimal.ts:42](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-bom/src/quantity/decimal.ts#L42)

收敛到 `digits` 位有效数字（half-even）。

## Parameters

| Parameter | Type                                                  | Default value                       | Description             |
| --------- | ----------------------------------------------------- | ----------------------------------- | ----------------------- |
| `decimal` | [`Decimal`](/api/rx-plugin-bom/interfaces/Decimal.md) | `undefined`                         | 待收敛值（可为负）      |
| `digits?` | `number`                                              | `DECIMAL_KERNEL_SIGNIFICANT_DIGITS` | 有效数字位数（默认 34） |

## Returns

[`Decimal`](/api/rx-plugin-bom/interfaces/Decimal.md)
