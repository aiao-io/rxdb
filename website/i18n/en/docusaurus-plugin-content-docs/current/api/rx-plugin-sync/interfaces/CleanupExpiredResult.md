# CleanupExpiredResult

Defined in: [packages/rx-plugin-sync/src/cleanup-expired.ts:55](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-sync/src/cleanup-expired.ts#L55)

过期数据清理结果

## Properties

### removed \{#removed\}

```ts
removed: number;
```

Defined in: [packages/rx-plugin-sync/src/cleanup-expired.ts:59](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-sync/src/cleanup-expired.ts#L59)

被清理的记录数量

---

### removedIds? \{#removedids\}

```ts
removedIds?: AiaoRxEntityId[];
```

Defined in: [packages/rx-plugin-sync/src/cleanup-expired.ts:64](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-sync/src/cleanup-expired.ts#L64)

被清理的实体 ID 列表（仅 dryRun 模式或实际删除时）
