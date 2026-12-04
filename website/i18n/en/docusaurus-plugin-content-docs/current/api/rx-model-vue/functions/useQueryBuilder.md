# useQueryBuilder()

```ts
function useQueryBuilder<T>(options?): UseQueryBuilderResult<T>;
```

Defined in: [rx-model-vue/src/headless.ts:50](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model-vue/src/headless.ts#L50)

Vue 查询构建器绑定，深度同步字段元数据。

## Type Parameters

| Type Parameter                    | Default type                        |
| --------------------------------- | ----------------------------------- |
| <a id="type-parameter-t"></a> `T` | `Record`&lt;`string`, `unknown`&gt; |

## Parameters

| Parameter  | Type                                                                                                        |
| ---------- | ----------------------------------------------------------------------------------------------------------- |
| `options?` | [`QueryBuilderControllerOptions`](/api/rx-model-vue/interfaces/QueryBuilderControllerOptions.md)&lt;`T`&gt; |

## Returns

[`UseQueryBuilderResult`](/api/rx-model-vue/interfaces/UseQueryBuilderResult.md)&lt;`T`&gt;
