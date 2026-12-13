# TransactionOptions

Defined in: [packages/rx/src/transaction/transaction-executor.interface.ts:182](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/transaction/transaction-executor.interface.ts#L182)

`transaction()` 的可选项。

## Properties

### transactionLog? \{#transactionlog\}

```ts
readonly transactionLog?: boolean;
```

Defined in: [packages/rx/src/transaction/transaction-executor.interface.ts:186](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/transaction/transaction-executor.interface.ts#L186)

是否写事务日志（变更历史用的 transactionId）。默认 `true`。
