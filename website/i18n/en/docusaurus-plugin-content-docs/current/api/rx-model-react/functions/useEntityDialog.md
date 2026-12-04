# useEntityDialog()

```ts
function useEntityDialog<TResult, TData>(options?): UseEntityDialogResult<TResult, TData>;
```

Defined in: [rx-model-react/src/headless.ts:138](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model-react/src/headless.ts#L138)

React 对话框生命周期绑定。

## Type Parameters

| Type Parameter                                | Default type |
| --------------------------------------------- | ------------ |
| <a id="type-parameter-tresult"></a> `TResult` | `unknown`    |
| <a id="type-parameter-tdata"></a> `TData`     | `unknown`    |

## Parameters

| Parameter  | Type                                                                                                              |
| ---------- | ----------------------------------------------------------------------------------------------------------------- |
| `options?` | [`EntityDialogControllerOptions`](/api/rx-model-react/interfaces/EntityDialogControllerOptions.md)&lt;`TData`&gt; |

## Returns

[`UseEntityDialogResult`](/api/rx-model-react/interfaces/UseEntityDialogResult.md)&lt;`TResult`, `TData`&gt;
