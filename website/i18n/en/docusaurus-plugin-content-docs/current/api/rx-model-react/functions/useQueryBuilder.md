# useQueryBuilder()

```ts
function useQueryBuilder<T>(options?): UseQueryBuilderResult<T>;
```

Defined in: [packages/rx-model-react/src/headless.ts:48](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model-react/src/headless.ts#L48)

React 查询构建器绑定；控制器随组件 state 保留，卸载后随组件回收。

## Type Parameters

| Type Parameter                    | Default type                        |
| --------------------------------- | ----------------------------------- |
| <a id="type-parameter-t"></a> `T` | `Record`&lt;`string`, `unknown`&gt; |

## Parameters

| Parameter  | Type                                                                                                          |
| ---------- | ------------------------------------------------------------------------------------------------------------- |
| `options?` | [`QueryBuilderControllerOptions`](/api/rx-model-react/interfaces/QueryBuilderControllerOptions.md)&lt;`T`&gt; |

## Returns

[`UseQueryBuilderResult`](/api/rx-model-react/interfaces/UseQueryBuilderResult.md)&lt;`T`&gt;
