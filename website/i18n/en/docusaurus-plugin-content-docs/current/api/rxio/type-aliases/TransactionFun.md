# TransactionFun

```ts
type TransactionFun = (executor) => Promise<unknown>;
```

Defined in: [rxio/src/rxio-adapter.ts:163](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L163)

事务回调函数。

## Parameters

| Parameter  | Type                                                                 |
| ---------- | -------------------------------------------------------------------- |
| `executor` | [`TransactionExecutor`](/api/rxio/interfaces/TransactionExecutor.md) |

## Returns

`Promise`&lt;`unknown`&gt;

## Remarks

参数是本次事务的 [TransactionExecutor](/api/rxio/interfaces/TransactionExecutor.md) —— 持有它才算「在本事务内」。
零参回调仍然兼容（TS 允许形参更少的函数）。
