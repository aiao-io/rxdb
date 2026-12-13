# DEFAULT_P2P_CHUNK_SIZE

```ts
const DEFAULT_P2P_CHUNK_SIZE: number;
```

Defined in: [packages/rx-plugin-p2p/src/chunking.ts:39](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-p2p/src/chunking.ts#L39)

默认 48 KiB：一块加帧元数据放得进一条 64 KiB 的 DataChannel 消息，不必分片。
