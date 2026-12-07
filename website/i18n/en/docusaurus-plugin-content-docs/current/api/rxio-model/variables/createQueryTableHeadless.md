# createQueryTableHeadless

```ts
const createQueryTableHeadless: <T>(options) => QueryTableController<T> = createQueryTableController;
```

Defined in: [rxio-model/src/entity-table/headless.ts:40](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/src/entity-table/headless.ts#L40)

查询表格控制器工厂的 headless 别名。

创建不装配 VTable 的查询表格控制器。

## Type Parameters

| Type Parameter                                                                                                       | Default type                                                       |
| -------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| <a id="type-parameter-__typet"></a> `T` _extends_ [`EntityInstance`](/api/rxio-model/type-aliases/EntityInstance.md) | [`EntityInstance`](/api/rxio-model/type-aliases/EntityInstance.md) |

## Parameters

| Parameter  | Type                                                                                                  |
| ---------- | ----------------------------------------------------------------------------------------------------- |
| `options?` | [`QueryTableControllerOptions`](/api/rxio-model/interfaces/QueryTableControllerOptions.md)&lt;`T`&gt; |

## Returns

[`QueryTableController`](/api/rxio-model/classes/QueryTableController.md)&lt;`T`&gt;
