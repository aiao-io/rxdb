# DevToolsSnapshotCaptureResult

```ts
type DevToolsSnapshotCaptureResult =
  | {
      outcome: 'captured';
      records: readonly DevToolsSnapshotRecord[];
    }
  | {
      outcome: 'invalidated';
    };
```

Defined in: [provider/types.ts:56](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/provider/types.ts#L56)

一次快照物化的结果。

## Remarks

`invalidated` 表示物化期间丢失了锁归属或 capture epoch 变了。调用方**必须从头重来
并换一个新的 `snapshotId`**，绝不能把两次的记录拼起来。
