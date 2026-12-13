# SYNC_BEGIN_EVENT

```ts
const SYNC_BEGIN_EVENT: 'SYNC_BEGIN';
```

Defined in: [packages/rx/src/rx-events.ts:103](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/rx-events.ts#L103)

一轮同步开始

## Remarks

粒度是**整轮同步**；单个仓库的进度另有 [REPOSITORY\_SYNC\_BEGIN\_EVENT](/api/rx/variables/REPOSITORY_SYNC_BEGIN_EVENT.md) 一族。
一轮 SYNC 里会穿插任意多条 REPOSITORY_SYNC_*。
