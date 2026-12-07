# encodeP2PFrame()

```ts
function encodeP2PFrame(frame): Uint8Array;
```

Defined in: [rxio-plugin-p2p/src/session/frame.ts:124](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-p2p/src/session/frame.ts#L124)

编码一帧：4 字节无符号大端元数据长度 + JSON 元数据 + 负载；错误文本截断到协议上限。

## Parameters

| Parameter | Type                                                        |
| --------- | ----------------------------------------------------------- |
| `frame`   | [`P2PFrame`](/api/rxio-plugin-p2p/type-aliases/P2PFrame.md) |

## Returns

`Uint8Array`

## Throws

RangeError 负载超过 1 MiB，或元数据超过 8 KiB
