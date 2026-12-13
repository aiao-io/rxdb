# useEntityDialog()

```ts
function useEntityDialog<TResult, TData>(options?): UseEntityDialogResult<TResult, TData>;
```

Defined in: [packages/rx-model-react/src/headless.ts:138](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model-react/src/headless.ts#L138)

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
