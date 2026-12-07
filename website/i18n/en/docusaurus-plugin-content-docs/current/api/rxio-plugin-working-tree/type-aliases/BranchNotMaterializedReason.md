# BranchNotMaterializedReason

```ts
type BranchNotMaterializedReason =
  | 'stage_missing'
  | 'stage_incomplete'
  | 'intent_drift'
  | 'target_already_materialized'
  | 'stage_tampered'
  | 'source_unavailable'
  | 'source_failed'
  | 'page_conflict';
```

Defined in: [rxio-plugin-working-tree/src/working-tree/branch-materialization.ts:89](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/working-tree/branch-materialization.ts#L89)

一次物化被拒的成因；调用方据此决定重试、重新拉一遍还是放弃。
