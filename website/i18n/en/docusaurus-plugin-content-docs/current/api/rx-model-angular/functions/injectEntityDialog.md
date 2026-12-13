# injectEntityDialog()

```ts
function injectEntityDialog<TResult, TData>(options?): InjectEntityDialogReturn<TResult, TData>;
```

Defined in: [packages/rx-model-angular/src/headless/bindings.ts:174](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model-angular/src/headless/bindings.ts#L174)

注入响应式对话框生命周期控制器。

## Type Parameters

| Type Parameter                                | Default type |
| --------------------------------------------- | ------------ |
| <a id="type-parameter-tresult"></a> `TResult` | `unknown`    |
| <a id="type-parameter-tdata"></a> `TData`     | `unknown`    |

## Parameters

| Parameter  | Type                                                                                                                                                                                                                |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `options?` | [`AngularHeadlessOptions`](/api/rx-model-angular/type-aliases/AngularHeadlessOptions.md)&lt;[`EntityDialogControllerOptions`](/api/rx-model-angular/interfaces/EntityDialogControllerOptions.md)&lt;`TData`&gt;&gt; |

## Returns

[`InjectEntityDialogReturn`](/api/rx-model-angular/interfaces/InjectEntityDialogReturn.md)&lt;`TResult`, `TData`&gt;
