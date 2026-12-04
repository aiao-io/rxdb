# MergeBranchOptions

Defined in: [rx/src/sync-contract/VersionManager.interface.ts:660](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/src/sync-contract/VersionManager.interface.ts#L660)

分支合并选项

## Properties

### deleteSource? \{#deletesource\}

```ts
deleteSource?: boolean;
```

Defined in: [rx/src/sync-contract/VersionManager.interface.ts:671](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/src/sync-contract/VersionManager.interface.ts#L671)

合并后是否删除源分支

#### Default

```ts
false;
```

---

### strategy? \{#strategy\}

```ts
strategy?: MergeStrategy;
```

Defined in: [rx/src/sync-contract/VersionManager.interface.ts:665](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/src/sync-contract/VersionManager.interface.ts#L665)

合并策略

#### Default

```ts
'squash';
```
