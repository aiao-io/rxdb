# STORAGE_CONSTRAINT_NAME_PREFIXES

```ts
const STORAGE_CONSTRAINT_NAME_PREFIXES: readonly ['ck_', 'uq_', 'ex_'];
```

Defined in: [rx/src/system/constraint-drift.ts:60](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/src/system/constraint-drift.ts#L60)

漂移比对纳入的对象名前缀：`ck_` CHECK、`uq_` 条件唯一索引、`ex_` 区间排他。
