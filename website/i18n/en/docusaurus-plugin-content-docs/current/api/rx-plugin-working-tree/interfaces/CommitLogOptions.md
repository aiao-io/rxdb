# CommitLogOptions

Defined in: [packages/rx-plugin-working-tree/src/commit/commit-log.ts:41](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-working-tree/src/commit/commit-log.ts#L41)

一次 `listCommits()` 的入参（contracts/core-api.md §5）。

## Remarks

**全部可选，且没有 `branchId`**：见本文件头。四个字段与 `list-commits.ts` 的
`ListCommitsOptions` 逐字对应，少的那一个正是 `branchId`。

## Properties

### entity? \{#entity\}

```ts
readonly entity?: string;
```

Defined in: [packages/rx-plugin-working-tree/src/commit/commit-log.ts:52](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-working-tree/src/commit/commit-log.ts#L52)

只要动过这个实体的提交

---

### limit? \{#limit\}

```ts
readonly limit?: number;
```

Defined in: [packages/rx-plugin-working-tree/src/commit/commit-log.ts:43](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-working-tree/src/commit/commit-log.ts#L43)

从 HEAD 端起最多返回多少条；不给则返回整条可达历史

---

### since? \{#since\}

```ts
readonly since?: Date;
```

Defined in: [packages/rx-plugin-working-tree/src/commit/commit-log.ts:46](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-working-tree/src/commit/commit-log.ts#L46)

只要数据库时间 ≥ 它的提交

---

### until? \{#until\}

```ts
readonly until?: Date;
```

Defined in: [packages/rx-plugin-working-tree/src/commit/commit-log.ts:49](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-working-tree/src/commit/commit-log.ts#L49)

只要数据库时间 ≤ 它的提交
