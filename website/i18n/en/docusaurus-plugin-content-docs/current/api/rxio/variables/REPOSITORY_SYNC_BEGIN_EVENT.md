# REPOSITORY_SYNC_BEGIN_EVENT

```ts
const REPOSITORY_SYNC_BEGIN_EVENT: 'REPOSITORY_SYNC_BEGIN';
```

Defined in: [rxio/src/rxio-events.ts:175](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L175)

单个仓库的同步开始

## Remarks

与 [SYNC\_BEGIN\_EVENT](/api/rxio/variables/SYNC_BEGIN_EVENT.md) 是两个粒度：这一族按仓库逐个发，
用来驱动「哪张表正在同步」这类逐表进度显示。
