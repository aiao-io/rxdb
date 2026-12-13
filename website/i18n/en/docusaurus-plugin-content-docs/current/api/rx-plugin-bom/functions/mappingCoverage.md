# mappingCoverage()

```ts
function mappingCoverage(adapter, scopeId, context): Promise<MappingCoverageResult>;
```

Defined in: [packages/rx-plugin-bom/src/resolve/bom-map-api.ts:10](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/bom-map-api.ts#L10)

按需计算完整结构的映射覆盖率，保持截断与未裁决的拒绝合同。

## Parameters

| Parameter | Type                                                                      |
| --------- | ------------------------------------------------------------------------- |
| `adapter` | `BomLocalAdapter`                                                         |
| `scopeId` | `string`                                                                  |
| `context` | [`ResolutionContext`](/api/rx-plugin-bom/interfaces/ResolutionContext.md) |

## Returns

`Promise`&lt;[`MappingCoverageResult`](/api/rx-plugin-bom/interfaces/MappingCoverageResult.md)&gt;
