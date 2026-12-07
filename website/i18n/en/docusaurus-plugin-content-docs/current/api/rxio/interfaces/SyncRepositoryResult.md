# SyncRepositoryResult

Defined in: [rxio/src/sync-contract/VersionManager.interface.ts:637](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/sync-contract/VersionManager.interface.ts#L637)

同步仓库结果

## Extends

- [`SyncProgress`](/api/rxio/interfaces/SyncProgress.md)

## Properties

### historyInvalidated \{#historyinvalidated\}

```ts
historyInvalidated: boolean;
```

Defined in: [rxio/src/sync-contract/VersionManager.interface.ts:32](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/sync-contract/VersionManager.interface.ts#L32)

是否有远端变更改写了本地实体数据

为 true 表示 undo/redo 的历史边界已经失效，必须清空撤销历史。

#### Inherited from

[`SyncProgress`](/api/rxio/interfaces/SyncProgress.md).[`historyInvalidated`](/api/rxio/interfaces/SyncProgress.md#historyinvalidated)

---

### persistedProgress \{#persistedprogress\}

```ts
persistedProgress: boolean;
```

Defined in: [rxio/src/sync-contract/VersionManager.interface.ts:25](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/sync-contract/VersionManager.interface.ts#L25)

是否已有写入落库（水位线推进 / `remoteId` 回填 / 变更应用，任意一项）

为 true 表示本次同步的部分成果**不会**被回滚，重试要从当前水位线继续。

#### Inherited from

[`SyncProgress`](/api/rxio/interfaces/SyncProgress.md).[`persistedProgress`](/api/rxio/interfaces/SyncProgress.md#persistedprogress)

---

### pullResult \{#pullresult\}

```ts
pullResult: PullRepositoryResult;
```

Defined in: [rxio/src/sync-contract/VersionManager.interface.ts:641](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/sync-contract/VersionManager.interface.ts#L641)

拉取结果

---

### pushResult \{#pushresult\}

```ts
pushResult: PushRepositoryResult;
```

Defined in: [rxio/src/sync-contract/VersionManager.interface.ts:646](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/sync-contract/VersionManager.interface.ts#L646)

推送结果
