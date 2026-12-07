# PushOptions

Defined in: [rxio/src/sync-contract/VersionManager.interface.ts:201](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/sync-contract/VersionManager.interface.ts#L201)

Push 操作选项

## Properties

### batchSize? \{#batchsize\}

```ts
batchSize?: number;
```

Defined in: [rxio/src/sync-contract/VersionManager.interface.ts:206](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/sync-contract/VersionManager.interface.ts#L206)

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

Defined in: [rxio/src/sync-contract/VersionManager.interface.ts:214](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/sync-contract/VersionManager.interface.ts#L214)

可选的实体过滤列表（用于 repository-level sync）
只推送指定实体的变更

#### Examples

```ts
['Todo', 'User'];
```

```ts
[{ namespace: 'public', entity: 'Todo' }];
```
