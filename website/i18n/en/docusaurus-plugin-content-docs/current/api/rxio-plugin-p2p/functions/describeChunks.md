# describeChunks()

```ts
function describeChunks(manifest): P2PChunkDescriptor[];
```

Defined in: [rxio-plugin-p2p/src/chunking.ts:108](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-p2p/src/chunking.ts#L108)

枚举清单中的所有块。

## Parameters

| Parameter  | Type                                                                                                                                |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `manifest` | `Pick`&lt;[`P2PFileManifest`](/api/rxio-plugin-p2p/interfaces/P2PFileManifest.md), `"size"` \| `"chunkSize"` \| `"chunkHashes"`&gt; |

## Returns

[`P2PChunkDescriptor`](/api/rxio-plugin-p2p/interfaces/P2PChunkDescriptor.md)[]

## Throws

RangeError 清单的块数与文件大小不符
