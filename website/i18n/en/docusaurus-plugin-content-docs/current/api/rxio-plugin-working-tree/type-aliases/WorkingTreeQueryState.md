---
sidebar_label: 'WorkingTreeQueryState⟨T⟩'
---

# WorkingTreeQueryState`<T>`

```ts
type WorkingTreeQueryState<T> =
  | WorkingTreeIdleState
  | WorkingTreeLoadingState
  | WorkingTreeSuccessState<T>
  | WorkingTreeEmptyState<T>
  | WorkingTreeErrorState;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/async-state.ts:113](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/async-state.ts#L113)

查询的可观测状态：比命令**恰好多一个** empty（§4）。

## Type Parameters

| Type Parameter                    |
| --------------------------------- |
| <a id="type-parameter-t"></a> `T` |

## Remarks

只有五件事有 empty 语义：`status()` 无未提交变更、`diff()` 无可展示改动、
`listCommits()` 无历史、`commitChanges()` 无变更单元（基线节点）、`restoreSession()`
无未结束会话。判据分别是 [isWorkingTreeStatusEmpty](/api/rxio-plugin-working-tree/functions/isWorkingTreeStatusEmpty.md)、[isWorkingTreeDiffEmpty](/api/rxio-plugin-working-tree/functions/isWorkingTreeDiffEmpty.md)、
[isCommitLogPageEmpty](/api/rxio-plugin-working-tree/functions/isCommitLogPageEmpty.md)、`isCommitChangeSetPageEmpty()`、
[isWorkingTreeRestoreSessionEmpty](/api/rxio-plugin-working-tree/functions/isWorkingTreeRestoreSessionEmpty.md)。
