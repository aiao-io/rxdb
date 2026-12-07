# verifyChunk()

```ts
function verifyChunk(bytes, descriptor): Promise<boolean>;
```

Defined in: [rxio-plugin-p2p/src/chunking.ts:116](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-p2p/src/chunking.ts#L116)

校验一个块的长度与哈希。

## Parameters

| Parameter    | Type                                                                                                              |
| ------------ | ----------------------------------------------------------------------------------------------------------------- |
| `bytes`      | `Uint8Array`                                                                                                      |
| `descriptor` | `Pick`&lt;[`P2PChunkDescriptor`](/api/rxio-plugin-p2p/interfaces/P2PChunkDescriptor.md), `"size"` \| `"hash"`&gt; |

## Returns

`Promise`&lt;`boolean`&gt;
