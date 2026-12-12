# P2PJsonValue

```ts
type P2PJsonValue = 
  | null
  | boolean
  | number
  | string
  | readonly P2PJsonValue[]
  | P2PJsonObject;
```

Defined in: [rx-plugin-p2p/src/session/frame.ts:24](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-p2p/src/session/frame.ts#L24)

帧元数据里可以携带的 JSON 值。
