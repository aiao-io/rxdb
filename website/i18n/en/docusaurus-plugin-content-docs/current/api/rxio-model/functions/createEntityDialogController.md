# createEntityDialogController()

```ts
function createEntityDialogController<TResult, TData>(options?): EntityDialogController<TResult, TData>;
```

Defined in: [rxio-model/src/entity-dialog/headless.ts:101](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-dialog/headless.ts#L101)

创建独立于具体弹窗实现的生命周期控制器。

## Type Parameters

| Type Parameter                                | Default type |
| --------------------------------------------- | ------------ |
| <a id="type-parameter-tresult"></a> `TResult` | `unknown`    |
| <a id="type-parameter-tdata"></a> `TData`     | `unknown`    |

## Parameters

| Parameter  | Type                                                                                                          |
| ---------- | ------------------------------------------------------------------------------------------------------------- |
| `options?` | [`EntityDialogControllerOptions`](/api/rxio-model/interfaces/EntityDialogControllerOptions.md)&lt;`TData`&gt; |

## Returns

[`EntityDialogController`](/api/rxio-model/classes/EntityDialogController.md)&lt;`TResult`, `TData`&gt;
