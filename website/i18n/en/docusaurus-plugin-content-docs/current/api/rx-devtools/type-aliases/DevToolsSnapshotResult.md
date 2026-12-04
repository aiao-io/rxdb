# DevToolsSnapshotResult

```ts
type DevToolsSnapshotResult =
  | {
      outcome: 'page';
      page: DevToolsSnapshotPage;
    }
  | {
      outcome: 'cancelled';
    }
  | {
      error: DevToolsErrorPayload;
      outcome: 'rejected';
    };
```

Defined in: [provider/snapshot.ts:74](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/provider/snapshot.ts#L74)

一次快照请求的结果。

## Remarks

`cancelled` 单独成一支而不是伪装成 `snapshot_busy`：取消是本端主动行为，
把它报成「忙」会诱导对端重试一件自己刚刚放弃的事。
