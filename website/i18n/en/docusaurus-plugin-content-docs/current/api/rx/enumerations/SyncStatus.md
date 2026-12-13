# SyncStatus

Defined in: [packages/rx/src/repository/repository.interface.ts:83](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/repository/repository.interface.ts#L83)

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

Defined in: [packages/rx/src/repository/repository.interface.ts:97](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/repository/repository.interface.ts#L97)

从未同步

---

### Synced \{#synced\}

```ts
Synced: 'Synced';
```

Defined in: [packages/rx/src/repository/repository.interface.ts:87](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/repository/repository.interface.ts#L87)

已同步

---

### Syncing \{#syncing\}

```ts
Syncing: 'Syncing';
```

Defined in: [packages/rx/src/repository/repository.interface.ts:92](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/repository/repository.interface.ts#L92)

同步中
