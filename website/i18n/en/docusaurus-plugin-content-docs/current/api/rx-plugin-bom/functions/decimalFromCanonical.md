# decimalFromCanonical()

```ts
function decimalFromCanonical(canonical): Decimal;
```

Defined in: [rx-plugin-bom/src/quantity/decimal.ts:69](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/quantity/decimal.ts#L69)

解析规范十进制串（可选负号、无指数、无前导/尾随零，见 `DECIMAL_CANONICAL_RE`）。

## Parameters

| Parameter   | Type     |
| ----------- | -------- |
| `canonical` | `string` |

## Returns

[`Decimal`](/api/rx-plugin-bom/interfaces/Decimal.md)
