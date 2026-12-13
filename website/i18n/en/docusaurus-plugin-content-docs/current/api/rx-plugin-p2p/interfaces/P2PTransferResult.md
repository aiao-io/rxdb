# P2PTransferResult

Defined in: [packages/rx-plugin-p2p/src/transfer.ts:70](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-p2p/src/transfer.ts#L70)

传输完成后的汇总。

## Properties

### bytesTransferred \{#bytestransferred\}

```ts
readonly bytesTransferred: number;
```

Defined in: [packages/rx-plugin-p2p/src/transfer.ts:76](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-p2p/src/transfer.ts#L76)

落盘的字节数（含续传前已完成的部分）。

---

### completedChunks \{#completedchunks\}

```ts
readonly completedChunks: number;
```

Defined in: [packages/rx-plugin-p2p/src/transfer.ts:74](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-p2p/src/transfer.ts#L74)

落盘并通过校验的块数。

---

### contentHash \{#contenthash\}

```ts
readonly contentHash: string;
```

Defined in: [packages/rx-plugin-p2p/src/transfer.ts:72](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-p2p/src/transfer.ts#L72)

已校验的内容哈希。

---

### sourcesUsed \{#sourcesused\}

```ts
readonly sourcesUsed: readonly string[];
```

Defined in: [packages/rx-plugin-p2p/src/transfer.ts:78](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-p2p/src/transfer.ts#L78)

实际送达过有效块的来源，按首次送达排序。
