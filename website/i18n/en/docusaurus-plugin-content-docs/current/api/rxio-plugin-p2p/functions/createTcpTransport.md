# createTcpTransport()

```ts
function createTcpTransport(socket, options?): P2PByteTransport;
```

Defined in: [rxio-plugin-p2p/src/session/tcp-transport.ts:101](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-p2p/src/session/tcp-transport.ts#L101)

桌面 TCP/TLS 适配器：4 字节无符号大端长度前缀 + 帧，防止粘包/拆包。

## Parameters

| Parameter                    | Type                                                                      |
| ---------------------------- | ------------------------------------------------------------------------- |
| `socket`                     | [`P2PTcpSocketLike`](/api/rxio-plugin-p2p/interfaces/P2PTcpSocketLike.md) |
| `options?`                   | \{ `requireEncryption?`: `boolean`; \}                                    |
| `options.requireEncryption?` | `boolean`                                                                 |

## Returns

[`P2PByteTransport`](/api/rxio-plugin-p2p/interfaces/P2PByteTransport.md)

## Remarks

帧头超过协议最大帧立即判失败；写缓冲已满时等 `drain`。失败或关闭时销毁 socket 并停止缓冲，
但保留 `error` 监听，晚到的 socket 错误不会变成未处理异常。

## Throws

Error `requireEncryption` 未关闭而 socket 不是 TLS
