# createEntityDialogController()

```ts
function createEntityDialogController<TResult, TData>(options?): EntityDialogController<TResult, TData>;
```

Defined in: [rxio-model/dist/entity-dialog/headless.d.ts:38](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-dialog/headless.d.ts#L38)

创建独立于具体弹窗实现的生命周期控制器。

## Type Parameters

| Type Parameter                                | Default type |
| --------------------------------------------- | ------------ |
| <a id="type-parameter-tresult"></a> `TResult` | `unknown`    |
| <a id="type-parameter-tdata"></a> `TData`     | `unknown`    |

## Parameters

| Parameter  | Type                                                                                                                  |
| ---------- | --------------------------------------------------------------------------------------------------------------------- |
| `options?` | [`EntityDialogControllerOptions`](/api/rxio-model-angular/interfaces/EntityDialogControllerOptions.md)&lt;`TData`&gt; |

## Returns

[`EntityDialogController`](/api/rxio-model-angular/classes/EntityDialogController.md)&lt;`TResult`, `TData`&gt;
