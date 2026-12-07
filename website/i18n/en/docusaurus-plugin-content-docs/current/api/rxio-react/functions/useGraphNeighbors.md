# useGraphNeighbors()

```ts
function useGraphNeighbors<T>(EntityType, options): RxDBResource<GraphQueryResult<NeighborResult<T, EdgeInfo>>>;
```

Defined in: [rxio-react/src/hooks.ts:279](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio-react/src/hooks.ts#L279)

查找图实体的邻居。

## Type Parameters

| Type Parameter                                                                                                          |
| ----------------------------------------------------------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`GraphEntityType`](/api/rxio-plugin-graph/type-aliases/GraphEntityType.md) |

## Parameters

| Parameter    | Type                                                                                                                                                                    | Description                  |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- |
| `EntityType` | `T`                                                                                                                                                                     | 图实体类型。                 |
| `options`    | [`UseOptions`](/api/rxio-react/type-aliases/UseOptions.md)&lt;[`EntityStaticType`](/api/rxio/type-aliases/EntityStaticType.md)&lt;`T`, `"findNeighborsOptions"`&gt;&gt; | 邻居查询选项或幂等 factory。 |

## Returns

[`RxDBResource`](/api/rxio-react/interfaces/RxDBResource.md)&lt;[`GraphQueryResult`](/api/rxio-react/type-aliases/GraphQueryResult.md)&lt;[`NeighborResult`](/api/rxio-react/interfaces/NeighborResult.md)&lt;`T`, [`EdgeInfo`](/api/rxio-plugin-graph/interfaces/EdgeInfo.md)&gt;&gt;&gt;

邻居实体数组的查询资源。
