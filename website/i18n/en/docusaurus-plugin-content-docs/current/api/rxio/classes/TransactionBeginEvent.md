# TransactionBeginEvent

Defined in: [rxio/src/rxio-events.ts:385](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L385)

事务开始事件

## Constructors

### Constructor

```ts
new TransactionBeginEvent(transactionId?): TransactionBeginEvent;
```

Defined in: [rxio/src/rxio-events.ts:396](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L396)

#### Parameters

| Parameter        | Type     | Description    |
| ---------------- | -------- | -------------- |
| `transactionId?` | `string` | 本次事务的身份 |

#### Returns

`TransactionBeginEvent`

#### Remarks

带身份时，只有**同一身份**的再次 BEGIN 才算 savepoint 嵌套，不同身份各自成队；
省略时所有匿名事务共用一个上下文——这正是本 finding 描述的旧行为，保留它是为了
让尚未升级的派发方（以及只有单个派发者的部署）行为不变。

## Properties

### transactionId? \{#transactionid\}

```ts
readonly transactionId?: string;
```

Defined in: [rxio/src/rxio-events.ts:396](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L396)

本次事务的身份

---

### type \{#type\}

```ts
type: 'TRANSACTION_BEGIN' = TRANSACTION_BEGIN;
```

Defined in: [rxio/src/rxio-events.ts:386](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L386)
