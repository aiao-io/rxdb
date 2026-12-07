# createWorkingTreeCaptureBatch()

```ts
function createWorkingTreeCaptureBatch(executor, host, token): WorkingTreeCaptureBatch;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/capture-runtime.ts:348](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/capture-runtime.ts#L348)

建一批变更共用的捕获上下文

## Parameters

| Parameter  | Type                                                                                           | Description                  |
| ---------- | ---------------------------------------------------------------------------------------------- | ---------------------------- |
| `executor` | [`TransactionExecutor`](/api/rxio/interfaces/TransactionExecutor.md)                           | 业务写所在的那个事务         |
| `host`     | [`WorkingTreeCaptureHost`](/api/rxio-plugin-working-tree/interfaces/WorkingTreeCaptureHost.md) | 造实例用的实体管理器宿主     |
| `token`    | [`ActiveBranchToken`](/api/rxio-plugin-working-tree/interfaces/ActiveBranchToken.md)           | 本批写持有的 active 分支令牌 |

## Returns

[`WorkingTreeCaptureBatch`](/api/rxio-plugin-working-tree/interfaces/WorkingTreeCaptureBatch.md)

批上下文

## Remarks

端口**认领令牌里的 `branchId`**，不自己再查一次 active 分支：再查一次就等于允许
「令牌说 A、落库落到 B」这种组合，而令牌校验的全部意义正是排除它。
