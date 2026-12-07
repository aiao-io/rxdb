# SYNC_BEGIN_EVENT

```ts
const SYNC_BEGIN_EVENT: 'SYNC_BEGIN';
```

Defined in: [rxio/src/rxio-events.ts:103](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L103)

一轮同步开始

## Remarks

粒度是**整轮同步**；单个仓库的进度另有 [REPOSITORY\_SYNC\_BEGIN\_EVENT](/api/rxio/variables/REPOSITORY_SYNC_BEGIN_EVENT.md) 一族。
一轮 SYNC 里会穿插任意多条 REPOSITORY_SYNC_*。
