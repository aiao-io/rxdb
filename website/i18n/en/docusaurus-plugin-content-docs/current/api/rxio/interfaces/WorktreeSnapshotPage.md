# WorktreeSnapshotPage

Defined in: [rxio/src/worktree-snapshot.interface.ts:24](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/worktree-snapshot.interface.ts#L24)

一页存储形态的行。

## Properties

### count \{#count\}

```ts
readonly count: number;
```

Defined in: [rxio/src/worktree-snapshot.interface.ts:28](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/worktree-snapshot.interface.ts#L28)

本页行数

---

### next \{#next\}

```ts
readonly next:
  | WorktreeSnapshotCursor
  | null;
```

Defined in: [rxio/src/worktree-snapshot.interface.ts:30](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/worktree-snapshot.interface.ts#L30)

下一页从哪接着读；`null` 即这张表已读完

---

### rows \{#rows\}

```ts
readonly rows: unknown;
```

Defined in: [rxio/src/worktree-snapshot.interface.ts:26](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/worktree-snapshot.interface.ts#L26)

本页的行；形状只有读出它的那种适配器认得
