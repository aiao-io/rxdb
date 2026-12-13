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

Defined in: [rx/src/system/system-repositories.ts:114](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx/src/system/system-repositories.ts#L114)

取本地适配器上的系统表仓库。

## Parameters

| Parameter | Type                              | Description                                                                                        |
| --------- | --------------------------------- | -------------------------------------------------------------------------------------------------- |
| `rxdb`    | [`RxDB`](/api/rx/classes/RxDB.md) | RxDB 实例                                                                                          |
| `until?`  | `Observable`&lt;`unknown`&gt;     | 可选：发出时放弃等待并抛 [RxDBError](/api/rx/classes/RxDBError.md)（例如调用方的连接纪元已经结束） |

## Returns

`Promise`&lt;\{
`adapter`: [`LocalRxDBAdapter`](/api/rx/type-aliases/LocalRxDBAdapter.md);
`branchRepository`: [`LocalRxDBBranchRepository`](/api/rx/interfaces/LocalRxDBBranchRepository.md);
`changeRepository`: [`LocalRxDBChangeRepository`](/api/rx/interfaces/LocalRxDBChangeRepository.md);
\}&gt;
