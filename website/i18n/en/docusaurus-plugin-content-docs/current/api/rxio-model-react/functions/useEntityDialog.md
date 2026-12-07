# useEntityDialog()

```ts
function useEntityDialog<TResult, TData>(options?): UseEntityDialogResult<TResult, TData>;
```

Defined in: [rxio-model-react/src/headless.ts:138](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model-react/src/headless.ts#L138)

React 对话框生命周期绑定。

## Type Parameters

| Type Parameter                                | Default type |
| --------------------------------------------- | ------------ |
| <a id="type-parameter-tresult"></a> `TResult` | `unknown`    |
| <a id="type-parameter-tdata"></a> `TData`     | `unknown`    |

## Parameters

| Parameter  | Type                                                                                                                |
| ---------- | ------------------------------------------------------------------------------------------------------------------- |
| `options?` | [`EntityDialogControllerOptions`](/api/rxio-model-react/interfaces/EntityDialogControllerOptions.md)&lt;`TData`&gt; |

## Returns

[`UseEntityDialogResult`](/api/rxio-model-react/interfaces/UseEntityDialogResult.md)&lt;`TResult`, `TData`&gt;
