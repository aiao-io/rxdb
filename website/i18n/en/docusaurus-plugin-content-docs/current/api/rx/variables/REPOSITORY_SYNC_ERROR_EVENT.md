# REPOSITORY_SYNC_ERROR_EVENT

```ts
const REPOSITORY_SYNC_ERROR_EVENT: 'REPOSITORY_SYNC_ERROR';
```

Defined in: [rx/src/rx-events.ts:187](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/src/rx-events.ts#L187)

单个仓库同步失败

## Remarks

不一定伴随 [SYNC\_ERROR\_EVENT](/api/rx/variables/SYNC_ERROR_EVENT.md)：单表失败可以被整轮同步吞掉继续跑下一张表，
整轮仍以 [SYNC\_COMPLETE\_EVENT](/api/rx/variables/SYNC_COMPLETE_EVENT.md) 收尾。
