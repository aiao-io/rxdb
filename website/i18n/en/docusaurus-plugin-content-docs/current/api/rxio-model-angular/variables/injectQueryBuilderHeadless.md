# injectQueryBuilderHeadless

```ts
const injectQueryBuilderHeadless: <T>(options) => InjectQueryBuilderReturn<T> = injectQueryBuilder;
```

Defined in: [rxio-model-angular/src/headless/bindings.ts:118](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/headless/bindings.ts#L118)

injectQueryBuilderHeadless 的等价命名别名。

注入响应式查询构建器控制器。

## Type Parameters

| Type Parameter                          | Default type                        |
| --------------------------------------- | ----------------------------------- |
| <a id="type-parameter-__typet"></a> `T` | `Record`&lt;`string`, `unknown`&gt; |

## Parameters

| Parameter  | Type                                                                                                                                                                                                                |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `options?` | [`AngularHeadlessOptions`](/api/rxio-model-angular/type-aliases/AngularHeadlessOptions.md)&lt;[`QueryBuilderControllerOptions`](/api/rxio-model-angular/interfaces/QueryBuilderControllerOptions.md)&lt;`T`&gt;&gt; |

## Returns

[`InjectQueryBuilderReturn`](/api/rxio-model-angular/interfaces/InjectQueryBuilderReturn.md)&lt;`T`&gt;
