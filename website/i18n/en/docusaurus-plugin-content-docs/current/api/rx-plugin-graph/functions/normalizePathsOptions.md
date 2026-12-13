# normalizePathsOptions()

```ts
function normalizePathsOptions<T, U, V>(options): FindPathsOptions<T, U, V>;
```

Defined in: [packages/rx-plugin-graph/src/utils.ts:58](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-graph/src/utils.ts#L58)

规范化路径查询选项

## Type Parameters

| Type Parameter                                                                                 | Default type                                                               |
| ---------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityType`](/api/rx/type-aliases/EntityType.md) | -                                                                          |
| <a id="type-parameter-u"></a> `U`                                                              | [`GraphWhere`](/api/rx-plugin-graph/type-aliases/GraphWhere.md)&lt;`T`&gt; |
| <a id="type-parameter-v"></a> `V` _extends_ `object`                                           | `object`                                                                   |

## Parameters

| Parameter | Type                                                                                           |
| --------- | ---------------------------------------------------------------------------------------------- |
| `options` | [`FindPathsOptions`](/api/rx-plugin-graph/interfaces/FindPathsOptions.md)&lt;`T`, `U`, `V`&gt; |

## Returns

[`FindPathsOptions`](/api/rx-plugin-graph/interfaces/FindPathsOptions.md)&lt;`T`, `U`, `V`&gt;
