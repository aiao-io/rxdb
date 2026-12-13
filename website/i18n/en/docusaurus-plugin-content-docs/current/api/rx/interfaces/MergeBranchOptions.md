# MergeBranchOptions

Defined in: [packages/rx/src/sync-contract/VersionManager.interface.ts:660](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/sync-contract/VersionManager.interface.ts#L660)

分支合并选项

## Properties

### deleteSource? \{#deletesource\}

```ts
deleteSource?: boolean;
```

Defined in: [packages/rx/src/sync-contract/VersionManager.interface.ts:671](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/sync-contract/VersionManager.interface.ts#L671)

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

Defined in: [packages/rx/src/sync-contract/VersionManager.interface.ts:665](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/sync-contract/VersionManager.interface.ts#L665)

合并策略

#### Default

```ts
'squash';
```
