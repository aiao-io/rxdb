# CommitValidationReason

```ts
type CommitValidationReason =
  'empty_message' | 'missing_author' | 'missing_operation_id' | 'empty_commit' | 'user_authored_system_commit';
```

Defined in: [packages/rx-plugin-working-tree/src/commit/write-commit.ts:64](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-working-tree/src/commit/write-commit.ts#L64)

提交被拒的原因；每一个都对应 FR-008 / FR-009 的一条硬约束。
