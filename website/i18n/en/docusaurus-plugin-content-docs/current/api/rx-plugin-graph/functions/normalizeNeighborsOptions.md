# normalizeNeighborsOptions()

```ts
function normalizeNeighborsOptions<T, U, V>(options, preserveZeroLevel?): FindNeighborsOptions<T, U, V>;
```

Defined in: [packages/rx-plugin-graph/src/utils.ts:41](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-graph/src/utils.ts#L41)

规范化邻居查询选项

## Type Parameters

| Type Parameter                                                                                 | Default type                                                               |
| ---------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityType`](/api/rx/type-aliases/EntityType.md) | -                                                                          |
| <a id="type-parameter-u"></a> `U`                                                              | [`GraphWhere`](/api/rx-plugin-graph/type-aliases/GraphWhere.md)&lt;`T`&gt; |
| <a id="type-parameter-v"></a> `V` _extends_ `object`                                           | `object`                                                                   |

## Parameters

| Parameter            | Type                                                                                                   | Default value |
| -------------------- | ------------------------------------------------------------------------------------------------------ | ------------- |
| `options`            | [`FindNeighborsOptions`](/api/rx-plugin-graph/interfaces/FindNeighborsOptions.md)&lt;`T`, `U`, `V`&gt; | `undefined`   |
| `preserveZeroLevel?` | `boolean`                                                                                              | `false`       |

## Returns

[`FindNeighborsOptions`](/api/rx-plugin-graph/interfaces/FindNeighborsOptions.md)&lt;`T`, `U`, `V`&gt;
