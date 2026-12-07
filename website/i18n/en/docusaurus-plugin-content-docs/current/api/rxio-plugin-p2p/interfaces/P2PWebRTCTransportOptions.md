# P2PWebRTCTransportOptions

Defined in: [rxio-plugin-p2p/src/session/webrtc-transport.ts:31](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-p2p/src/session/webrtc-transport.ts#L31)

WebRTC 适配器选项。

## Properties

### maxMessageSize? \{#maxmessagesize\}

```ts
readonly maxMessageSize?: number;
```

Defined in: [rxio-plugin-p2p/src/session/webrtc-transport.ts:36](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-p2p/src/session/webrtc-transport.ts#L36)

单条消息的字节上限（含 1 字节分片头），默认 65536，即 SCTP 未协商时的下限；不得小于 1024。
可传 `RTCPeerConnection.sctp.maxMessageSize`。
