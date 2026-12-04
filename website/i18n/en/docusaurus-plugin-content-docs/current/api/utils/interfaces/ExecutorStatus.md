# ExecutorStatus

Defined in: [utils/src/async/AsyncQueueExecutor.ts:11](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/utils/src/async/AsyncQueueExecutor.ts#L11)

[AsyncQueueExecutor.getStatus](/api/utils/classes/AsyncQueueExecutor.md#getstatus) 的返回值。

## Properties

### maxConcurrent \{#maxconcurrent\}

```ts
maxConcurrent: number;
```

Defined in: [utils/src/async/AsyncQueueExecutor.ts:17](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/utils/src/async/AsyncQueueExecutor.ts#L17)

当前并发上限。

---

### queued \{#queued\}

```ts
queued: number;
```

Defined in: [utils/src/async/AsyncQueueExecutor.ts:15](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/utils/src/async/AsyncQueueExecutor.ts#L15)

仍在排队、尚未开始的任务数。

---

### running \{#running\}

```ts
running: number;
```

Defined in: [utils/src/async/AsyncQueueExecutor.ts:13](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/utils/src/async/AsyncQueueExecutor.ts#L13)

正在执行的任务数。
