# describeChunks()

```ts
function describeChunks(manifest): P2PChunkDescriptor[];
```

Defined in: [rx-plugin-p2p/src/chunking.ts:108](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-plugin-p2p/src/chunking.ts#L108)

枚举清单中的所有块。

## Parameters

| Parameter  | Type                                                                                                                              |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `manifest` | `Pick`&lt;[`P2PFileManifest`](/api/rx-plugin-p2p/interfaces/P2PFileManifest.md), `"size"` \| `"chunkSize"` \| `"chunkHashes"`&gt; |

## Returns

[`P2PChunkDescriptor`](/api/rx-plugin-p2p/interfaces/P2PChunkDescriptor.md)[]

## Throws

RangeError 清单的块数与文件大小不符
