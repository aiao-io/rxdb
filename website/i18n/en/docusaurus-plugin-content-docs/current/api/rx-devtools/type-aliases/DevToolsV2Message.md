# DevToolsV2Message

```ts
type DevToolsV2Message = { [TType in DevToolsV2MessageType]: DevToolsV2Envelope<TType> }[DevToolsV2MessageType];
```

Defined in: [packages/rx-devtools/src/v2/wire.ts:209](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-devtools/src/v2/wire.ts#L209)

全部 v2 消息的判别联合。
