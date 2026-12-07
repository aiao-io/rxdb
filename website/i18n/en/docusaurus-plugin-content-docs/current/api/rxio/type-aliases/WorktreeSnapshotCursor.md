# WorktreeSnapshotCursor

```ts
type WorktreeSnapshotCursor = string | number;
```

Defined in: [rxio/src/worktree-snapshot.interface.ts:21](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/worktree-snapshot.interface.ts#L21)

分页游标：上一页最后一行的位置。

## Remarks

形状由后端定（SQLite 系是 rowid，PGlite 是主键），调用方只把它原样传回去。
