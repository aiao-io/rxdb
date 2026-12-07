# CommitOptions

Defined in: [rxio-plugin-working-tree/src/working-tree/commit-command.ts:59](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/working-tree/commit-command.ts#L59)

一次 `commit()` 的入参（contracts/core-api.md §4）。

## Remarks

**`authorId` 与 `operationId` 都是必填。** 作者可选的话，一条历史里会同时存在
有作者与无作者的 commit，而后者在多设备场景里永远说不清是谁提交的；操作 id 可选的话，
幂等键只能由内容合成，于是「同样内容的两次提交」会被判成同一次（见
`commit/commit-idempotency.ts`）。

**没有 selection 入参**——这是 v1 硬裁决 1，不是签名未完成（FR-041）。

## Extends

- [`WorkingTreeCredentials`](/api/rxio-plugin-working-tree/interfaces/WorkingTreeCredentials.md)

## Properties

### authorId \{#authorid\}

```ts
readonly authorId: string;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/commit-command.ts:61](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/working-tree/commit-command.ts#L61)

提交作者；落进不可变历史的 `Commit.author`

---

### expectedBranch \{#expectedbranch\}

```ts
readonly expectedBranch: ActiveBranchToken;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/commit-conflict.ts:80](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/working-tree/commit-conflict.ts#L80)

捕获时的 active 分支身份

#### Inherited from

[`WorkingTreeCredentials`](/api/rxio-plugin-working-tree/interfaces/WorkingTreeCredentials.md).[`expectedBranch`](/api/rxio-plugin-working-tree/interfaces/WorkingTreeCredentials.md#expectedbranch)

---

### expectedHeadRevision \{#expectedheadrevision\}

```ts
readonly expectedHeadRevision: number;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/commit-conflict.ts:83](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/working-tree/commit-conflict.ts#L83)

捕获时的 HEAD 推进 revision

#### Inherited from

[`WorkingTreeCredentials`](/api/rxio-plugin-working-tree/interfaces/WorkingTreeCredentials.md).[`expectedHeadRevision`](/api/rxio-plugin-working-tree/interfaces/WorkingTreeCredentials.md#expectedheadrevision)

---

### expectedWorkingTreeRevision \{#expectedworkingtreerevision\}

```ts
readonly expectedWorkingTreeRevision: number;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/commit-conflict.ts:86](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/working-tree/commit-conflict.ts#L86)

捕获时的工作树 revision

#### Inherited from

[`WorkingTreeCredentials`](/api/rxio-plugin-working-tree/interfaces/WorkingTreeCredentials.md).[`expectedWorkingTreeRevision`](/api/rxio-plugin-working-tree/interfaces/WorkingTreeCredentials.md#expectedworkingtreerevision)

---

### operationId \{#operationid\}

```ts
readonly operationId: string;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/commit-command.ts:64](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/working-tree/commit-command.ts#L64)

调用方的操作 id；同一次逻辑提交的重试必须带同一个值
