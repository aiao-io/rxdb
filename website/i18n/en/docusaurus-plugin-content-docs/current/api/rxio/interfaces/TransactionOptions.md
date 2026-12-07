# TransactionOptions

Defined in: [rxio/src/transaction/transaction-executor.interface.ts:182](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/transaction/transaction-executor.interface.ts#L182)

`transaction()` 的可选项。

## Properties

### transactionLog? \{#transactionlog\}

```ts
readonly transactionLog?: boolean;
```

Defined in: [rxio/src/transaction/transaction-executor.interface.ts:186](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/transaction/transaction-executor.interface.ts#L186)

是否写事务日志（变更历史用的 transactionId）。默认 `true`。
