# SyncFailure

Defined in: [packages/rx/src/sync-contract/VersionManager.interface.ts:38](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/sync-contract/VersionManager.interface.ts#L38)

单个仓库的同步失败记录

## Properties

### error \{#error\}

```ts
error: Error;
```

Defined in: [packages/rx/src/sync-contract/VersionManager.interface.ts:47](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/sync-contract/VersionManager.interface.ts#L47)

失败的根因（嵌套的 `AiaoRxPartialSyncError` 已解包）

---

### repository? \{#repository\}

```ts
repository?: RepositoryIdentifier;
```

Defined in: [packages/rx/src/sync-contract/VersionManager.interface.ts:42](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/sync-contract/VersionManager.interface.ts#L42)

失败的仓库标识（仓库级聚合场景下始终存在）
