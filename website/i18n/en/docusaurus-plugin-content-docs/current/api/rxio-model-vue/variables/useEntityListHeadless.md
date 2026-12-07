# useEntityListHeadless

```ts
const useEntityListHeadless: <T>(options) => UseEntityListResult<T> = useEntityList;
```

Defined in: [rxio-model-vue/src/headless.ts:106](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-vue/src/headless.ts#L106)

useEntityListHeadless 的等价命名别名。

Vue 实体列表绑定；查询、排序、分页、记录与能力输入只同步真正变化的项。

## Type Parameters

| Type Parameter                                                                                                           | Default type                                                           |
| ------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------- |
| <a id="type-parameter-__typet"></a> `T` _extends_ [`EntityInstance`](/api/rxio-model-vue/type-aliases/EntityInstance.md) | [`EntityInstance`](/api/rxio-model-vue/type-aliases/EntityInstance.md) |

## Parameters

| Parameter  | Type                                                                                                      |
| ---------- | --------------------------------------------------------------------------------------------------------- |
| `options?` | [`EntityListControllerOptions`](/api/rxio-model-vue/interfaces/EntityListControllerOptions.md)&lt;`T`&gt; |

## Returns

[`UseEntityListResult`](/api/rxio-model-vue/interfaces/UseEntityListResult.md)&lt;`T`&gt;
