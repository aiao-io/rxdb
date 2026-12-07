# SyncStatus

Defined in: [rxio/src/repository/repository.interface.ts:73](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/repository/repository.interface.ts#L73)

同步状态枚举

- `Synced`：水位线已对齐或本地无未推送变更；
- `Syncing`：正在执行 `pull()` / `push()` 调用；
- `Never`：自上次初始化以来从未发起过同步。

由 getRepositorySyncStatus 计算，
供 UI 展示"数据是不是最新"。

## Enumeration Members

### Never \{#never\}

```ts
Never: 'Never';
```

Defined in: [rxio/src/repository/repository.interface.ts:87](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/repository/repository.interface.ts#L87)

从未同步

---

### Synced \{#synced\}

```ts
Synced: 'Synced';
```

Defined in: [rxio/src/repository/repository.interface.ts:77](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/repository/repository.interface.ts#L77)

已同步

---

### Syncing \{#syncing\}

```ts
Syncing: 'Syncing';
```

Defined in: [rxio/src/repository/repository.interface.ts:82](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/repository/repository.interface.ts#L82)

同步中
