# readCommitChangeSetPage()

```ts
function readCommitChangeSetPage(executor, codec, commitId): Promise<CommitChangeSetPage>;
```

Defined in: [rx-plugin-working-tree/src/commit/commit-changes.ts:37](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-working-tree/src/commit/commit-changes.ts#L37)

读一个 commit 的全部变更单元。

## Parameters

| Parameter  | Type                                                                                                     | Description                                                             |
| ---------- | -------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| `executor` | [`TransactionExecutor`](/api/rx/interfaces/TransactionExecutor.md)                                       | 调用方那个事务的执行器；本函数**不自己开事务**                          |
| `codec`    | [`WorkingTreePatchCodecContext`](/api/rx-plugin-working-tree/interfaces/WorkingTreePatchCodecContext.md) | 解码用的元数据解析上下文；不需要 at-rest 判定器（本函数不判、也不解密） |
| `commitId` | `string`                                                                                                 | 要读的 commit id                                                        |

## Returns

`Promise`&lt;[`CommitChangeSetPage`](/api/rx-plugin-working-tree/interfaces/CommitChangeSetPage.md)&gt;

见 [CommitChangeSetPage](/api/rx-plugin-working-tree/interfaces/CommitChangeSetPage.md)

## Throws

RxDBError 该 commit 不存在时
