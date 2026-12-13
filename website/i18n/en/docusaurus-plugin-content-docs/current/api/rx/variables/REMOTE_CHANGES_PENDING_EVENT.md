# ~~Variable: REMOTE_CHANGES_PENDING_EVENT~~

```ts
const REMOTE_CHANGES_PENDING_EVENT: 'REMOTE_CHANGES_PENDING';
```

Defined in: [packages/rx/src/rx-events.ts:124](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/rx-events.ts#L124)

远端有变更待拉取

## Deprecated

保留仅为不破坏导出面：它既不在 [AiaoRxEventMap](/api/rx/interfaces/AiaoRxEventMap.md) 里，全仓也没有任何派发点，
订阅它永远收不到东西。要感知远端变化请用 [REMOTE\_ENTITY\_INVALIDATED\_EVENT](/api/rx/variables/REMOTE_ENTITY_INVALIDATED_EVENT.md)。
