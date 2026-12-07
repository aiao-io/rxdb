# createQueryBuilderController()

```ts
function createQueryBuilderController<T>(options?): QueryBuilderController<T>;
```

Defined in: [rxio-model/dist/query-builder/services/headless.d.ts:67](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/services/headless.d.ts#L67)

创建复用现有查询服务的 headless 控制器。

## Type Parameters

| Type Parameter                    | Default type                        |
| --------------------------------- | ----------------------------------- |
| <a id="type-parameter-t"></a> `T` | `Record`&lt;`string`, `unknown`&gt; |

## Parameters

| Parameter  | Type                                                                                                              |
| ---------- | ----------------------------------------------------------------------------------------------------------------- |
| `options?` | [`QueryBuilderControllerOptions`](/api/rxio-model-angular/interfaces/QueryBuilderControllerOptions.md)&lt;`T`&gt; |

## Returns

[`QueryBuilderController`](/api/rxio-model-angular/classes/QueryBuilderController.md)&lt;`T`&gt;
