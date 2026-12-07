# getLocalSystemRepositories()

```ts
function getLocalSystemRepositories(
  rxdb,
  until?
): Promise<{
  adapter: LocalRxDBAdapter;
  branchRepository: LocalRxDBBranchRepository;
  changeRepository: LocalRxDBChangeRepository;
}>;
```

Defined in: [rxio/src/system/system-repositories.ts:114](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/system-repositories.ts#L114)

取本地适配器上的系统表仓库。

## Parameters

| Parameter | Type                                | Description                                                                                          |
| --------- | ----------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `rxdb`    | [`RxDB`](/api/rxio/classes/RxDB.md) | RxDB 实例                                                                                            |
| `until?`  | `Observable`&lt;`unknown`&gt;       | 可选：发出时放弃等待并抛 [RxDBError](/api/rxio/classes/RxDBError.md)（例如调用方的连接纪元已经结束） |

## Returns

`Promise`&lt;\{
`adapter`: [`LocalRxDBAdapter`](/api/rxio/type-aliases/LocalRxDBAdapter.md);
`branchRepository`: [`LocalRxDBBranchRepository`](/api/rxio/interfaces/LocalRxDBBranchRepository.md);
`changeRepository`: [`LocalRxDBChangeRepository`](/api/rxio/interfaces/LocalRxDBChangeRepository.md);
\}&gt;
