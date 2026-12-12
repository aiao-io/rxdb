# CommitValidationReason

```ts
type CommitValidationReason = 
  | "empty_message"
  | "missing_author"
  | "missing_operation_id"
  | "empty_commit"
  | "user_authored_system_commit";
```

Defined in: [rx-plugin-working-tree/src/commit/write-commit.ts:59](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-working-tree/src/commit/write-commit.ts#L59)

提交被拒的原因；每一个都对应 FR-008 / FR-009 的一条硬约束。
