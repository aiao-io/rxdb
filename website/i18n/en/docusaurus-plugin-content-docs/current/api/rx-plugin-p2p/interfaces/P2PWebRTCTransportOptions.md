# P2PWebRTCTransportOptions

Defined in: [packages/rx-plugin-p2p/src/session/webrtc-transport.ts:31](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-p2p/src/session/webrtc-transport.ts#L31)

WebRTC 适配器选项。

## Properties

### maxMessageSize? \{#maxmessagesize\}

```ts
readonly maxMessageSize?: number;
```

Defined in: [packages/rx-plugin-p2p/src/session/webrtc-transport.ts:36](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-p2p/src/session/webrtc-transport.ts#L36)

单条消息的字节上限（含 1 字节分片头），默认 65536，即 SCTP 未协商时的下限；不得小于 1024。
可传 `RTCPeerConnection.sctp.maxMessageSize`。
