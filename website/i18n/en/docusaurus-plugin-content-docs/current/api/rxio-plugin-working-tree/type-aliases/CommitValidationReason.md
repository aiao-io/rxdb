# CommitValidationReason

```ts
type CommitValidationReason =
  'empty_message' | 'missing_author' | 'missing_operation_id' | 'empty_commit' | 'user_authored_system_commit';
```

Defined in: [rxio-plugin-working-tree/src/commit/write-commit.ts:59](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/commit/write-commit.ts#L59)

提交被拒的原因；每一个都对应 FR-008 / FR-009 的一条硬约束。
