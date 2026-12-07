# ExclusionRangeKind

```ts
type ExclusionRangeKind = 'timestamp' | 'integer' | 'bigint';
```

Defined in: [rxio/src/entity/exclusion-constraint.ts:77](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/exclusion-constraint.ts#L77)

区间维的值域：决定 PG 侧的范围类型（`tstzrange` / `int8range`）与端点值的 JS 形态。
