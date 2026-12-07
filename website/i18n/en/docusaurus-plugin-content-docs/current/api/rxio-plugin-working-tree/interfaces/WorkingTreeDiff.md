# WorkingTreeDiff

Defined in: [rxio-plugin-working-tree/src/working-tree/diff.ts:115](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/working-tree/diff.ts#L115)

一次 `diff()` 的全部回答（contracts/core-api.md §3）。

## Properties

### baseHeadCommitId \{#baseheadcommitid\}

```ts
readonly baseHeadCommitId: string | null;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/diff.ts:120](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/working-tree/diff.ts#L120)

比较的左端：工作树基于的那个 commit；分支还没有任何提交时为 `null`

---

### branchId \{#branchid\}

```ts
readonly branchId: string;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/diff.ts:117](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/working-tree/diff.ts#L117)

摊开的是哪条分支

---

### entries \{#entries\}

```ts
readonly entries: readonly WorkingTreeDiffEntry[];
```

Defined in: [rxio-plugin-working-tree/src/working-tree/diff.ts:129](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/working-tree/diff.ts#L129)

实体粒度的行；事务粒度下恒为空数组

---

### granularity \{#granularity\}

```ts
readonly granularity: WorkingTreeDiffGranularity;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/diff.ts:126](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/working-tree/diff.ts#L126)

本次实际使用的粒度

---

### nextCursor \{#nextcursor\}

```ts
readonly nextCursor: string | null;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/diff.ts:135](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/working-tree/diff.ts#L135)

续读游标；本页已到末尾时为 `null`

---

### transactions \{#transactions\}

```ts
readonly transactions: readonly WorkingTreeDiffTransaction[];
```

Defined in: [rxio-plugin-working-tree/src/working-tree/diff.ts:132](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/working-tree/diff.ts#L132)

事务粒度的组；实体粒度下恒为空数组

---

### workingTreeRevision \{#workingtreerevision\}

```ts
readonly workingTreeRevision: number;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/diff.ts:123](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/working-tree/diff.ts#L123)

比较的右端：当前工作树 revision
