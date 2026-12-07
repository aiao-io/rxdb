# NewBranchRowInput

Defined in: [rxio-plugin-history/src/create-branch.ts:15](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-history/src/create-branch.ts#L15)

[write\_new\_branch](/api/rxio-plugin-history/functions/write_new_branch.md) 的入参：一条新分支在树上的位置，以及可选的点名提交。

## Properties

### branchId \{#branchid\}

```ts
readonly branchId: string;
```

Defined in: [rxio-plugin-history/src/create-branch.ts:17](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-history/src/create-branch.ts#L17)

新分支的 id；调用方已经确认它可用、本地不存在

---

### fromChangeId \{#fromchangeid\}

```ts
readonly fromChangeId: number | null;
```

Defined in: [rxio-plugin-history/src/create-branch.ts:21](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-history/src/create-branch.ts#L21)

分叉点：父分支上的一条变更 id；`null` 是停在父分支自己的分叉点上

---

### fromCommitId? \{#fromcommitid\}

```ts
readonly fromCommitId?: string;
```

Defined in: [rxio-plugin-history/src/create-branch.ts:23](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-history/src/create-branch.ts#L23)

点名的源提交，原样交给贡献方（见 `RxDBBranchCreationContext.fromCommitId`）

---

### parentId \{#parentid\}

```ts
readonly parentId: string;
```

Defined in: [rxio-plugin-history/src/create-branch.ts:19](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-history/src/create-branch.ts#L19)

父分支 id；调用方已经确认它在本事务里存在
