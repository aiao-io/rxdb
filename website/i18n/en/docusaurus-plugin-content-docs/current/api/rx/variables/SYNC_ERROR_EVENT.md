# SYNC_ERROR_EVENT

```ts
const SYNC_ERROR_EVENT: 'SYNC_ERROR';
```

Defined in: [rx/src/rx-events.ts:116](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/src/rx-events.ts#L116)

一轮同步因异常中断；与 [SYNC\_COMPLETE\_EVENT](/api/rx/variables/SYNC_COMPLETE_EVENT.md) 互斥，一轮只会收到其中一条
