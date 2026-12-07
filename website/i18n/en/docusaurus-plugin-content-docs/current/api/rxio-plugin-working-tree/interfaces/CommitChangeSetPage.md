# CommitChangeSetPage

Defined in: [rxio-plugin-working-tree/src/commit/commit-changes.ts:18](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/commit/commit-changes.ts#L18)

commitChanges 返回的一页：一个 commit 的全部变更单元，按写入顺序。

## Properties

### commitId \{#commitid\}

```ts
readonly commitId: string;
```

Defined in: [rxio-plugin-working-tree/src/commit/commit-changes.ts:20](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/commit/commit-changes.ts#L20)

读的是哪个 commit；与入参逐字相同

---

### entries \{#entries\}

```ts
readonly entries: readonly CommitChangeUnitContent[];
```

Defined in: [rxio-plugin-working-tree/src/commit/commit-changes.ts:22](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/commit/commit-changes.ts#L22)

该 commit 的变更单元；按 `sequence` 升序，已过 codec 解码
