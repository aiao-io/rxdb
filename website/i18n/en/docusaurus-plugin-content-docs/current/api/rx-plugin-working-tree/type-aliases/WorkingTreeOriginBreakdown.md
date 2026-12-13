# WorkingTreeOriginBreakdown

```ts
type WorkingTreeOriginBreakdown = Readonly<Record<WriteEntryOrigin, number>>;
```

Defined in: [packages/rx-plugin-working-tree/src/working-tree/status.ts:39](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-working-tree/src/working-tree/status.ts#L39)

未提交条目按来源的分布。

## Remarks

键集跟着 [WriteEntryOrigin](/api/rx-plugin-working-tree/type-aliases/WriteEntryOrigin.md) 走而不是手写两个字段：来源取值域将来增补时，
漏改这里会让新来源的条目在摘要里凭空消失，而 `entryCount` 照旧把它们算进去——
用户看到一个「三个单元、两个来源加起来只有两个」的状态。
