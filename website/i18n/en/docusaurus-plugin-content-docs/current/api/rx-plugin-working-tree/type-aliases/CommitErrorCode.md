# CommitErrorCode

```ts
type CommitErrorCode = (typeof CommitErrorCode)[keyof typeof CommitErrorCode];
```

Defined in: [packages/rx-plugin-working-tree/src/commit/commit-error-codes.ts:36](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-working-tree/src/commit/commit-error-codes.ts#L36)

[CommitErrorCode](/api/rx-plugin-working-tree/variables/CommitErrorCode.md) 的值联合

## Remarks

与同名常量声明合并，`CommitErrorCode` 因此既可当值用（`CommitErrorCode.xxx`）
也可当类型用，书写手感与 enum 一致，但成员类型是普通字符串字面量而非标称类型。
