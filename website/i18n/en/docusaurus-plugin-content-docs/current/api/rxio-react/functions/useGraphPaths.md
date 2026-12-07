# useGraphPaths()

```ts
function useGraphPaths<T>(EntityType, options): RxDBResource<GraphQueryResult<GraphPath<T>>>;
```

Defined in: [rxio-react/src/hooks.ts:310](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio-react/src/hooks.ts#L310)

查找图实体之间的路径。

## Type Parameters

| Type Parameter                                                                                                          |
| ----------------------------------------------------------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`GraphEntityType`](/api/rxio-plugin-graph/type-aliases/GraphEntityType.md) |

## Parameters

| Parameter    | Type                                                                                                                                                                | Description                  |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- |
| `EntityType` | `T`                                                                                                                                                                 | 图实体类型。                 |
| `options`    | [`UseOptions`](/api/rxio-react/type-aliases/UseOptions.md)&lt;[`EntityStaticType`](/api/rxio/type-aliases/EntityStaticType.md)&lt;`T`, `"findPathsOptions"`&gt;&gt; | 路径查询选项或幂等 factory。 |

## Returns

[`RxDBResource`](/api/rxio-react/interfaces/RxDBResource.md)&lt;[`GraphQueryResult`](/api/rxio-react/type-aliases/GraphQueryResult.md)&lt;[`GraphPath`](/api/rxio-react/interfaces/GraphPath.md)&lt;`T`&gt;&gt;&gt;

路径结果数组的查询资源。
