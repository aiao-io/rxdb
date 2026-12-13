# COMMIT_ERROR_CODES

```ts
const COMMIT_ERROR_CODES: readonly CommitErrorCode[];
```

Defined in: [packages/rx-plugin-working-tree/src/commit/commit-error-codes.ts:183](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-working-tree/src/commit/commit-error-codes.ts#L183)

全部提交错误码，顺序即 [CommitErrorCode](/api/rx-plugin-working-tree/variables/CommitErrorCode.md) 的声明顺序

## Remarks

从常量派生而不是另抄一份数组：手抄的清单漏一条不会有任何一处编译失败。
