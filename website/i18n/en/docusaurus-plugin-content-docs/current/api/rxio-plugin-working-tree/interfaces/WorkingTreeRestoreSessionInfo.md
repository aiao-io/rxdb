# WorkingTreeRestoreSessionInfo

Defined in: [rxio-plugin-working-tree/src/working-tree/restore-command.ts:443](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/working-tree/restore-command.ts#L443)

当前分支那个尚未结束的恢复会话（contracts/core-api.md §5）。

## Remarks

恰好四个字段，**不带那两个 revision**。它们是 `status()` 判 `restoring` / `conflicted` 的内部依据，
交出去只会多一种算法：调用方拿两个数自己比一遍，而那份比较与 `status.ts` 的那份迟早分岔。
要知道会话还成不成立就读 `status()`，那里的 `restoring` / `conflicted` 是同一份判定的唯一出口。

## Properties

### branchId \{#branchid\}

```ts
readonly branchId: string;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/restore-command.ts:447](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/working-tree/restore-command.ts#L447)

会话所属分支

---

### id \{#id\}

```ts
readonly id: string;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/restore-command.ts:445](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/working-tree/restore-command.ts#L445)

会话行主键

---

### status \{#status\}

```ts
readonly status: WorkingTreeRestoreSessionStatus;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/restore-command.ts:451](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/working-tree/restore-command.ts#L451)

会话状态

---

### targetCommitId \{#targetcommitid\}

```ts
readonly targetCommitId: string;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/restore-command.ts:449](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/working-tree/restore-command.ts#L449)

这次恢复的来源 commit
