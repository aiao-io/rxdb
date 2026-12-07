# WorktreeCommitViewPlan

Defined in: [rxio-plugin-working-tree/src/checkout/worktree-commit-view.ts:30](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/checkout/worktree-commit-view.ts#L30)

提交视图打得开时，往回推要走的路。

## Properties

### branchId \{#branchid\}

```ts
readonly branchId: string;
```

Defined in: [rxio-plugin-working-tree/src/checkout/worktree-commit-view.ts:32](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/checkout/worktree-commit-view.ts#L32)

当前 active 分支

---

### path \{#path\}

```ts
readonly path: readonly string[];
```

Defined in: [rxio-plugin-working-tree/src/checkout/worktree-commit-view.ts:34](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/checkout/worktree-commit-view.ts#L34)

要反向应用的提交，按重放顺序（HEAD 在前），不含目标提交自身
