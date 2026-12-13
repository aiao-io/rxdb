# repositoryKey()

```ts
function repositoryKey(repository): string;
```

Defined in: [packages/rx/src/sync-contract/cascade-contract.ts:42](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/sync-contract/cascade-contract.ts#L42)

把仓库标识渲染成 `namespace:entity`（依赖图与错误消息共用的键格式）

## Parameters

| Parameter    | Type                                                                 | Description |
| ------------ | -------------------------------------------------------------------- | ----------- |
| `repository` | [`RepositoryIdentifier`](/api/rx/interfaces/RepositoryIdentifier.md) | 仓库标识    |

## Returns

`string`

`namespace:entity` 形式的键
