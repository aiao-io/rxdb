# TransactionRollbackEvent

Defined in: [rxio/src/rxio-events.ts:408](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L408)

事务回滚事件

## Constructors

### Constructor

```ts
new TransactionRollbackEvent(transactionId?): TransactionRollbackEvent;
```

Defined in: [rxio/src/rxio-events.ts:412](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L412)

#### Parameters

| Parameter        | Type     | Description                                                                                           |
| ---------------- | -------- | ----------------------------------------------------------------------------------------------------- |
| `transactionId?` | `string` | 要回滚的事务身份，须与对应的 [TransactionBeginEvent](/api/rxio/classes/TransactionBeginEvent.md) 一致 |

#### Returns

`TransactionRollbackEvent`

## Properties

### transactionId? \{#transactionid\}

```ts
readonly transactionId?: string;
```

Defined in: [rxio/src/rxio-events.ts:412](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L412)

要回滚的事务身份，须与对应的 [TransactionBeginEvent](/api/rxio/classes/TransactionBeginEvent.md) 一致

---

### type \{#type\}

```ts
type: 'TRANSACTION_ROLLBACK' = TRANSACTION_ROLLBACK;
```

Defined in: [rxio/src/rxio-events.ts:409](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L409)
