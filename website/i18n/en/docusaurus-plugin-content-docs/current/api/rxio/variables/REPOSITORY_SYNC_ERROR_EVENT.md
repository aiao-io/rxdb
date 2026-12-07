# REPOSITORY_SYNC_ERROR_EVENT

```ts
const REPOSITORY_SYNC_ERROR_EVENT: 'REPOSITORY_SYNC_ERROR';
```

Defined in: [rxio/src/rxio-events.ts:187](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/rxio-events.ts#L187)

单个仓库同步失败

## Remarks

不一定伴随 [SYNC\_ERROR\_EVENT](/api/rxio/variables/SYNC_ERROR_EVENT.md)：单表失败可以被整轮同步吞掉继续跑下一张表，
整轮仍以 [SYNC\_COMPLETE\_EVENT](/api/rxio/variables/SYNC_COMPLETE_EVENT.md) 收尾。
