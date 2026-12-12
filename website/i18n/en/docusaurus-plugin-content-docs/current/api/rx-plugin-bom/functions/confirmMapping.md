# confirmMapping()

```ts
function confirmMapping(adapter, mappingId, targetOccurrenceId, context): Promise<void>;
```

Defined in: [rx-plugin-bom/src/resolve/bom-map-api.ts:24](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/resolve/bom-map-api.ts#L24)

按需确认映射，解析、校验与基线推进仍共用原有事务。

## Parameters

| Parameter            | Type                                                                      |
| -------------------- | ------------------------------------------------------------------------- |
| `adapter`            | `BomLocalAdapter`                                                         |
| `mappingId`          | `string`                                                                  |
| `targetOccurrenceId` | `string` \| `null`                                                        |
| `context`            | [`ResolutionContext`](/api/rx-plugin-bom/interfaces/ResolutionContext.md) |

## Returns

`Promise`&lt;`void`&gt;
