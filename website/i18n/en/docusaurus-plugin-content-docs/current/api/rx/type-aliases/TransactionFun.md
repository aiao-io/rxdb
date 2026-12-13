# TransactionFun

```ts
type TransactionFun = (executor) => Promise<unknown>;
```

Defined in: [rx/src/rx-adapter.ts:163](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx/src/rx-adapter.ts#L163)

事务回调函数。

## Parameters

| Parameter  | Type                                                               |
| ---------- | ------------------------------------------------------------------ |
| `executor` | [`TransactionExecutor`](/api/rx/interfaces/TransactionExecutor.md) |

## Returns

`Promise`&lt;`unknown`&gt;

## Remarks

参数是本次事务的 [TransactionExecutor](/api/rx/interfaces/TransactionExecutor.md) —— 持有它才算「在本事务内」。
零参回调仍然兼容（TS 允许形参更少的函数）。
