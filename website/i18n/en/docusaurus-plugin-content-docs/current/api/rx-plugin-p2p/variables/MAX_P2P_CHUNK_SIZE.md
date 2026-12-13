# MAX_P2P_CHUNK_SIZE

```ts
const MAX_P2P_CHUNK_SIZE: number = MAX_P2P_FRAME_PAYLOAD;
```

Defined in: [packages/rx-plugin-p2p/src/chunking.ts:42](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-p2p/src/chunking.ts#L42)

清单允许的最大块大小，等于会话帧的负载上限；超过 DataChannel 单条消息上限的块由传输层分片发送。
