# DevToolsV2Message

```ts
type DevToolsV2Message = { [TType in DevToolsV2MessageType]: DevToolsV2Envelope<TType> }[DevToolsV2MessageType];
```

Defined in: [rx-devtools/src/v2/wire.ts:209](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-devtools/src/v2/wire.ts#L209)

全部 v2 消息的判别联合。
