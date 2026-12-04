# DevToolsV2Message

```ts
type DevToolsV2Message = { [TType in DevToolsV2MessageType]: DevToolsV2Envelope<TType> }[DevToolsV2MessageType];
```

Defined in: [v2/wire.ts:209](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/v2/wire.ts#L209)

全部 v2 消息的判别联合。
