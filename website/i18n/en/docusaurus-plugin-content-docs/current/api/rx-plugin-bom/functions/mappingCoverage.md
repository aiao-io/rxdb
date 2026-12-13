# mappingCoverage()

```ts
function mappingCoverage(adapter, scopeId, context): Promise<MappingCoverageResult>;
```

Defined in: [rx-plugin-bom/src/resolve/bom-map-api.ts:10](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-bom/src/resolve/bom-map-api.ts#L10)

按需计算完整结构的映射覆盖率，保持截断与未裁决的拒绝合同。

## Parameters

| Parameter | Type                                                                      |
| --------- | ------------------------------------------------------------------------- |
| `adapter` | `BomLocalAdapter`                                                         |
| `scopeId` | `string`                                                                  |
| `context` | [`ResolutionContext`](/api/rx-plugin-bom/interfaces/ResolutionContext.md) |

## Returns

`Promise`&lt;[`MappingCoverageResult`](/api/rx-plugin-bom/interfaces/MappingCoverageResult.md)&gt;
