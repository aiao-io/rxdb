# RepositorySyncSwitch

Defined in: [rxio/src/sync-contract/sync-type-utils.ts:213](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/sync-contract/sync-type-utils.ts#L213)

仓库同步开关：`RxDBSync` 中与资格判定相关的那一个字段

## Remarks

刻意只声明 `enabled`，让判定谓词不必依赖完整的 `RxDBSync` 实例 —— 状态展示、
批量枚举、单仓入口拿到的记录形态各不相同，共享的只有这一个字段。

## Properties

### enabled? \{#enabled\}

```ts
enabled?: boolean | null;
```

Defined in: [rxio/src/sync-contract/sync-type-utils.ts:215](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/sync-contract/sync-type-utils.ts#L215)

该仓库在当前分支上的同步开关
