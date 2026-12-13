# BulkSyncResult

Defined in: [packages/rx-plugin-sync/src/bulk-sync.ts:82](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-sync/src/bulk-sync.ts#L82)

批量同步结果

## Properties

### durationMs \{#durationms\}

```ts
durationMs: number;
```

Defined in: [packages/rx-plugin-sync/src/bulk-sync.ts:110](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-sync/src/bulk-sync.ts#L110)

总耗时（毫秒）

---

### failed \{#failed\}

```ts
failed: number;
```

Defined in: [packages/rx-plugin-sync/src/bulk-sync.ts:91](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-sync/src/bulk-sync.ts#L91)

失败的仓库数量

---

### results \{#results\}

```ts
results: object[];
```

Defined in: [packages/rx-plugin-sync/src/bulk-sync.ts:100](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-sync/src/bulk-sync.ts#L100)

每个仓库的详细结果

#### error?

```ts
error?: Error;
```

#### repository

```ts
repository: RepositoryIdentifier;
```

#### result?

```ts
result?: SyncRepositoryResult;
```

#### success

```ts
success: boolean;
```

#### Remarks

点名（或枚举出）的仓库按顺序在前。`'push'` 在 `includeRelated`（默认）时连同它们所在的连通分量一起推，
带进来的关联仓各占一条、排在后面；按同步类型或开关跳过的关联仓不列出。

---

### succeeded \{#succeeded\}

```ts
succeeded: number;
```

Defined in: [packages/rx-plugin-sync/src/bulk-sync.ts:86](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-sync/src/bulk-sync.ts#L86)

成功的仓库数量
