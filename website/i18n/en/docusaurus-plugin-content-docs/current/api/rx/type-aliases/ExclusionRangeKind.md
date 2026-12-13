# ExclusionRangeKind

```ts
type ExclusionRangeKind = 'timestamp' | 'integer' | 'bigint';
```

Defined in: [packages/rx/src/entity/exclusion-constraint.ts:77](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/entity/exclusion-constraint.ts#L77)

区间维的值域：决定 PG 侧的范围类型（`tstzrange` / `int8range`）与端点值的 JS 形态。
