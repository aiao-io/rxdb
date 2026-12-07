# WorkingTreeBranchFromCommitRejection

```ts
type WorkingTreeBranchFromCommitRejection = 'unreachable_target' | 'fork_point_unknown' | 'history_rewritten';
```

Defined in: [rxio-plugin-working-tree/src/working-tree/branch-from-commit.ts:31](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/branch-from-commit.ts#L31)

一个提交不能拿来建分支的成因

## Remarks

- `unreachable_target`：不在当前分支 HEAD 的可达父链上，与 restore 同名同义；
- `fork_point_unknown`：这个提交没有记下分叉点——分叉点表出现之前的提交，或 metadata-only 分支首次物化写下的基线；
- `history_rewritten`：提交之后有过撤销或重做，改动了新分支要继承的那段变更日志，切过去读到的已经不是那次提交时的数据。
