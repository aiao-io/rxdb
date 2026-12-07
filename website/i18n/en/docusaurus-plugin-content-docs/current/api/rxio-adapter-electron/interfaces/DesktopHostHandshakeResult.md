# DesktopHostHandshakeResult

Defined in: [rxio-adapter-sqlite-core/dist/desktop/desktop-host-protocol.d.ts:160](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/desktop/desktop-host-protocol.d.ts#L160)

`handshake` 请求的响应。

## Properties

### protocolVersion \{#protocolversion\}

```ts
readonly protocolVersion: number;
```

Defined in: [rxio-adapter-sqlite-core/dist/desktop/desktop-host-protocol.d.ts:162](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/desktop/desktop-host-protocol.d.ts#L162)

host 所讲的线协议版本；renderer 据此决定要不要继续往下发 `open`。
