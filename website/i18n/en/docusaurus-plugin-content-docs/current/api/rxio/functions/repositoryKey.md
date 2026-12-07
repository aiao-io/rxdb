# repositoryKey()

```ts
function repositoryKey(repository): string;
```

Defined in: [rxio/src/sync-contract/cascade-contract.ts:42](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/sync-contract/cascade-contract.ts#L42)

把仓库标识渲染成 `namespace:entity`（依赖图与错误消息共用的键格式）

## Parameters

| Parameter    | Type                                                                   | Description |
| ------------ | ---------------------------------------------------------------------- | ----------- |
| `repository` | [`RepositoryIdentifier`](/api/rxio/interfaces/RepositoryIdentifier.md) | 仓库标识    |

## Returns

`string`

`namespace:entity` 形式的键
