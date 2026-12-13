# P2PTransferProgress

Defined in: [packages/rx-plugin-p2p/src/transfer.ts:58](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-p2p/src/transfer.ts#L58)

本地进度事件；不写入同步实体。

## Properties

### bytesTransferred \{#bytestransferred\}

```ts
readonly bytesTransferred: number;
```

Defined in: [packages/rx-plugin-p2p/src/transfer.ts:64](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-p2p/src/transfer.ts#L64)

已落盘的字节数。

---

### completedChunks \{#completedchunks\}

```ts
readonly completedChunks: number;
```

Defined in: [packages/rx-plugin-p2p/src/transfer.ts:60](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-p2p/src/transfer.ts#L60)

已落盘的块数。

---

### totalBytes \{#totalbytes\}

```ts
readonly totalBytes: number;
```

Defined in: [packages/rx-plugin-p2p/src/transfer.ts:66](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-p2p/src/transfer.ts#L66)

文件总字节数。

---

### totalChunks \{#totalchunks\}

```ts
readonly totalChunks: number;
```

Defined in: [packages/rx-plugin-p2p/src/transfer.ts:62](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-p2p/src/transfer.ts#L62)

文件总块数。
