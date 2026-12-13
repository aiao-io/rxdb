# SyncRepositoryResult

Defined in: [packages/rx/src/sync-contract/VersionManager.interface.ts:637](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/sync-contract/VersionManager.interface.ts#L637)

同步仓库结果

## Extends

- [`SyncProgress`](/api/rx/interfaces/SyncProgress.md)

## Properties

### historyInvalidated \{#historyinvalidated\}

```ts
historyInvalidated: boolean;
```

Defined in: [packages/rx/src/sync-contract/VersionManager.interface.ts:32](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/sync-contract/VersionManager.interface.ts#L32)

是否有远端变更改写了本地实体数据

为 true 表示 undo/redo 的历史边界已经失效，必须清空撤销历史。

#### Inherited from

[`SyncProgress`](/api/rx/interfaces/SyncProgress.md).[`historyInvalidated`](/api/rx/interfaces/SyncProgress.md#historyinvalidated)

---

### persistedProgress \{#persistedprogress\}

```ts
persistedProgress: boolean;
```

Defined in: [packages/rx/src/sync-contract/VersionManager.interface.ts:25](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/sync-contract/VersionManager.interface.ts#L25)

是否已有写入落库（水位线推进 / `remoteId` 回填 / 变更应用，任意一项）

为 true 表示本次同步的部分成果**不会**被回滚，重试要从当前水位线继续。

#### Inherited from

[`SyncProgress`](/api/rx/interfaces/SyncProgress.md).[`persistedProgress`](/api/rx/interfaces/SyncProgress.md#persistedprogress)

---

### pullResult \{#pullresult\}

```ts
pullResult: PullRepositoryResult;
```

Defined in: [packages/rx/src/sync-contract/VersionManager.interface.ts:641](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/sync-contract/VersionManager.interface.ts#L641)

拉取结果

---

### pushResult \{#pushresult\}

```ts
pushResult: PushRepositoryResult;
```

Defined in: [packages/rx/src/sync-contract/VersionManager.interface.ts:646](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/sync-contract/VersionManager.interface.ts#L646)

推送结果
