# DesktopHostHandshakeResult

Defined in: [rx-adapter-sqlite-core/dist/desktop/desktop-host-protocol.d.ts:160](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-adapter-sqlite-core/dist/desktop/desktop-host-protocol.d.ts#L160)

`handshake` 请求的响应。

## Properties

### protocolVersion \{#protocolversion\}

```ts
readonly protocolVersion: number;
```

Defined in: [rx-adapter-sqlite-core/dist/desktop/desktop-host-protocol.d.ts:162](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-adapter-sqlite-core/dist/desktop/desktop-host-protocol.d.ts#L162)

host 所讲的线协议版本；renderer 据此决定要不要继续往下发 `open`。
