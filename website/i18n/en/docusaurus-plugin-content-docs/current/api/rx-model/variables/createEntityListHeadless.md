# createEntityListHeadless

```ts
const createEntityListHeadless: <T>(options) => EntityListController<T> = createEntityListController;
```

Defined in: [packages/rx-model/src/entity-list/headless.ts:486](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/entity-list/headless.ts#L486)

实体列表控制器工厂的 headless 别名。

创建不依赖展示层的实体列表控制器。

## Type Parameters

| Type Parameter                                                                                                     | Default type                                                     |
| ------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------- |
| <a id="type-parameter-__typet"></a> `T` _extends_ [`EntityInstance`](/api/rx-model/type-aliases/EntityInstance.md) | [`EntityInstance`](/api/rx-model/type-aliases/EntityInstance.md) |

## Parameters

| Parameter  | Type                                                                                                |
| ---------- | --------------------------------------------------------------------------------------------------- |
| `options?` | [`EntityListControllerOptions`](/api/rx-model/interfaces/EntityListControllerOptions.md)&lt;`T`&gt; |

## Returns

[`EntityListController`](/api/rx-model/classes/EntityListController.md)&lt;`T`&gt;
