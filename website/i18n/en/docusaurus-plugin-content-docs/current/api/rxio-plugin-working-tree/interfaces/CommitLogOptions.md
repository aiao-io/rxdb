# CommitLogOptions

Defined in: [rxio-plugin-working-tree/src/commit/commit-log.ts:37](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/commit/commit-log.ts#L37)

一次 `listCommits()` 的入参（contracts/core-api.md §5）。

## Remarks

**全部可选，且没有 `branchId`**：见本文件头。四个字段与 `list-commits.ts` 的
`ListCommitsOptions` 逐字对应，少的那一个正是 `branchId`。

## Properties

### entity? \{#entity\}

```ts
readonly entity?: string;
```

Defined in: [rxio-plugin-working-tree/src/commit/commit-log.ts:48](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/commit/commit-log.ts#L48)

只要动过这个实体的提交

---

### limit? \{#limit\}

```ts
readonly limit?: number;
```

Defined in: [rxio-plugin-working-tree/src/commit/commit-log.ts:39](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/commit/commit-log.ts#L39)

从 HEAD 端起最多返回多少条；不给则返回整条可达历史

---

### since? \{#since\}

```ts
readonly since?: Date;
```

Defined in: [rxio-plugin-working-tree/src/commit/commit-log.ts:42](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/commit/commit-log.ts#L42)

只要数据库时间 ≥ 它的提交

---

### until? \{#until\}

```ts
readonly until?: Date;
```

Defined in: [rxio-plugin-working-tree/src/commit/commit-log.ts:45](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/commit/commit-log.ts#L45)

只要数据库时间 ≤ 它的提交
