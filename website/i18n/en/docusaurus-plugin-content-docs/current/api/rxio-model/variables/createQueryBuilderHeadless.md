# createQueryBuilderHeadless

```ts
const createQueryBuilderHeadless: <T>(options) => QueryBuilderController<T> = createQueryBuilderController;
```

Defined in: [rxio-model/src/query-builder/services/headless.ts:197](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/query-builder/services/headless.ts#L197)

查询构建器控制器工厂的 headless 别名。

创建复用现有查询服务的 headless 控制器。

## Type Parameters

| Type Parameter                          | Default type                        |
| --------------------------------------- | ----------------------------------- |
| <a id="type-parameter-__typet"></a> `T` | `Record`&lt;`string`, `unknown`&gt; |

## Parameters

| Parameter  | Type                                                                                                      |
| ---------- | --------------------------------------------------------------------------------------------------------- |
| `options?` | [`QueryBuilderControllerOptions`](/api/rxio-model/interfaces/QueryBuilderControllerOptions.md)&lt;`T`&gt; |

## Returns

[`QueryBuilderController`](/api/rxio-model/classes/QueryBuilderController.md)&lt;`T`&gt;
