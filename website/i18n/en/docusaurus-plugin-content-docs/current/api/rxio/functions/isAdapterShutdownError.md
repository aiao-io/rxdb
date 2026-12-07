# isAdapterShutdownError()

```ts
function isAdapterShutdownError(err): boolean;
```

Defined in: [rxio/src/rxio-utils.ts:247](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-utils.ts#L247)

判断错误是否由 adapter 关闭/断连引起。

在 RxDB.disconnect 期间，in-flight 的查询会撞到已断连的 adapter 并立即抛错，
属于预期行为，通常不应作为错误日志输出。本函数统一各底层驱动（SQLite/PGlite/IndexedDB）
的关闭错误识别，供 HistoryManager、RxDBAdapterPGlite、RxDBPluginTrigger 等模块共享。

## Parameters

| Parameter | Type      |
| --------- | --------- |
| `err`     | `unknown` |

## Returns

`boolean`
