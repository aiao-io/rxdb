# WorktreeSnapshotCursor

```ts
type WorktreeSnapshotCursor = string | number;
```

Defined in: [rxio/src/worktree-snapshot.interface.ts:21](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/worktree-snapshot.interface.ts#L21)

分页游标：上一页最后一行的位置。

## Remarks

形状由后端定（SQLite 系是 rowid，PGlite 是主键），调用方只把它原样传回去。
