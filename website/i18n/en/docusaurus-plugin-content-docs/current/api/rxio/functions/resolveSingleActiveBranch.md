# resolveSingleActiveBranch()

```ts
function resolveSingleActiveBranch(executor, host): Promise<RxDBBranch>;
```

Defined in: [rxio/src/system/active-branch-guard.ts:351](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/system/active-branch-guard.ts#L351)

**只给首次启用迁移用**：读出唯一的 active 分支，零 active 时恢复到 `main`。

## Parameters

| Parameter  | Type                                                                       | Description                          |
| ---------- | -------------------------------------------------------------------------- | ------------------------------------ |
| `executor` | [`TransactionExecutor`](/api/rxio/interfaces/TransactionExecutor.md)       | 迁移那个事务的执行器                 |
| `host`     | [`ActiveBranchEntityHost`](/api/rxio/interfaces/ActiveBranchEntityHost.md) | 需要新建 `main` 时用来 `instantiate` |

## Returns

`Promise`&lt;[`RxDBBranch`](/api/rxio/classes/RxDBBranch.md)&gt;

唯一的 active 分支

## Throws

[AmbiguousActiveBranchError](/api/rxio/classes/AmbiguousActiveBranchError.md) 有多行 active 时；**一行都不改**，
由调用方回滚整条迁移

## Throws

[WorktreeBranchHeldError](/api/rxio/classes/WorktreeBranchHeldError.md) 零 active 而 `main` 在可写检出位手里时；同样一行都不改

## Remarks

它比 [assertSingleActiveBranch](/api/rxio/functions/assertSingleActiveBranch.md) 多收一个参数，而那个参数正是「能不能修」的全部
区别：拿不到 `instantiate` 就建不出分支。这不是风格问题——多一个参数，就多一条
「顺手修一下」的路，而 FR-048 把恢复语义**限定在首次迁移**。
