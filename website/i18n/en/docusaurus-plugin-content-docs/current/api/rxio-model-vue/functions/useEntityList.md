# useEntityList()

```ts
function useEntityList<T>(options?): UseEntityListResult<T>;
```

Defined in: [rxio-model-vue/src/headless.ts:96](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-vue/src/headless.ts#L96)

Vue 实体列表绑定；查询、排序、分页、记录与能力输入只同步真正变化的项。

## Type Parameters

| Type Parameter                                                                                                     | Default type                                                           |
| ------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityInstance`](/api/rxio-model-vue/type-aliases/EntityInstance.md) | [`EntityInstance`](/api/rxio-model-vue/type-aliases/EntityInstance.md) |

## Parameters

| Parameter  | Type                                                                                                      |
| ---------- | --------------------------------------------------------------------------------------------------------- |
| `options?` | [`EntityListControllerOptions`](/api/rxio-model-vue/interfaces/EntityListControllerOptions.md)&lt;`T`&gt; |

## Returns

[`UseEntityListResult`](/api/rxio-model-vue/interfaces/UseEntityListResult.md)&lt;`T`&gt;
