# WorkingTreeCreateBranchFromCommitResult

```ts
type WorkingTreeCreateBranchFromCommitResult =
  | {
      branch: RxDBBranch;
      ok: true;
    }
  | {
      ok: false;
      reason: WorkingTreeBranchFromCommitRejection;
    };
```

Defined in: [rxio-plugin-working-tree/src/working-tree/branch-from-commit.ts:55](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/branch-from-commit.ts#L55)

[WorkingTreeManager.createBranchFromCommit](/api/rxio-plugin-working-tree/classes/WorkingTreeManager.md#createbranchfromcommit) 的结果

## Union Members

### Type Literal

```ts
{
  branch: RxDBBranch;
  ok: true;
}
```

#### branch

```ts
readonly branch: RxDBBranch;
```

刚建好的分支；没有切过去

#### ok

```ts
readonly ok: true;
```

判别位：建好了

---

### Type Literal

```ts
{
  ok: false;
  reason: WorkingTreeBranchFromCommitRejection;
}
```

#### ok

```ts
readonly ok: false;
```

判别位：没建，一行都没写

#### reason

```ts
readonly reason: WorkingTreeBranchFromCommitRejection;
```

没建的成因
