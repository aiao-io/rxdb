# TransactionOptions

Defined in: [rxio/src/transaction/transaction-executor.interface.ts:182](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/transaction/transaction-executor.interface.ts#L182)

`transaction()` 的可选项。

## Properties

### transactionLog? \{#transactionlog\}

```ts
readonly transactionLog?: boolean;
```

Defined in: [rxio/src/transaction/transaction-executor.interface.ts:186](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/transaction/transaction-executor.interface.ts#L186)

是否写事务日志（变更历史用的 transactionId）。默认 `true`。
