# ~~Variable: REMOTE_CHANGES_PENDING_EVENT~~

```ts
const REMOTE_CHANGES_PENDING_EVENT: 'REMOTE_CHANGES_PENDING';
```

Defined in: [rxio/src/rxio-events.ts:124](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-events.ts#L124)

远端有变更待拉取

## Deprecated

保留仅为不破坏导出面：它既不在 [RxDBEventMap](/api/rxio/interfaces/RxDBEventMap.md) 里，全仓也没有任何派发点，
订阅它永远收不到东西。要感知远端变化请用 [REMOTE\_ENTITY\_INVALIDATED\_EVENT](/api/rxio/variables/REMOTE_ENTITY_INVALIDATED_EVENT.md)。
