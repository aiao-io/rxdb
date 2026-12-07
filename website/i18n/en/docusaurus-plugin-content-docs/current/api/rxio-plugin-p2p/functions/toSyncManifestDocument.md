# toSyncManifestDocument()

```ts
function toSyncManifestDocument(record): Record<string, unknown>;
```

Defined in: [rxio-plugin-p2p/src/discovery.ts:75](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-p2p/src/discovery.ts#L75)

把持有声明转成同步文档，明确声明它走同步而不是本地 storage。

## Parameters

| Parameter | Type                                                                        |
| --------- | --------------------------------------------------------------------------- |
| `record`  | [`P2PManifestRecord`](/api/rxio-plugin-p2p/interfaces/P2PManifestRecord.md) |

## Returns

`Record`&lt;`string`, `unknown`&gt;
