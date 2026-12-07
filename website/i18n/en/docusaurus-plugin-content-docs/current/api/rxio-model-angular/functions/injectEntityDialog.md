# injectEntityDialog()

```ts
function injectEntityDialog<TResult, TData>(options?): InjectEntityDialogReturn<TResult, TData>;
```

Defined in: [rxio-model-angular/src/headless/bindings.ts:174](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-angular/src/headless/bindings.ts#L174)

注入响应式对话框生命周期控制器。

## Type Parameters

| Type Parameter                                | Default type |
| --------------------------------------------- | ------------ |
| <a id="type-parameter-tresult"></a> `TResult` | `unknown`    |
| <a id="type-parameter-tdata"></a> `TData`     | `unknown`    |

## Parameters

| Parameter  | Type                                                                                                                                                                                                                    |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `options?` | [`AngularHeadlessOptions`](/api/rxio-model-angular/type-aliases/AngularHeadlessOptions.md)&lt;[`EntityDialogControllerOptions`](/api/rxio-model-angular/interfaces/EntityDialogControllerOptions.md)&lt;`TData`&gt;&gt; |

## Returns

[`InjectEntityDialogReturn`](/api/rxio-model-angular/interfaces/InjectEntityDialogReturn.md)&lt;`TResult`, `TData`&gt;
