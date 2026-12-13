# TransactionRollbackEvent

Defined in: [packages/rx/src/rx-events.ts:408](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/rx-events.ts#L408)

事务回滚事件

## Constructors

### Constructor

```ts
new TransactionRollbackEvent(transactionId?): TransactionRollbackEvent;
```

Defined in: [packages/rx/src/rx-events.ts:412](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/rx-events.ts#L412)

#### Parameters

| Parameter        | Type     | Description                                                                                         |
| ---------------- | -------- | --------------------------------------------------------------------------------------------------- |
| `transactionId?` | `string` | 要回滚的事务身份，须与对应的 [TransactionBeginEvent](/api/rx/classes/TransactionBeginEvent.md) 一致 |

#### Returns

`TransactionRollbackEvent`

## Properties

### transactionId? \{#transactionid\}

```ts
readonly transactionId?: string;
```

Defined in: [packages/rx/src/rx-events.ts:412](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/rx-events.ts#L412)

要回滚的事务身份，须与对应的 [TransactionBeginEvent](/api/rx/classes/TransactionBeginEvent.md) 一致

---

### type \{#type\}

```ts
type: 'TRANSACTION_ROLLBACK' = TRANSACTION_ROLLBACK;
```

Defined in: [packages/rx/src/rx-events.ts:409](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/rx-events.ts#L409)
