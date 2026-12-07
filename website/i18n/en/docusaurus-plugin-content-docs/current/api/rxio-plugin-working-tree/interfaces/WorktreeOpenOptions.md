# WorktreeOpenOptions

Defined in: [rxio-plugin-working-tree/src/checkout/worktree-manager.ts:77](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/checkout/worktree-manager.ts#L77)

[WorktreeManager.open](/api/rxio-plugin-working-tree/classes/WorktreeManager.md#open) 的选项。

## Properties

### owner? \{#owner\}

```ts
readonly owner?: WorktreeOwner;
```

Defined in: [rxio-plugin-working-tree/src/checkout/worktree-manager.ts:85](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/checkout/worktree-manager.ts#L85)

归属，缺省 `session`。

#### Remarks

`session`：打开它的标签页（或 Node 进程）一结束，任何一处的 `prune()` 都能回收它。
`persistent`：刷新之后仍在登记里，用 [WorktreeManager.attach](/api/rxio-plugin-working-tree/classes/WorktreeManager.md#attach) 再打开；不用了显式 `close()`。
