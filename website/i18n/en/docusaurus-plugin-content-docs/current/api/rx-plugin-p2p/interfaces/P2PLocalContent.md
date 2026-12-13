# P2PLocalContent

Defined in: [packages/rx-plugin-p2p/src/files-protocol.ts:17](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-p2p/src/files-protocol.ts#L17)

本端持有的一个文件。

## Properties

### manifest \{#manifest\}

```ts
readonly manifest: P2PFileManifest;
```

Defined in: [packages/rx-plugin-p2p/src/files-protocol.ts:19](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-p2p/src/files-protocol.ts#L19)

本端的清单；块大小可以与请求方不同，取数按请求方的字节区间。

---

### readRange \{#readrange\}

```ts
readonly readRange: (offset, size) => Promise<Uint8Array<ArrayBufferLike>>;
```

Defined in: [packages/rx-plugin-p2p/src/files-protocol.ts:21](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-p2p/src/files-protocol.ts#L21)

读本地文件的字节区间。

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `offset`  | `number` |
| `size`    | `number` |

#### Returns

`Promise`&lt;`Uint8Array`&lt;`ArrayBufferLike`&gt;&gt;
