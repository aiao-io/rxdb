# RxDBSystemBootstrapContext

Defined in: [rxio/src/rxio-plugin-system.ts:35](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-plugin-system.ts#L35)

建表时点可用的上下文

## Remarks

只暴露建表那一刻**确实已经存在**的事实。今天只有主分支的 id——新库建表时库里除了它
什么都没有（见 `RxDB.connect()` 的新库分支）。贡献方要更多上下文时在这里加字段，
而不是自己去读库：那时候表还没建出来。

## Properties

### branchIds \{#branchids\}

```ts
readonly branchIds: readonly string[];
```

Defined in: [rxio/src/rxio-plugin-system.ts:37](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-plugin-system.ts#L37)

建表时一并写入的分支 id；新库上恰好一个（`'main'`）
