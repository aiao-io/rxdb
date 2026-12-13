---
sidebar_label: 'TransactionExecutorFun⟨T⟩'
---

# TransactionExecutorFun`<T>`

```ts
type TransactionExecutorFun<T> = (executor) => Promise<T>;
```

Defined in: [packages/rx/src/transaction/transaction-executor.interface.ts:177](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/transaction/transaction-executor.interface.ts#L177)

事务回调：参数是本次事务的 executor。

## Type Parameters

| Type Parameter                    | Default type |
| --------------------------------- | ------------ |
| <a id="type-parameter-t"></a> `T` | `unknown`    |

## Parameters

| Parameter  | Type                                                               |
| ---------- | ------------------------------------------------------------------ |
| `executor` | [`TransactionExecutor`](/api/rx/interfaces/TransactionExecutor.md) |

## Returns

`Promise`&lt;`T`&gt;
