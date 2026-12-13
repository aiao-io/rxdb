# verifyChunk()

```ts
function verifyChunk(bytes, descriptor): Promise<boolean>;
```

Defined in: [packages/rx-plugin-p2p/src/chunking.ts:116](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-p2p/src/chunking.ts#L116)

校验一个块的长度与哈希。

## Parameters

| Parameter    | Type                                                                                                            |
| ------------ | --------------------------------------------------------------------------------------------------------------- |
| `bytes`      | `Uint8Array`                                                                                                    |
| `descriptor` | `Pick`&lt;[`P2PChunkDescriptor`](/api/rx-plugin-p2p/interfaces/P2PChunkDescriptor.md), `"size"` \| `"hash"`&gt; |

## Returns

`Promise`&lt;`boolean`&gt;
