# transferP2PFile()

```ts
function transferP2PFile(options): Promise<P2PTransferResult>;
```

Defined in: [rxio-plugin-p2p/src/transfer.ts:482](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-p2p/src/transfer.ts#L482)

从多个 peer 拉取清单块。

每个块独立校验；坏块只计入对应 peer 的连续失败次数并换源。已完成块通过 `completedChunks`
跳过，因此网络断开后可以用同一份临时文件继续传输。

## Parameters

| Parameter | Type                                                                          |
| --------- | ----------------------------------------------------------------------------- |
| `options` | [`P2PTransferOptions`](/api/rxio-plugin-p2p/interfaces/P2PTransferOptions.md) |

## Returns

`Promise`&lt;[`P2PTransferResult`](/api/rxio-plugin-p2p/interfaces/P2PTransferResult.md)&gt;

## Throws

RangeError 选项越界

## Throws

P2PTransferError 无法取得某个块（可重试），或存储故障、清单自相矛盾（不可重试）
