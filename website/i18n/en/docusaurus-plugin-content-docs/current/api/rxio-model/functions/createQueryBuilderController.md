# createQueryBuilderController()

```ts
function createQueryBuilderController<T>(options?): QueryBuilderController<T>;
```

Defined in: [rxio-model/src/query-builder/services/headless.ts:190](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/src/query-builder/services/headless.ts#L190)

创建复用现有查询服务的 headless 控制器。

## Type Parameters

| Type Parameter                    | Default type                        |
| --------------------------------- | ----------------------------------- |
| <a id="type-parameter-t"></a> `T` | `Record`&lt;`string`, `unknown`&gt; |

## Parameters

| Parameter  | Type                                                                                                      |
| ---------- | --------------------------------------------------------------------------------------------------------- |
| `options?` | [`QueryBuilderControllerOptions`](/api/rxio-model/interfaces/QueryBuilderControllerOptions.md)&lt;`T`&gt; |

## Returns

[`QueryBuilderController`](/api/rxio-model/classes/QueryBuilderController.md)&lt;`T`&gt;
