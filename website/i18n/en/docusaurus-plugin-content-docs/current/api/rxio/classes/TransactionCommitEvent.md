# TransactionCommitEvent

Defined in: [rxio/src/rxio-events.ts:400](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-events.ts#L400)

事务提交事件

## Constructors

### Constructor

```ts
new TransactionCommitEvent(transactionId?): TransactionCommitEvent;
```

Defined in: [rxio/src/rxio-events.ts:404](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-events.ts#L404)

#### Parameters

| Parameter        | Type     | Description                                                                                           |
| ---------------- | -------- | ----------------------------------------------------------------------------------------------------- |
| `transactionId?` | `string` | 要提交的事务身份，须与对应的 [TransactionBeginEvent](/api/rxio/classes/TransactionBeginEvent.md) 一致 |

#### Returns

`TransactionCommitEvent`

## Properties

### transactionId? \{#transactionid\}

```ts
readonly transactionId?: string;
```

Defined in: [rxio/src/rxio-events.ts:404](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-events.ts#L404)

要提交的事务身份，须与对应的 [TransactionBeginEvent](/api/rxio/classes/TransactionBeginEvent.md) 一致

---

### type \{#type\}

```ts
type: 'TRANSACTION_COMMIT' = TRANSACTION_COMMIT;
```

Defined in: [rxio/src/rxio-events.ts:401](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-events.ts#L401)
