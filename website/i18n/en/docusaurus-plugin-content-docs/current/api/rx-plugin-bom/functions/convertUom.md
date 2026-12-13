# convertUom()

```ts
function convertUom(value, from, to, rates?): string;
```

Defined in: [packages/rx-plugin-bom/src/quantity/uom.ts:114](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/quantity/uom.ts#L114)

把规范十进制串从 `from` 单位换算到 `to` 单位。

## Parameters

| Parameter | Type                                                                        | Description                                                                               |
| --------- | --------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `value`   | `string`                                                                    | 规范十进制串                                                                              |
| `from`    | `string`                                                                    | 源单位                                                                                    |
| `to`      | `string`                                                                    | 目标单位                                                                                  |
| `rates?`  | [`UomConversionRates`](/api/rx-plugin-bom/interfaces/UomConversionRates.md) | 跨量纲的显式换算率（行级覆盖物料级）；direction 为 reverse 时反向使用原声明，相乘而非相除 |

## Returns

`string`

换算后的规范十进制串（34 位有效数字、half-even）

## Throws

[BomQuantityError](/api/rx-plugin-bom/classes/BomQuantityError.md) 跨量纲且两级都没声明换算率
