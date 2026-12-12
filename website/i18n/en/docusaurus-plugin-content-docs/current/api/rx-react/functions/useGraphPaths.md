# useGraphPaths()

```ts
function useGraphPaths<T>(EntityType, options): RxDBResource<GraphQueryResult<GraphPath<T>>>;
```

Defined in: [rx-react/src/hooks.ts:310](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-react/src/hooks.ts#L310)

查找图实体之间的路径。

## Type Parameters

| Type Parameter                                                                                                        |
| --------------------------------------------------------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`GraphEntityType`](/api/rx-plugin-graph/type-aliases/GraphEntityType.md) |

## Parameters

| Parameter    | Type                                                                                                                                                            | Description                  |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- |
| `EntityType` | `T`                                                                                                                                                             | 图实体类型。                 |
| `options`    | [`UseOptions`](/api/rx-react/type-aliases/UseOptions.md)&lt;[`EntityStaticType`](/api/rx/type-aliases/EntityStaticType.md)&lt;`T`, `"findPathsOptions"`&gt;&gt; | 路径查询选项或幂等 factory。 |

## Returns

[`RxDBResource`](/api/rx-react/interfaces/RxDBResource.md)&lt;[`GraphQueryResult`](/api/rx-react/type-aliases/GraphQueryResult.md)&lt;[`GraphPath`](/api/rx-react/interfaces/GraphPath.md)&lt;`T`&gt;&gt;&gt;

路径结果数组的查询资源。
