# SyncFailure

Defined in: [rx/src/sync-contract/VersionManager.interface.ts:38](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx/src/sync-contract/VersionManager.interface.ts#L38)

单个仓库的同步失败记录

## Properties

### error \{#error\}

```ts
error: Error;
```

Defined in: [rx/src/sync-contract/VersionManager.interface.ts:47](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx/src/sync-contract/VersionManager.interface.ts#L47)

失败的根因（嵌套的 `RxDBPartialSyncError` 已解包）

---

### repository? \{#repository\}

```ts
repository?: RepositoryIdentifier;
```

Defined in: [rx/src/sync-contract/VersionManager.interface.ts:42](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx/src/sync-contract/VersionManager.interface.ts#L42)

失败的仓库标识（仓库级聚合场景下始终存在）
