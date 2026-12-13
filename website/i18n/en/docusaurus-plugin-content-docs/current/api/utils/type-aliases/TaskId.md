# TaskId

```ts
type TaskId = string | number;
```

Defined in: [packages/utils/src/async/AsyncQueueExecutor.ts:2](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/utils/src/async/AsyncQueueExecutor.ts#L2)

任务去重标识。相同 id 的任务在前一次未结算前会复用同一个 Promise。
