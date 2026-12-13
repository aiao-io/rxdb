# createQueryTableHeadless

```ts
const createQueryTableHeadless: <T>(options) => QueryTableController<T> = createQueryTableController;
```

Defined in: [packages/rx-model/src/entity-table/headless.ts:40](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/entity-table/headless.ts#L40)

查询表格控制器工厂的 headless 别名。

创建不装配 VTable 的查询表格控制器。

## Type Parameters

| Type Parameter                                                                                                     | Default type                                                     |
| ------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------- |
| <a id="type-parameter-__typet"></a> `T` _extends_ [`EntityInstance`](/api/rx-model/type-aliases/EntityInstance.md) | [`EntityInstance`](/api/rx-model/type-aliases/EntityInstance.md) |

## Parameters

| Parameter  | Type                                                                                                |
| ---------- | --------------------------------------------------------------------------------------------------- |
| `options?` | [`QueryTableControllerOptions`](/api/rx-model/interfaces/QueryTableControllerOptions.md)&lt;`T`&gt; |

## Returns

[`QueryTableController`](/api/rx-model/classes/QueryTableController.md)&lt;`T`&gt;
