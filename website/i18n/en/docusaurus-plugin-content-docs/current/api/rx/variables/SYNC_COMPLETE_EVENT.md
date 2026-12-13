# SYNC_COMPLETE_EVENT

```ts
const SYNC_COMPLETE_EVENT: 'SYNC_COMPLETE';
```

Defined in: [packages/rx/src/rx-events.ts:113](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/rx-events.ts#L113)

一轮同步正常结束

## Remarks

「结束」不等于「全部同步成功」：这一轮里可能检出过冲突
（[CONFLICT\_DETECTED\_EVENT](/api/rx/variables/CONFLICT_DETECTED_EVENT.md)），也可能有仓库各自失败过。
结果要看载荷里的 [PullResult](/api/rx/interfaces/PullResult.md) / [PushResult](/api/rx/interfaces/PushResult.md)。
