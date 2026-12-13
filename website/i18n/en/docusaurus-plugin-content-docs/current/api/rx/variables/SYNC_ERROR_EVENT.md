# SYNC_ERROR_EVENT

```ts
const SYNC_ERROR_EVENT: 'SYNC_ERROR';
```

Defined in: [packages/rx/src/rx-events.ts:116](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/rx-events.ts#L116)

一轮同步因异常中断；与 [SYNC\_COMPLETE\_EVENT](/api/rx/variables/SYNC_COMPLETE_EVENT.md) 互斥，一轮只会收到其中一条
