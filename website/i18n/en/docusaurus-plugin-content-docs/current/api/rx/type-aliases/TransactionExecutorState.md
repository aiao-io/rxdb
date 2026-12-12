# TransactionExecutorState

```ts
type TransactionExecutorState = "active" | "committed" | "rolled-back";
```

Defined in: [rx/src/transaction/transaction-executor.interface.ts:15](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx/src/transaction/transaction-executor.interface.ts#L15)

事务生命周期状态。

## Remarks

终态（`committed` / `rolled-back`）之后再使用该 executor 必须抛错，不得静默降级成
「开一个新事务」或「直接走队列」—— 那会让调用方以为写入仍在原子边界内。
