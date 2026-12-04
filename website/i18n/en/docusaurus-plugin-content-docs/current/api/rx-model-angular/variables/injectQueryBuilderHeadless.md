# injectQueryBuilderHeadless

```ts
const injectQueryBuilderHeadless: <T>(options) => InjectQueryBuilderReturn<T> = injectQueryBuilder;
```

Defined in: [rx-model-angular/src/headless/bindings.ts:118](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model-angular/src/headless/bindings.ts#L118)

injectQueryBuilderHeadless 的等价命名别名。

注入响应式查询构建器控制器。

## Type Parameters

| Type Parameter                          | Default type                        |
| --------------------------------------- | ----------------------------------- |
| <a id="type-parameter-__typet"></a> `T` | `Record`&lt;`string`, `unknown`&gt; |

## Parameters

| Parameter  | Type                                                                                                                                                                                                            |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `options?` | [`AngularHeadlessOptions`](/api/rx-model-angular/type-aliases/AngularHeadlessOptions.md)&lt;[`QueryBuilderControllerOptions`](/api/rx-model-angular/interfaces/QueryBuilderControllerOptions.md)&lt;`T`&gt;&gt; |

## Returns

[`InjectQueryBuilderReturn`](/api/rx-model-angular/interfaces/InjectQueryBuilderReturn.md)&lt;`T`&gt;
