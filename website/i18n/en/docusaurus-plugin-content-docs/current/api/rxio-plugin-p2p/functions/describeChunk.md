# describeChunk()

```ts
function describeChunk(manifest, index): P2PChunkDescriptor;
```

Defined in: [rxio-plugin-p2p/src/chunking.ts:86](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-p2p/src/chunking.ts#L86)

根据清单返回一个块的描述。

## Parameters

| Parameter  | Type                                                                                                                                |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `manifest` | `Pick`&lt;[`P2PFileManifest`](/api/rxio-plugin-p2p/interfaces/P2PFileManifest.md), `"size"` \| `"chunkSize"` \| `"chunkHashes"`&gt; |
| `index`    | `number`                                                                                                                            |

## Returns

[`P2PChunkDescriptor`](/api/rxio-plugin-p2p/interfaces/P2PChunkDescriptor.md)

## Throws

RangeError 清单的块数与文件大小不符（与 [describeChunks](/api/rxio-plugin-p2p/functions/describeChunks.md) 同一规则），或块序号越界
