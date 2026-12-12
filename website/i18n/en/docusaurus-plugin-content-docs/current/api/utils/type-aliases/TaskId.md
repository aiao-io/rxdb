# TaskId

```ts
type TaskId = string | number;
```

Defined in: [utils/src/async/AsyncQueueExecutor.ts:2](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/utils/src/async/AsyncQueueExecutor.ts#L2)

任务去重标识。相同 id 的任务在前一次未结算前会复用同一个 Promise。
