# createEntityListController()

```ts
function createEntityListController<T>(options?): EntityListController<T>;
```

Defined in: [rxio-model/dist/entity-list/headless.d.ts:131](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-list/headless.d.ts#L131)

创建不依赖展示层的实体列表控制器。

## Type Parameters

| Type Parameter                                                                                                         | Default type                                                               |
| ---------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityInstance`](/api/rxio-model-angular/type-aliases/EntityInstance.md) | [`EntityInstance`](/api/rxio-model-angular/type-aliases/EntityInstance.md) |

## Parameters

| Parameter  | Type                                                                                                          |
| ---------- | ------------------------------------------------------------------------------------------------------------- |
| `options?` | [`EntityListControllerOptions`](/api/rxio-model-angular/interfaces/EntityListControllerOptions.md)&lt;`T`&gt; |

## Returns

[`EntityListController`](/api/rxio-model-angular/classes/EntityListController.md)&lt;`T`&gt;
