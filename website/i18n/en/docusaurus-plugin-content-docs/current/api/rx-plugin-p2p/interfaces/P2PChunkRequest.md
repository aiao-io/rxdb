# P2PChunkRequest

Defined in: [packages/rx-plugin-p2p/src/transfer.ts:10](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-p2p/src/transfer.ts#L10)

一次块请求：按请求方清单的字节区间取数，持有方不必与请求方使用同一块大小。

## Extended by

- [`P2PFilesAuthorizeContext`](/api/rx-plugin-p2p/interfaces/P2PFilesAuthorizeContext.md)

## Properties

### contentHash \{#contenthash\}

```ts
readonly contentHash: string;
```

Defined in: [packages/rx-plugin-p2p/src/transfer.ts:12](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-p2p/src/transfer.ts#L12)

请求的内容哈希。

---

### offset \{#offset\}

```ts
readonly offset: number;
```

Defined in: [packages/rx-plugin-p2p/src/transfer.ts:14](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-p2p/src/transfer.ts#L14)

区间在文件内的起始字节。

---

### size \{#size\}

```ts
readonly size: number;
```

Defined in: [packages/rx-plugin-p2p/src/transfer.ts:16](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-p2p/src/transfer.ts#L16)

区间字节数。
