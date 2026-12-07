# BranchComparison

Defined in: [rxio-plugin-history/src/branch-compare.ts:68](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-history/src/branch-compare.ts#L68)

`VersionManager.compareBranches()` 的回答。

## Properties

### entries \{#entries\}

```ts
readonly entries: readonly BranchDiffEntry[];
```

Defined in: [rxio-plugin-history/src/branch-compare.ts:76](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-history/src/branch-compare.ts#L76)

有差异的实体，按 `namespace:entity:entityId` 排序；两侧一样时为空数组

---

### fromBranchId \{#frombranchid\}

```ts
readonly fromBranchId: string;
```

Defined in: [rxio-plugin-history/src/branch-compare.ts:70](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-history/src/branch-compare.ts#L70)

起点分支

---

### toBranchId \{#tobranchid\}

```ts
readonly toBranchId: string;
```

Defined in: [rxio-plugin-history/src/branch-compare.ts:73](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-history/src/branch-compare.ts#L73)

终点分支
