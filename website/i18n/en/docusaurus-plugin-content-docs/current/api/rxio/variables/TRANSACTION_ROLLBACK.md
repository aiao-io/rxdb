# TRANSACTION_ROLLBACK

```ts
const TRANSACTION_ROLLBACK: 'TRANSACTION_ROLLBACK';
```

Defined in: [rxio/src/rxio-events.ts:63](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-events.ts#L63)

事务回滚

## Remarks

已经派发出去的实体事件**不会**被撤回——没有与之对应的反向事件。
需要精确跟随事务边界的消费方应把事务内的实体事件缓存起来，等到 COMMIT 再应用。
