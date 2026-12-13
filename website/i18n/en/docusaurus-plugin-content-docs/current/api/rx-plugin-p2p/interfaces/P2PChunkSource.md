# P2PChunkSource

Defined in: [packages/rx-plugin-p2p/src/transfer.ts:20](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-p2p/src/transfer.ts#L20)

能从一个已认证 peer 请求文件块的最小通道。

## Properties

### id \{#id\}

```ts
readonly id: string;
```

Defined in: [packages/rx-plugin-p2p/src/transfer.ts:22](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-p2p/src/transfer.ts#L22)

peer 标识，用于隔离坏 peer 与汇报 `sourcesUsed`。

---

### requestChunk \{#requestchunk\}

```ts
readonly requestChunk: (request, signal) => Promise<Uint8Array<ArrayBufferLike>>;
```

Defined in: [packages/rx-plugin-p2p/src/transfer.ts:24](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-p2p/src/transfer.ts#L24)

请求一个字节区间；`signal` 在超时、取消或传输失败时中止。

#### Parameters

| Parameter | Type                                                                  |
| --------- | --------------------------------------------------------------------- |
| `request` | [`P2PChunkRequest`](/api/rx-plugin-p2p/interfaces/P2PChunkRequest.md) |
| `signal`  | `AbortSignal`                                                         |

#### Returns

`Promise`&lt;`Uint8Array`&lt;`ArrayBufferLike`&gt;&gt;
