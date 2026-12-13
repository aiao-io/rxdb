# STORAGE_CONSTRAINT_NAME_PREFIXES

```ts
const STORAGE_CONSTRAINT_NAME_PREFIXES: readonly ['ck_', 'uq_', 'ex_', 'gc_', 'sx_'];
```

Defined in: [packages/rx/src/system/constraint-drift.ts:63](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/system/constraint-drift.ts#L63)

漂移比对纳入的对象名前缀：`ck_` CHECK、`uq_` 条件唯一索引、`ex_` 区间排他。
