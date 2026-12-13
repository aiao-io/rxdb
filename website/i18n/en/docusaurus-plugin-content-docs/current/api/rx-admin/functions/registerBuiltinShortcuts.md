# registerBuiltinShortcuts()

```ts
function registerBuiltinShortcuts<T>(shell): () => void;
```

Defined in: [rx-admin/src/shell/builtins.ts:15](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-admin/src/shell/builtins.ts#L15)

注册外壳内置快捷键。锁屏时全部不响应。

## Type Parameters

| Type Parameter                    |
| --------------------------------- |
| <a id="type-parameter-t"></a> `T` |

## Parameters

| Parameter | Type                                                              | Description |
| --------- | ----------------------------------------------------------------- | ----------- |
| `shell`   | [`AdminShell`](/api/rx-admin/interfaces/AdminShell.md)&lt;`T`&gt; | 外壳。      |

## Returns

注销全部内置快捷键的函数。

() => `void`
