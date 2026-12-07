# MergeBranchOptions

Defined in: [rxio/src/sync-contract/VersionManager.interface.ts:660](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/sync-contract/VersionManager.interface.ts#L660)

分支合并选项

## Properties

### deleteSource? \{#deletesource\}

```ts
deleteSource?: boolean;
```

Defined in: [rxio/src/sync-contract/VersionManager.interface.ts:671](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/sync-contract/VersionManager.interface.ts#L671)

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

Defined in: [rxio/src/sync-contract/VersionManager.interface.ts:665](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/sync-contract/VersionManager.interface.ts#L665)

合并策略

#### Default

```ts
'squash';
```
