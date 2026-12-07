# createQueryBuilderService()

```ts
function createQueryBuilderService<T>(options?): QueryBuilderService<T>;
```

Defined in: [rxio-model/dist/query-builder/services/query-builder.service.d.ts:176](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/services/query-builder.service.d.ts#L176)

创建 QueryBuilderService 实例的工厂函数

## Type Parameters

| Type Parameter                    | Default type                        |
| --------------------------------- | ----------------------------------- |
| <a id="type-parameter-t"></a> `T` | `Record`&lt;`string`, `unknown`&gt; |

## Parameters

| Parameter  | Type                                                                                                        | Description |
| ---------- | ----------------------------------------------------------------------------------------------------------- | ----------- |
| `options?` | [`QueryBuilderServiceOptions`](/api/rxio-model-angular/interfaces/QueryBuilderServiceOptions.md)&lt;`T`&gt; | 服务选项    |

## Returns

[`QueryBuilderService`](/api/rxio-model-angular/classes/QueryBuilderService.md)&lt;`T`&gt;

新的 QueryBuilderService 实例
