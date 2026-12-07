# releaseComlinkProxy()

```ts
function releaseComlinkProxy(client): boolean;
```

Defined in: [rxio-adapter-sqlite-core/dist/create\_sqlite\_client.d.ts:83](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-sqlite-core/dist/create_sqlite_client.d.ts#L83)

释放 Comlink 代理占用的 MessagePort。

## Parameters

| Parameter | Type      | Description                                                                                                                                                                                            |
| --------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `client`  | `unknown` | [wrapWithComlink](/api/rxio-adapter-sqlite-core/functions/wrapWithComlink.md) / [wrapWithComlinkEndpoint](/api/rxio-adapter-sqlite-core/functions/wrapWithComlinkEndpoint.md) 的返回值，或 `undefined` |

## Returns

`boolean`

是否真的释放了远端代理

## Remarks

`wrap()` 出来的每个代理都持有一个 MessageChannel，回调参数还会各自再建一个。
不释放则断开/重连循环里端口只增不减，Worker 侧的引用也一直活着
（实测 `disconnect()` 之后远端方法仍可调用）。
本地客户端没有 `releaseProxy`，此时是无操作 —— 由返回值区分，不静默吞掉差异。
