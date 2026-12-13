# createQueryBuilderHeadless

```ts
const createQueryBuilderHeadless: <T>(options) => QueryBuilderController<T> = createQueryBuilderController;
```

Defined in: [packages/rx-model/src/query-builder/services/headless.ts:197](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/query-builder/services/headless.ts#L197)

查询构建器控制器工厂的 headless 别名。

创建复用现有查询服务的 headless 控制器。

## Type Parameters

| Type Parameter                          | Default type                        |
| --------------------------------------- | ----------------------------------- |
| <a id="type-parameter-__typet"></a> `T` | `Record`&lt;`string`, `unknown`&gt; |

## Parameters

| Parameter  | Type                                                                                                    |
| ---------- | ------------------------------------------------------------------------------------------------------- |
| `options?` | [`QueryBuilderControllerOptions`](/api/rx-model/interfaces/QueryBuilderControllerOptions.md)&lt;`T`&gt; |

## Returns

[`QueryBuilderController`](/api/rx-model/classes/QueryBuilderController.md)&lt;`T`&gt;
