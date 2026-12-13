# isCommitExportPageEmpty()

```ts
function isCommitExportPageEmpty(page): boolean;
```

Defined in: [packages/rx-plugin-working-tree/src/commit/commit-exchange.ts:137](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-working-tree/src/commit/commit-exchange.ts#L137)

`exportCommits()` 的空：`afterCommitId` 之后这条分支上没有新提交。

## Parameters

| Parameter | Type                                                                             | Description    |
| --------- | -------------------------------------------------------------------------------- | -------------- |
| `page`    | [`CommitExportPage`](/api/rx-plugin-working-tree/interfaces/CommitExportPage.md) | 一次导出的结果 |

## Returns

`boolean`

没有任何提交时为 `true`
