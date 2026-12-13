# decimalFromCanonical()

```ts
function decimalFromCanonical(canonical): Decimal;
```

Defined in: [packages/rx-plugin-bom/src/quantity/decimal.ts:69](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/quantity/decimal.ts#L69)

解析规范十进制串（可选负号、无指数、无前导/尾随零，见 `DECIMAL_CANONICAL_RE`）。

## Parameters

| Parameter   | Type     |
| ----------- | -------- |
| `canonical` | `string` |

## Returns

[`Decimal`](/api/rx-plugin-bom/interfaces/Decimal.md)
