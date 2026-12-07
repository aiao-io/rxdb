# DEFAULT_P2P_CHUNK_SIZE

```ts
const DEFAULT_P2P_CHUNK_SIZE: number;
```

Defined in: [rxio-plugin-p2p/src/chunking.ts:39](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-p2p/src/chunking.ts#L39)

默认 48 KiB：一块加帧元数据放得进一条 64 KiB 的 DataChannel 消息，不必分片。
