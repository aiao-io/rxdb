# WorktreeSnapshotPage

Defined in: [packages/rx/src/worktree-snapshot.interface.ts:24](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/worktree-snapshot.interface.ts#L24)

一页存储形态的行。

## Properties

### count \{#count\}

```ts
readonly count: number;
```

Defined in: [packages/rx/src/worktree-snapshot.interface.ts:28](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/worktree-snapshot.interface.ts#L28)

本页行数

---

### next \{#next\}

```ts
readonly next:
  | WorktreeSnapshotCursor
  | null;
```

Defined in: [packages/rx/src/worktree-snapshot.interface.ts:30](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/worktree-snapshot.interface.ts#L30)

下一页从哪接着读；`null` 即这张表已读完

---

### rows \{#rows\}

```ts
readonly rows: unknown;
```

Defined in: [packages/rx/src/worktree-snapshot.interface.ts:26](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/worktree-snapshot.interface.ts#L26)

本页的行；形状只有读出它的那种适配器认得
