# mappingGaps()

```ts
function mappingGaps(adapter, scopeId, context): Promise<MappingGapsResult>;
```

Defined in: [rx-plugin-bom/src/resolve/bom-map-api.ts:17](https://github.com/aiao-io/rx/blob/da799daec8cebad164b93593b42ca9bf3e33f362/packages/rx-plugin-bom/src/resolve/bom-map-api.ts#L17)

按需读取映射跟进缺口，保持逐映射隔离的判定合同。

## Parameters

| Parameter | Type                                                                      |
| --------- | ------------------------------------------------------------------------- |
| `adapter` | `BomLocalAdapter`                                                         |
| `scopeId` | `string`                                                                  |
| `context` | [`ResolutionContext`](/api/rx-plugin-bom/interfaces/ResolutionContext.md) |

## Returns

`Promise`&lt;[`MappingGapsResult`](/api/rx-plugin-bom/interfaces/MappingGapsResult.md)&gt;
