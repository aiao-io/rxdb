# createEntityListHeadless

```ts
const createEntityListHeadless: <T>(options) => EntityListController<T> = createEntityListController;
```

Defined in: [rxio-model/src/entity-list/headless.ts:486](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/src/entity-list/headless.ts#L486)

实体列表控制器工厂的 headless 别名。

创建不依赖展示层的实体列表控制器。

## Type Parameters

| Type Parameter                                                                                                       | Default type                                                       |
| -------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| <a id="type-parameter-__typet"></a> `T` _extends_ [`EntityInstance`](/api/rxio-model/type-aliases/EntityInstance.md) | [`EntityInstance`](/api/rxio-model/type-aliases/EntityInstance.md) |

## Parameters

| Parameter  | Type                                                                                                  |
| ---------- | ----------------------------------------------------------------------------------------------------- |
| `options?` | [`EntityListControllerOptions`](/api/rxio-model/interfaces/EntityListControllerOptions.md)&lt;`T`&gt; |

## Returns

[`EntityListController`](/api/rxio-model/classes/EntityListController.md)&lt;`T`&gt;
