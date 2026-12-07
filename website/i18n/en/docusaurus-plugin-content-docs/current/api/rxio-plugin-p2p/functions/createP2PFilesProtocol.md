# createP2PFilesProtocol()

```ts
function createP2PFilesProtocol(options?): P2PProtocol;
```

Defined in: [rxio-plugin-p2p/src/files-protocol.ts:89](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-p2p/src/files-protocol.ts#L89)

files 协议：对端按请求方清单的字节区间取块，一条会话上可以拉取任意多个文件。

## Parameters

| Parameter  | Type                                                                                    |
| ---------- | --------------------------------------------------------------------------------------- |
| `options?` | [`P2PFilesProtocolOptions`](/api/rxio-plugin-p2p/interfaces/P2PFilesProtocolOptions.md) |

## Returns

[`P2PProtocol`](/api/rxio-plugin-p2p/interfaces/P2PProtocol.md)

## Remarks

先授权、再查内容表：未授权的对端得不到「本端是否持有」的信息。本端没有该内容时以 `not_holder` 拒绝，
会话保留给对端确实持有的其它内容。授权之后、读盘之前再看一次取消信号，已取消的请求不读盘。
不提供 `contents` 或 `authorize` 时本端不供块，只作请求方。
