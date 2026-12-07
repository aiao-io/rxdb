# injectEntityDialogHeadless

```ts
const injectEntityDialogHeadless: <TResult, TData>(options) => InjectEntityDialogReturn<TResult, TData> =
  injectEntityDialog;
```

Defined in: [rxio-model-angular/src/headless/bindings.ts:184](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-angular/src/headless/bindings.ts#L184)

injectEntityDialogHeadless 的等价命名别名。

注入响应式对话框生命周期控制器。

## Type Parameters

| Type Parameter                                      | Default type |
| --------------------------------------------------- | ------------ |
| <a id="type-parameter-__typetresult"></a> `TResult` | `unknown`    |
| <a id="type-parameter-__typetdata"></a> `TData`     | `unknown`    |

## Parameters

| Parameter  | Type                                                                                                                                                                                                                    |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `options?` | [`AngularHeadlessOptions`](/api/rxio-model-angular/type-aliases/AngularHeadlessOptions.md)&lt;[`EntityDialogControllerOptions`](/api/rxio-model-angular/interfaces/EntityDialogControllerOptions.md)&lt;`TData`&gt;&gt; |

## Returns

[`InjectEntityDialogReturn`](/api/rxio-model-angular/interfaces/InjectEntityDialogReturn.md)&lt;`TResult`, `TData`&gt;
