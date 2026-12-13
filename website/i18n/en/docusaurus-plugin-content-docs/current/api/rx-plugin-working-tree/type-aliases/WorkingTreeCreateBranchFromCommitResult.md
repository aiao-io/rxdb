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

Defined in: [rx-plugin-working-tree/src/working-tree/branch-from-commit.ts:55](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-working-tree/src/working-tree/branch-from-commit.ts#L55)

[WorkingTreeManager.createBranchFromCommit](/api/rx-plugin-working-tree/classes/WorkingTreeManager.md#createbranchfromcommit) 的结果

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
