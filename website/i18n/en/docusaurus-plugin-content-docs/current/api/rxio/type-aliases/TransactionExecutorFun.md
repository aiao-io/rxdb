---
sidebar_label: 'TransactionExecutorFun⟨T⟩'
---

# TransactionExecutorFun`<T>`

```ts
type TransactionExecutorFun<T> = (executor) => Promise<T>;
```

Defined in: [rxio/src/transaction/transaction-executor.interface.ts:177](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/transaction/transaction-executor.interface.ts#L177)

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
