# CleanupExpiredOptions

Defined in: [rxio-plugin-sync/src/cleanup-expired.ts:38](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-sync/src/cleanup-expired.ts#L38)

过期数据清理选项

## Properties

### dryRun? \{#dryrun\}

```ts
dryRun?: boolean;
```

Defined in: [rxio-plugin-sync/src/cleanup-expired.ts:49](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-sync/src/cleanup-expired.ts#L49)

干跑模式，只返回将被删除的数量

#### Default

```ts
false;
```

---

### filter? \{#filter\}

```ts
filter?: RuleGroup;
```

Defined in: [rxio-plugin-sync/src/cleanup-expired.ts:43](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-sync/src/cleanup-expired.ts#L43)

过滤条件（可选）
如果不提供，从实体元数据的 sync.remote.filter() 获取
