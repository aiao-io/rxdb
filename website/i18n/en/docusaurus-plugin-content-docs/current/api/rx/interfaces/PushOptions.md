# PushOptions

Defined in: [packages/rx/src/sync-contract/VersionManager.interface.ts:201](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/sync-contract/VersionManager.interface.ts#L201)

Push 操作选项

## Properties

### batchSize? \{#batchsize\}

```ts
batchSize?: number;
```

Defined in: [packages/rx/src/sync-contract/VersionManager.interface.ts:206](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/sync-contract/VersionManager.interface.ts#L206)

单次推送的最大数量

#### Default

```ts
1000;
```

---

### repositoryFilter? \{#repositoryfilter\}

```ts
repositoryFilter?: (string | RepositoryIdentifier)[];
```

Defined in: [packages/rx/src/sync-contract/VersionManager.interface.ts:214](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/sync-contract/VersionManager.interface.ts#L214)

可选的实体过滤列表（用于 repository-level sync）
只推送指定实体的变更

#### Examples

```ts
['Todo', 'User'];
```

```ts
[{ namespace: 'public', entity: 'Todo' }];
```
