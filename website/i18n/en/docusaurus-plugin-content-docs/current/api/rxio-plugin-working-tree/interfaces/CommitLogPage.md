# CommitLogPage

Defined in: [rxio-plugin-working-tree/src/commit/commit-log.ts:94](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/commit/commit-log.ts#L94)

一次 `listCommits()` 的结果。

## Remarks

`entries` 为空是**有语义的空**（这个分支还没有历史），因此它是三端 empty 状态的两个
来源之一（tri-framework-api.md §4）。刚跑完 `0004`、一次都没提交过的库就是这个状态，
不是错误。

## Properties

### branchId \{#branchid\}

```ts
readonly branchId: string;
```

Defined in: [rxio-plugin-working-tree/src/commit/commit-log.ts:96](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/commit/commit-log.ts#L96)

这一页读的是哪个分支；恒为读取时刻的 active 分支

---

### entries \{#entries\}

```ts
readonly entries: readonly CommitLogEntry[];
```

Defined in: [rxio-plugin-working-tree/src/commit/commit-log.ts:102](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/commit/commit-log.ts#L102)

提交节点，最新在前

---

### headCommitId \{#headcommitid\}

```ts
readonly headCommitId: string | null;
```

Defined in: [rxio-plugin-working-tree/src/commit/commit-log.ts:99](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/commit/commit-log.ts#L99)

该分支当前的 HEAD；一次都没提交过时为 `null`
