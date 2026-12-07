# SyncFailure

Defined in: [rxio/src/sync-contract/VersionManager.interface.ts:38](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/sync-contract/VersionManager.interface.ts#L38)

单个仓库的同步失败记录

## Properties

### error \{#error\}

```ts
error: Error;
```

Defined in: [rxio/src/sync-contract/VersionManager.interface.ts:47](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/sync-contract/VersionManager.interface.ts#L47)

失败的根因（嵌套的 `RxDBPartialSyncError` 已解包）

---

### repository? \{#repository\}

```ts
repository?: RepositoryIdentifier;
```

Defined in: [rxio/src/sync-contract/VersionManager.interface.ts:42](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/sync-contract/VersionManager.interface.ts#L42)

失败的仓库标识（仓库级聚合场景下始终存在）
