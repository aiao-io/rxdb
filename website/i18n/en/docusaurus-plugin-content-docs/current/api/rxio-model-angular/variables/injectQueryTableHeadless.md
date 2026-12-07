# injectQueryTableHeadless

```ts
const injectQueryTableHeadless: <T>(options) => InjectQueryTableReturn<T> = injectQueryTable;
```

Defined in: [rxio-model-angular/src/headless/bindings.ts:199](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/headless/bindings.ts#L199)

injectQueryTableHeadless 的等价命名别名。

注入响应式查询表格控制器；输入同步规则与 `injectEntityList` 相同。

## Type Parameters

| Type Parameter                                                                                                               | Default type                                                               |
| ---------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| <a id="type-parameter-__typet"></a> `T` _extends_ [`EntityInstance`](/api/rxio-model-angular/type-aliases/EntityInstance.md) | [`EntityInstance`](/api/rxio-model-angular/type-aliases/EntityInstance.md) |

## Parameters

| Parameter  | Type                                                                                                                                                                                                            |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `options?` | [`AngularHeadlessOptions`](/api/rxio-model-angular/type-aliases/AngularHeadlessOptions.md)&lt;[`QueryTableControllerOptions`](/api/rxio-model-angular/interfaces/QueryTableControllerOptions.md)&lt;`T`&gt;&gt; |

## Returns

[`InjectQueryTableReturn`](/api/rxio-model-angular/interfaces/InjectQueryTableReturn.md)&lt;`T`&gt;
