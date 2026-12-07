# createEntityDialogHeadless

```ts
const createEntityDialogHeadless: <TResult, TData>(options) => EntityDialogController<TResult, TData> =
  createEntityDialogController;
```

Defined in: [rxio-model/src/entity-dialog/headless.ts:107](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-dialog/headless.ts#L107)

对话框控制器工厂的 headless 别名。

创建独立于具体弹窗实现的生命周期控制器。

## Type Parameters

| Type Parameter                                      | Default type |
| --------------------------------------------------- | ------------ |
| <a id="type-parameter-__typetresult"></a> `TResult` | `unknown`    |
| <a id="type-parameter-__typetdata"></a> `TData`     | `unknown`    |

## Parameters

| Parameter  | Type                                                                                                          |
| ---------- | ------------------------------------------------------------------------------------------------------------- |
| `options?` | [`EntityDialogControllerOptions`](/api/rxio-model/interfaces/EntityDialogControllerOptions.md)&lt;`TData`&gt; |

## Returns

[`EntityDialogController`](/api/rxio-model/classes/EntityDialogController.md)&lt;`TResult`, `TData`&gt;
