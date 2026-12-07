# CleanupExpiredResult

Defined in: [rxio-plugin-sync/src/cleanup-expired.ts:55](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-sync/src/cleanup-expired.ts#L55)

过期数据清理结果

## Properties

### removed \{#removed\}

```ts
removed: number;
```

Defined in: [rxio-plugin-sync/src/cleanup-expired.ts:59](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-sync/src/cleanup-expired.ts#L59)

被清理的记录数量

---

### removedIds? \{#removedids\}

```ts
removedIds?: RxDBEntityId[];
```

Defined in: [rxio-plugin-sync/src/cleanup-expired.ts:64](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-sync/src/cleanup-expired.ts#L64)

被清理的实体 ID 列表（仅 dryRun 模式或实际删除时）
