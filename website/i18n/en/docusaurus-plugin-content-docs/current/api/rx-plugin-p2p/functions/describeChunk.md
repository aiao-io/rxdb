# describeChunk()

```ts
function describeChunk(manifest, index): P2PChunkDescriptor;
```

Defined in: [packages/rx-plugin-p2p/src/chunking.ts:86](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-p2p/src/chunking.ts#L86)

根据清单返回一个块的描述。

## Parameters

| Parameter  | Type                                                                                                                              |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `manifest` | `Pick`&lt;[`P2PFileManifest`](/api/rx-plugin-p2p/interfaces/P2PFileManifest.md), `"size"` \| `"chunkSize"` \| `"chunkHashes"`&gt; |
| `index`    | `number`                                                                                                                          |

## Returns

[`P2PChunkDescriptor`](/api/rx-plugin-p2p/interfaces/P2PChunkDescriptor.md)

## Throws

RangeError 清单的块数与文件大小不符（与 [describeChunks](/api/rx-plugin-p2p/functions/describeChunks.md) 同一规则），或块序号越界
