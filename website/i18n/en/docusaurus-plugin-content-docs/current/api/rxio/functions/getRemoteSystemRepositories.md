# getRemoteSystemRepositories()

```ts
function getRemoteSystemRepositories(
  rxdb,
  until?
): Promise<{
  adapter: RemoteRxDBAdapter;
  branchRepository: RemoteRxDBBranchRepository;
  changeRepository: RemoteRxDBChangeRepository;
}>;
```

Defined in: [rxio/src/system/system-repositories.ts:127](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/system-repositories.ts#L127)

取远端适配器上的系统表仓库。

## Parameters

| Parameter | Type                                | Description                                                                                          |
| --------- | ----------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `rxdb`    | [`RxDB`](/api/rxio/classes/RxDB.md) | RxDB 实例                                                                                            |
| `until?`  | `Observable`&lt;`unknown`&gt;       | 可选：发出时放弃等待并抛 [RxDBError](/api/rxio/classes/RxDBError.md)（例如调用方的连接纪元已经结束） |

## Returns

`Promise`&lt;\{
`adapter`: [`RemoteRxDBAdapter`](/api/rxio/type-aliases/RemoteRxDBAdapter.md);
`branchRepository`: [`RemoteRxDBBranchRepository`](/api/rxio/interfaces/RemoteRxDBBranchRepository.md);
`changeRepository`: [`RemoteRxDBChangeRepository`](/api/rxio/interfaces/RemoteRxDBChangeRepository.md);
\}&gt;
