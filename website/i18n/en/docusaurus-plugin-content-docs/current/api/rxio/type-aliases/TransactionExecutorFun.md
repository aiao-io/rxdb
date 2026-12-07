---
sidebar_label: 'TransactionExecutorFun⟨T⟩'
---

# TransactionExecutorFun`<T>`

```ts
type TransactionExecutorFun<T> = (executor) => Promise<T>;
```

Defined in: [rxio/src/transaction/transaction-executor.interface.ts:177](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/transaction/transaction-executor.interface.ts#L177)

事务回调：参数是本次事务的 executor。

## Type Parameters

| Type Parameter                    | Default type |
| --------------------------------- | ------------ |
| <a id="type-parameter-t"></a> `T` | `unknown`    |

## Parameters

| Parameter  | Type                                                                 |
| ---------- | -------------------------------------------------------------------- |
| `executor` | [`TransactionExecutor`](/api/rxio/interfaces/TransactionExecutor.md) |

## Returns

`Promise`&lt;`T`&gt;
