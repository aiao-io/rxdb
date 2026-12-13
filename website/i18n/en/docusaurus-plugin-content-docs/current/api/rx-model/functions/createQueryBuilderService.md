# createQueryBuilderService()

```ts
function createQueryBuilderService<T>(options?): QueryBuilderService<T>;
```

Defined in: [packages/rx-model/src/query-builder/services/query-builder.service.ts:573](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/query-builder/services/query-builder.service.ts#L573)

创建 QueryBuilderService 实例的工厂函数

## Type Parameters

| Type Parameter                    | Default type                        |
| --------------------------------- | ----------------------------------- |
| <a id="type-parameter-t"></a> `T` | `Record`&lt;`string`, `unknown`&gt; |

## Parameters

| Parameter  | Type                                                                                              | Description |
| ---------- | ------------------------------------------------------------------------------------------------- | ----------- |
| `options?` | [`QueryBuilderServiceOptions`](/api/rx-model/interfaces/QueryBuilderServiceOptions.md)&lt;`T`&gt; | 服务选项    |

## Returns

[`QueryBuilderService`](/api/rx-model/classes/QueryBuilderService.md)&lt;`T`&gt;

新的 QueryBuilderService 实例
