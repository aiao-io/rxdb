# normalizePathsOptions()

```ts
function normalizePathsOptions<T, U, V>(options): FindPathsOptions<T, U, V>;
```

Defined in: [rxio-plugin-graph/src/utils.ts:58](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio-plugin-graph/src/utils.ts#L58)

规范化路径查询选项

## Type Parameters

| Type Parameter                                                                                   | Default type                                                                 |
| ------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityType`](/api/rxio/type-aliases/EntityType.md) | -                                                                            |
| <a id="type-parameter-u"></a> `U`                                                                | [`GraphWhere`](/api/rxio-plugin-graph/type-aliases/GraphWhere.md)&lt;`T`&gt; |
| <a id="type-parameter-v"></a> `V` _extends_ `object`                                             | `object`                                                                     |

## Parameters

| Parameter | Type                                                                                             |
| --------- | ------------------------------------------------------------------------------------------------ |
| `options` | [`FindPathsOptions`](/api/rxio-plugin-graph/interfaces/FindPathsOptions.md)&lt;`T`, `U`, `V`&gt; |

## Returns

[`FindPathsOptions`](/api/rxio-plugin-graph/interfaces/FindPathsOptions.md)&lt;`T`, `U`, `V`&gt;
