# WorkingTreeOriginBreakdown

```ts
type WorkingTreeOriginBreakdown = Readonly<Record<WriteEntryOrigin, number>>;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/status.ts:38](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/status.ts#L38)

未提交条目按来源的分布。

## Remarks

键集跟着 [WriteEntryOrigin](/api/rxio-plugin-working-tree/type-aliases/WriteEntryOrigin.md) 走而不是手写两个字段：来源取值域将来增补时，
漏改这里会让新来源的条目在摘要里凭空消失，而 `entryCount` 照旧把它们算进去——
用户看到一个「三个单元、两个来源加起来只有两个」的状态。
