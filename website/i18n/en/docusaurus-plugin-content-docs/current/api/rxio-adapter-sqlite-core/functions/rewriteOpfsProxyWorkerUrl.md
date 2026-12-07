# rewriteOpfsProxyWorkerUrl()

```ts
function rewriteOpfsProxyWorkerUrl(scriptUrl, opfsProxyPath): string | URL;
```

Defined in: [rxio-adapter-sqlite-core/src/sqlite-oo1-load.utils.ts:134](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-sqlite-core/src/sqlite-oo1-load.utils.ts#L134)

把 sqlite3 内置的 OPFS proxy worker URL 重写到用户提供的路径。

用于 bundler 把 worker 脚本输出到非默认位置的场景；非 proxy URL 原样返回。

## Parameters

| Parameter       | Type              | Description                                            |
| --------------- | ----------------- | ------------------------------------------------------ |
| `scriptUrl`     | `string` \| `URL` | 原始 worker URL（来自 sqlite3 内部 `new Worker(...)`） |
| `opfsProxyPath` | `string`          | 用户指定的替代路径                                     |

## Returns

`string` \| `URL`

替换后的 URL（若不匹配则返回原值）
