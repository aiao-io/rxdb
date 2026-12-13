# WorktreeSnapshotCursor

```ts
type WorktreeSnapshotCursor = string | number;
```

Defined in: [packages/rx/src/worktree-snapshot.interface.ts:21](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/worktree-snapshot.interface.ts#L21)

分页游标：上一页最后一行的位置。

## Remarks

形状由后端定（SQLite 系是 rowid，PGlite 是主键），调用方只把它原样传回去。
