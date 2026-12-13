# injectQueryBuilderHeadless

```ts
const injectQueryBuilderHeadless: <T>(options) => InjectQueryBuilderReturn<T> = injectQueryBuilder;
```

Defined in: [rx-model-angular/src/headless/bindings.ts:118](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-model-angular/src/headless/bindings.ts#L118)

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
