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

Defined in: [packages/rx-plugin-working-tree/src/working-tree/branch-materialization.ts:89](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-working-tree/src/working-tree/branch-materialization.ts#L89)

一次物化被拒的成因；调用方据此决定重试、重新拉一遍还是放弃。
