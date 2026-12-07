# createQueryTableController()

```ts
function createQueryTableController<T>(options?): QueryTableController<T>;
```

Defined in: [rxio-model/src/entity-table/headless.ts:34](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-table/headless.ts#L34)

创建不装配 VTable 的查询表格控制器。

## Type Parameters

| Type Parameter                                                                                                 | Default type                                                       |
| -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityInstance`](/api/rxio-model/type-aliases/EntityInstance.md) | [`EntityInstance`](/api/rxio-model/type-aliases/EntityInstance.md) |

## Parameters

| Parameter  | Type                                                                                                  |
| ---------- | ----------------------------------------------------------------------------------------------------- |
| `options?` | [`QueryTableControllerOptions`](/api/rxio-model/interfaces/QueryTableControllerOptions.md)&lt;`T`&gt; |

## Returns

[`QueryTableController`](/api/rxio-model/classes/QueryTableController.md)&lt;`T`&gt;
