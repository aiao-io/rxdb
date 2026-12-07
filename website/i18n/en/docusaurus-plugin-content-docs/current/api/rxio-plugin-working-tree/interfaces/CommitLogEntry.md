# CommitLogEntry

Defined in: [rxio-plugin-working-tree/src/commit/commit-log.ts:60](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/commit/commit-log.ts#L60)

历史里的一个提交节点。

## Remarks

字段是 `Commit` 实体列的**一个子集**：`operationId` 与 `contentFingerprint` 被刻意
挡在外面（见本文件头）。`id` 改叫 `commitId`、`author` 改叫 `authorId`，与
CommitResult.commitId 和 [CommitOptions.authorId](/api/rxio-plugin-working-tree/interfaces/CommitOptions.md#authorid) 对齐——同一个概念在
公开面上只该有一个名字。

## Properties

### authorId \{#authorid\}

```ts
readonly authorId: string | null;
```

Defined in: [rxio-plugin-working-tree/src/commit/commit-log.ts:77](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/commit/commit-log.ts#L77)

提交者；未记录时为 `null`

---

### changeSetCount \{#changesetcount\}

```ts
readonly changeSetCount: number;
```

Defined in: [rxio-plugin-working-tree/src/commit/commit-log.ts:83](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/commit/commit-log.ts#L83)

本次提交的变更单元数

---

### commitId \{#commitid\}

```ts
readonly commitId: string;
```

Defined in: [rxio-plugin-working-tree/src/commit/commit-log.ts:62](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/commit/commit-log.ts#L62)

提交 id

---

### createdAt \{#createdat\}

```ts
readonly createdAt: Date;
```

Defined in: [rxio-plugin-working-tree/src/commit/commit-log.ts:80](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/commit/commit-log.ts#L80)

数据库时间

---

### firstParentId \{#firstparentid\}

```ts
readonly firstParentId: string | null;
```

Defined in: [rxio-plugin-working-tree/src/commit/commit-log.ts:68](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/commit/commit-log.ts#L68)

第一父；根节点为 `null`

---

### kind \{#kind\}

```ts
readonly kind: CommitKind;
```

Defined in: [rxio-plugin-working-tree/src/commit/commit-log.ts:71](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/commit/commit-log.ts#L71)

提交种类；`baseline` / `branch_baseline` 是系统根节点，不是用户提交

---

### message \{#message\}

```ts
readonly message: string;
```

Defined in: [rxio-plugin-working-tree/src/commit/commit-log.ts:74](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/commit/commit-log.ts#L74)

提交消息

---

### parentIds \{#parentids\}

```ts
readonly parentIds: readonly string[];
```

Defined in: [rxio-plugin-working-tree/src/commit/commit-log.ts:65](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/commit/commit-log.ts#L65)

全部父节点，顺序即写入顺序；根节点是空数组，merge 有多个
