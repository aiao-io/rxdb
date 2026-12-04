# MergeStrategy

```ts
type MergeStrategy = 'squash' | 'normal';
```

Defined in: [rx/src/sync-contract/VersionManager.interface.ts:655](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/src/sync-contract/VersionManager.interface.ts#L655)

合并策略

- `squash`（默认）：将源分支所有变更压缩为目标分支的一组事务记录
- `normal`：逐条复制源分支变更到目标分支
