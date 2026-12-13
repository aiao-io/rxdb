# describeChunks()

```ts
function describeChunks(manifest): P2PChunkDescriptor[];
```

Defined in: [packages/rx-plugin-p2p/src/chunking.ts:108](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-p2p/src/chunking.ts#L108)

枚举清单中的所有块。

## Parameters

| Parameter  | Type                                                                                                                              |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `manifest` | `Pick`&lt;[`P2PFileManifest`](/api/rx-plugin-p2p/interfaces/P2PFileManifest.md), `"size"` \| `"chunkSize"` \| `"chunkHashes"`&gt; |

## Returns

[`P2PChunkDescriptor`](/api/rx-plugin-p2p/interfaces/P2PChunkDescriptor.md)[]

## Throws

RangeError 清单的块数与文件大小不符
