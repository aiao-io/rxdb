# useQueryBuilderHeadless

```ts
const useQueryBuilderHeadless: <T>(options) => UseQueryBuilderResult<T> = useQueryBuilder;
```

Defined in: [packages/rx-model-vue/src/headless.ts:66](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model-vue/src/headless.ts#L66)

useQueryBuilderHeadless 的等价命名别名。

Vue 查询构建器绑定，深度同步字段元数据。

## Type Parameters

| Type Parameter                          | Default type                        |
| --------------------------------------- | ----------------------------------- |
| <a id="type-parameter-__typet"></a> `T` | `Record`&lt;`string`, `unknown`&gt; |

## Parameters

| Parameter  | Type                                                                                                        |
| ---------- | ----------------------------------------------------------------------------------------------------------- |
| `options?` | [`QueryBuilderControllerOptions`](/api/rx-model-vue/interfaces/QueryBuilderControllerOptions.md)&lt;`T`&gt; |

## Returns

[`UseQueryBuilderResult`](/api/rx-model-vue/interfaces/UseQueryBuilderResult.md)&lt;`T`&gt;
