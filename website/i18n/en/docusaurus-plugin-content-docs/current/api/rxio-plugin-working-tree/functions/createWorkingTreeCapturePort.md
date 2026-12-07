# createWorkingTreeCapturePort()

```ts
function createWorkingTreeCapturePort(executor, host, token, key): WorkingTreeCapturePort;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/capture-runtime.ts:526](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/capture-runtime.ts#L526)

把一个事务执行器包成**单个身份**的 [WorkingTreeCapturePort](/api/rxio-plugin-working-tree/interfaces/WorkingTreeCapturePort.md)

## Parameters

| Parameter  | Type                                                                                           | Description                  |
| ---------- | ---------------------------------------------------------------------------------------------- | ---------------------------- |
| `executor` | [`TransactionExecutor`](/api/rxio/interfaces/TransactionExecutor.md)                           | 业务写所在的那个事务         |
| `host`     | [`WorkingTreeCaptureHost`](/api/rxio-plugin-working-tree/interfaces/WorkingTreeCaptureHost.md) | 造实例用的实体管理器宿主     |
| `token`    | [`ActiveBranchToken`](/api/rxio-plugin-working-tree/interfaces/ActiveBranchToken.md)           | 本次写持有的 active 分支令牌 |
| `key`      | [`WorkingTreeEntryKey`](/api/rxio-plugin-working-tree/interfaces/WorkingTreeEntryKey.md)       | 本次捕获的实体身份           |

## Returns

[`WorkingTreeCapturePort`](/api/rxio-plugin-working-tree/interfaces/WorkingTreeCapturePort.md)

端口实例

## Remarks

「只有一条变更的批」：语义与 [createWorkingTreeCaptureBatch](/api/rxio-plugin-working-tree/functions/createWorkingTreeCaptureBatch.md) 完全一致，区别只在
`bumpWorkingTreeRevision()` **自己收尾**——单端口的调用方手上没有批对象，也就没有地方调
[WorkingTreeCaptureBatch.flush](/api/rxio-plugin-working-tree/interfaces/WorkingTreeCaptureBatch.md#flush)，攒着不写的话这一次递增永远落不了库。
