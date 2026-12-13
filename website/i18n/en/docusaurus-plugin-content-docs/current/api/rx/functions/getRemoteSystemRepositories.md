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

Defined in: [rx/src/system/system-repositories.ts:127](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx/src/system/system-repositories.ts#L127)

取远端适配器上的系统表仓库。

## Parameters

| Parameter | Type                              | Description                                                                                        |
| --------- | --------------------------------- | -------------------------------------------------------------------------------------------------- |
| `rxdb`    | [`RxDB`](/api/rx/classes/RxDB.md) | RxDB 实例                                                                                          |
| `until?`  | `Observable`&lt;`unknown`&gt;     | 可选：发出时放弃等待并抛 [RxDBError](/api/rx/classes/RxDBError.md)（例如调用方的连接纪元已经结束） |

## Returns

`Promise`&lt;\{
`adapter`: [`RemoteRxDBAdapter`](/api/rx/type-aliases/RemoteRxDBAdapter.md);
`branchRepository`: [`RemoteRxDBBranchRepository`](/api/rx/interfaces/RemoteRxDBBranchRepository.md);
`changeRepository`: [`RemoteRxDBChangeRepository`](/api/rx/interfaces/RemoteRxDBChangeRepository.md);
\}&gt;
