# shouldUsePGliteWorker()

```ts
function shouldUsePGliteWorker(options): boolean;
```

Defined in: [rxio-adapter-pglite/src/PGliteClient.ts:100](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-pglite/src/PGliteClient.ts#L100)

判断是否需要为 PGlite 启用 Web Worker。

当且仅当 `dataDir` 以 `opfs-ahp://` 开头时返回 `true`：OPFS-AHP 后端必须运行在 Worker
中（Synchronous Access Handles 要求脱离主线程），其他后端（memory、idb）在主线程即可。

## Parameters

| Parameter | Type                                                     | Description             |
| --------- | -------------------------------------------------------- | ----------------------- |
| `options` | `Pick`&lt;`ResolvedPGliteClientOptions`, `"dataDir"`&gt; | 至少含 `dataDir` 的选项 |

## Returns

`boolean`

是否需要 Worker
