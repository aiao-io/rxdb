# TaskId

```ts
type TaskId = string | number;
```

Defined in: [utils/src/async/AsyncQueueExecutor.ts:2](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/utils/src/async/AsyncQueueExecutor.ts#L2)

任务去重标识。相同 id 的任务在前一次未结算前会复用同一个 Promise。
