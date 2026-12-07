# ExclusionRangeKind

```ts
type ExclusionRangeKind = 'timestamp' | 'integer' | 'bigint';
```

Defined in: [rxio/src/entity/exclusion-constraint.ts:77](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/exclusion-constraint.ts#L77)

区间维的值域：决定 PG 侧的范围类型（`tstzrange` / `int8range`）与端点值的 JS 形态。
