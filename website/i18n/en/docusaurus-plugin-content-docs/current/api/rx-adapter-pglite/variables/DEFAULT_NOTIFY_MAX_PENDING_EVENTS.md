# DEFAULT_NOTIFY_MAX_PENDING_EVENTS

```ts
const DEFAULT_NOTIFY_MAX_PENDING_EVENTS: 5000 = 5000;
```

Defined in: [rx-adapter-pglite/src/notify/notification-batcher.ts:36](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-adapter-pglite/src/notify/notification-batcher.ts#L36)

单个窗口内累积事件的上限，超过即立即冲刷，形成背压。
