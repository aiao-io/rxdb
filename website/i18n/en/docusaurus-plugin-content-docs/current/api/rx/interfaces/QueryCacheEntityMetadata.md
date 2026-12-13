# QueryCacheEntityMetadata

Defined in: [packages/rx/src/entity/sync-options.interface.ts:173](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/entity/sync-options.interface.ts#L173)

实体元数据，用于 QueryCache 新鲜度比较

这是运行时类型，不对应物理表。用于元数据查询结果，
通过比较本地和远程的 `updatedAt` 来判断数据是否需要更新。

## Example

```typescript
const remoteMetadata: QueryCacheEntityMetadata[] = [
  { id: 'entity-1', updatedAt: '2026-01-12T10:00:00Z' },
  { id: 'entity-2', updatedAt: '2026-01-12T09:30:00Z' }
];
```

## Properties

### id \{#id\}

```ts
id: string;
```

Defined in: [packages/rx/src/entity/sync-options.interface.ts:175](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/entity/sync-options.interface.ts#L175)

实体唯一标识

---

### updatedAt \{#updatedat\}

```ts
updatedAt: string;
```

Defined in: [packages/rx/src/entity/sync-options.interface.ts:177](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/entity/sync-options.interface.ts#L177)

最后更新时间 (ISO 8601 字符串)
