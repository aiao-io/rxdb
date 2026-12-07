# SYNC_COMPLETE_EVENT

```ts
const SYNC_COMPLETE_EVENT: 'SYNC_COMPLETE';
```

Defined in: [rxio/src/rxio-events.ts:113](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L113)

一轮同步正常结束

## Remarks

「结束」不等于「全部同步成功」：这一轮里可能检出过冲突
（[CONFLICT\_DETECTED\_EVENT](/api/rxio/variables/CONFLICT_DETECTED_EVENT.md)），也可能有仓库各自失败过。
结果要看载荷里的 [PullResult](/api/rxio/interfaces/PullResult.md) / [PushResult](/api/rxio/interfaces/PushResult.md)。
