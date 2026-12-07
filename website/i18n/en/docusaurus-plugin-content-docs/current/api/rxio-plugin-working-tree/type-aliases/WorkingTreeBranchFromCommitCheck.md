# WorkingTreeBranchFromCommitCheck

```ts
type WorkingTreeBranchFromCommitCheck =
  | {
      ok: true;
    }
  | {
      ok: false;
      reason: WorkingTreeBranchFromCommitRejection;
    };
```

Defined in: [rxio-plugin-working-tree/src/working-tree/branch-from-commit.ts:38](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/working-tree/branch-from-commit.ts#L38)

[WorkingTreeManager.checkBranchFromCommit](/api/rxio-plugin-working-tree/classes/WorkingTreeManager.md#checkbranchfromcommit) 的结果

## Union Members

### Type Literal

```ts
{
  ok: true;
}
```

#### ok

```ts
readonly ok: true;
```

判别位：能拿来建分支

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

判别位：不能拿来建分支

#### reason

```ts
readonly reason: WorkingTreeBranchFromCommitRejection;
```

不能建的成因
