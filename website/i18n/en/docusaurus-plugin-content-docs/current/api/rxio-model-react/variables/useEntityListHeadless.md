# useEntityListHeadless

```ts
const useEntityListHeadless: <T>(options) => UseEntityListResult<T> = useEntityList;
```

Defined in: [rxio-model-react/src/headless.ts:87](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-react/src/headless.ts#L87)

useEntityListHeadless 的等价命名别名。

React 实体列表绑定；查询、排序、分页、记录与能力输入只同步真正变化的项。

## Type Parameters

| Type Parameter                                                                                                             | Default type                                                             |
| -------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| <a id="type-parameter-__typet"></a> `T` _extends_ [`EntityInstance`](/api/rxio-model-react/type-aliases/EntityInstance.md) | [`EntityInstance`](/api/rxio-model-react/type-aliases/EntityInstance.md) |

## Parameters

| Parameter  | Type                                                                                                        |
| ---------- | ----------------------------------------------------------------------------------------------------------- |
| `options?` | [`EntityListControllerOptions`](/api/rxio-model-react/interfaces/EntityListControllerOptions.md)&lt;`T`&gt; |

## Returns

[`UseEntityListResult`](/api/rxio-model-react/interfaces/UseEntityListResult.md)&lt;`T`&gt;
