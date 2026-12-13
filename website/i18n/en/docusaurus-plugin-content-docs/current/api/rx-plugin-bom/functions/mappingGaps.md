# mappingGaps()

```ts
function mappingGaps(adapter, scopeId, context): Promise<MappingGapsResult>;
```

Defined in: [packages/rx-plugin-bom/src/resolve/bom-map-api.ts:17](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/bom-map-api.ts#L17)

按需读取映射跟进缺口，保持逐映射隔离的判定合同。

## Parameters

| Parameter | Type                                                                      |
| --------- | ------------------------------------------------------------------------- |
| `adapter` | `BomLocalAdapter`                                                         |
| `scopeId` | `string`                                                                  |
| `context` | [`ResolutionContext`](/api/rx-plugin-bom/interfaces/ResolutionContext.md) |

## Returns

`Promise`&lt;[`MappingGapsResult`](/api/rx-plugin-bom/interfaces/MappingGapsResult.md)&gt;
