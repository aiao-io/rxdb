# normalizeNeighborsOptions()

```ts
function normalizeNeighborsOptions<T, U, V>(options, preserveZeroLevel?): FindNeighborsOptions<T, U, V>;
```

Defined in: [rxio-plugin-graph/src/utils.ts:41](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio-plugin-graph/src/utils.ts#L41)

规范化邻居查询选项

## Type Parameters

| Type Parameter                                                                                   | Default type                                                                 |
| ------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityType`](/api/rxio/type-aliases/EntityType.md) | -                                                                            |
| <a id="type-parameter-u"></a> `U`                                                                | [`GraphWhere`](/api/rxio-plugin-graph/type-aliases/GraphWhere.md)&lt;`T`&gt; |
| <a id="type-parameter-v"></a> `V` _extends_ `object`                                             | `object`                                                                     |

## Parameters

| Parameter            | Type                                                                                                     | Default value |
| -------------------- | -------------------------------------------------------------------------------------------------------- | ------------- |
| `options`            | [`FindNeighborsOptions`](/api/rxio-plugin-graph/interfaces/FindNeighborsOptions.md)&lt;`T`, `U`, `V`&gt; | `undefined`   |
| `preserveZeroLevel?` | `boolean`                                                                                                | `false`       |

## Returns

[`FindNeighborsOptions`](/api/rxio-plugin-graph/interfaces/FindNeighborsOptions.md)&lt;`T`, `U`, `V`&gt;
