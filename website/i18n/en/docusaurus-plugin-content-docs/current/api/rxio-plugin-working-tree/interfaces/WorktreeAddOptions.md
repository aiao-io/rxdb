# WorktreeAddOptions

Defined in: [rxio-plugin-working-tree/src/checkout/worktree-manager.ts:89](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/checkout/worktree-manager.ts#L89)

[WorktreeManager.add](/api/rxio-plugin-working-tree/classes/WorktreeManager.md#add) 的选项。

## Properties

### name? \{#name\}

```ts
readonly name?: string;
```

Defined in: [rxio-plugin-working-tree/src/checkout/worktree-manager.ts:91](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/checkout/worktree-manager.ts#L91)

名字（GitHub Desktop 的 Worktree name），缺省用分支 id

---

### owner? \{#owner\}

```ts
readonly owner?: WorktreeOwner;
```

Defined in: [rxio-plugin-working-tree/src/checkout/worktree-manager.ts:99](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/checkout/worktree-manager.ts#L99)

归属，缺省 `persistent`。

#### Remarks

`persistent`：与 git、GitHub Desktop 一致，重启之后还在，分支一直被占到 [WorktreeManager.remove](/api/rxio-plugin-working-tree/classes/WorktreeManager.md#remove)。
`session`：认领它的标签页（或 Node 进程）一结束，任何一处的 `prune()` 都能回收它；未提交的改动留在分支上。
