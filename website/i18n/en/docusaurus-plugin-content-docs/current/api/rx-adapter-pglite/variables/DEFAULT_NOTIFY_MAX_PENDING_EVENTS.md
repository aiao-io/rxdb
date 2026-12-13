# DEFAULT_NOTIFY_MAX_PENDING_EVENTS

```ts
const DEFAULT_NOTIFY_MAX_PENDING_EVENTS: 5000 = 5000;
```

Defined in: [packages/rx-adapter-pglite/src/notify/notification-batcher.ts:36](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-pglite/src/notify/notification-batcher.ts#L36)

单个窗口内累积事件的上限，超过即立即冲刷，形成背压。
