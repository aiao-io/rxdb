# rollupCost()

```ts
function rollupCost(adapter, context, target, batchQty?, options?): Promise<CostRollupResult>;
```

Defined in: [packages/rx-plugin-bom/src/quantity/cost-api.ts:6](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/quantity/cost-api.ts#L6)

按需加载成本引擎，保持原单快照卷算、缺失与错误合同。

## Parameters

| Parameter        | Type                                                                      |
| ---------------- | ------------------------------------------------------------------------- |
| `adapter`        | `BomLocalAdapter`                                                         |
| `context`        | [`CostRollupContext`](/api/rx-plugin-bom/interfaces/CostRollupContext.md) |
| `target`         | [`ResolveTarget`](/api/rx-plugin-bom/interfaces/ResolveTarget.md)         |
| `batchQty?`      | \{ `uom`: `string`; `value`: `string`; \}                                 |
| `batchQty.uom`   | `string`                                                                  |
| `batchQty.value` | `string`                                                                  |
| `options?`       | [`CostRollupOptions`](/api/rx-plugin-bom/interfaces/CostRollupOptions.md) |

## Returns

`Promise`&lt;[`CostRollupResult`](/api/rx-plugin-bom/interfaces/CostRollupResult.md)&gt;
