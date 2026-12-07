# DEFAULT_NOTIFY_MAX_PENDING_EVENTS

```ts
const DEFAULT_NOTIFY_MAX_PENDING_EVENTS: 5000 = 5000;
```

Defined in: [rxio-adapter-pglite/src/notify/notification-batcher.ts:36](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-pglite/src/notify/notification-batcher.ts#L36)

单个窗口内累积事件的上限，超过即立即冲刷，形成背压。
