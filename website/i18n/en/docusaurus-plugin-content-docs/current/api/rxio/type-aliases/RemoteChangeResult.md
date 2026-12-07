# RemoteChangeResult

```ts
type RemoteChangeResult =
  | {
      localId: number;
      remoteId: number;
      status: 'applied';
    }
  | {
      localId: number;
      rejection: RemoteChangeRejection;
      status: 'rejected';
    };
```

Defined in: [rxio/src/rxio-adapter.ts:68](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L68)

单条源变更的远端处理结果

## Remarks

`localId` 对应调用 `mergeChanges` 时传入的本地变更 id（即 [RxDBChange.id](/api/rxio/classes/RxDBChange.md#id)）。
`applied` 带上远端分配的 `remoteId`——本地变更在推送前就已落盘，带的是本地自增 id，
而远端有自己的一套，拿到映射才能把本地变更日志标上 `remoteId`，后续拉取时据此认出
「这条是我自己推上去的」而不是当成新的远端变更再落一遍。`rejected` 带上拒绝详情。
