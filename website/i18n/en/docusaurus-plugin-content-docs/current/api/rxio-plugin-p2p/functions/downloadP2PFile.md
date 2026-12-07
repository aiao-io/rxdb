# downloadP2PFile()

```ts
function downloadP2PFile(options): Promise<P2PTransferResult>;
```

Defined in: [rxio-plugin-p2p/src/fallback.ts:203](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-p2p/src/fallback.ts#L203)

先尝试 peer；没有 peer 或 P2P 可重试地失败时显式走服务器回退。

## Parameters

| Parameter | Type                                                                          |
| --------- | ----------------------------------------------------------------------------- |
| `options` | [`P2PDownloadOptions`](/api/rxio-plugin-p2p/interfaces/P2PDownloadOptions.md) |

## Returns

`Promise`&lt;[`P2PTransferResult`](/api/rxio-plugin-p2p/interfaces/P2PTransferResult.md)&gt;

## Remarks

存储故障与清单自相矛盾（不可重试的 [P2PTransferError](/api/rxio-plugin-p2p/classes/P2PTransferError.md)）、取消以及其它错误原样抛出：
换服务器重下救不回来。
