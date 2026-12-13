# WorkingTreeExpectedBranch

Defined in: [packages/rx/src/capture/write-preconditions.ts:24](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/capture/write-preconditions.ts#L24)

调用方预期写入落在的分支

## Remarks

与插件的 `ExpectedActiveBranch` 同形（那一侧的类型可直接赋值过来）。两个字段缺一不可：
只比分支标识的话，甲 → 乙 → 甲之后标识又「对上了」，而中间那条分支已经接过写入。
`branchId` 为 `null` 表示调用方只断言激活次数，不对分支表态。

## Properties

### activationRevision \{#activationrevision\}

```ts
readonly activationRevision: number;
```

Defined in: [packages/rx/src/capture/write-preconditions.ts:29](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/capture/write-preconditions.ts#L29)

调用方读出数据时的激活次数；每次切换分支 +1

---

### branchId \{#branchid\}

```ts
readonly branchId: string | null;
```

Defined in: [packages/rx/src/capture/write-preconditions.ts:26](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/capture/write-preconditions.ts#L26)

调用方读出数据时所在的分支；`null` = 只断言激活次数
