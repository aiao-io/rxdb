# registerBuiltinShortcuts()

```ts
function registerBuiltinShortcuts<T>(shell): () => void;
```

Defined in: [shell/builtins.ts:15](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/shell/builtins.ts#L15)

注册外壳内置快捷键。锁屏时全部不响应。

## Type Parameters

| Type Parameter                    |
| --------------------------------- |
| <a id="type-parameter-t"></a> `T` |

## Parameters

| Parameter | Type                                                                | Description |
| --------- | ------------------------------------------------------------------- | ----------- |
| `shell`   | [`AdminShell`](/api/rxio-admin/interfaces/AdminShell.md)&lt;`T`&gt; | 外壳。      |

## Returns

注销全部内置快捷键的函数。

() => `void`
