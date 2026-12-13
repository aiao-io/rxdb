# injectQueryTable()

```ts
function injectQueryTable<T>(options?): InjectQueryTableReturn<T>;
```

Defined in: [rx-model-angular/src/headless/bindings.ts:193](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-model-angular/src/headless/bindings.ts#L193)

注入响应式查询表格控制器；输入同步规则与 `injectEntityList` 相同。

## Type Parameters

| Type Parameter                                                                                                       | Default type                                                             |
| -------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityInstance`](/api/rx-model-angular/type-aliases/EntityInstance.md) | [`EntityInstance`](/api/rx-model-angular/type-aliases/EntityInstance.md) |

## Parameters

| Parameter  | Type                                                                                                                                                                                                        |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `options?` | [`AngularHeadlessOptions`](/api/rx-model-angular/type-aliases/AngularHeadlessOptions.md)&lt;[`QueryTableControllerOptions`](/api/rx-model-angular/interfaces/QueryTableControllerOptions.md)&lt;`T`&gt;&gt; |

## Returns

[`InjectQueryTableReturn`](/api/rx-model-angular/interfaces/InjectQueryTableReturn.md)&lt;`T`&gt;
