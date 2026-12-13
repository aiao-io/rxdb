# builtinCommands()

```ts
function builtinCommands<T>(shell): ShellCommand[];
```

Defined in: [rx-admin/src/shell/builtins.ts:34](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-admin/src/shell/builtins.ts#L34)

外壳内置的命令面板命令。

## Type Parameters

| Type Parameter                    |
| --------------------------------- |
| <a id="type-parameter-t"></a> `T` |

## Parameters

| Parameter | Type                                                              | Description |
| --------- | ----------------------------------------------------------------- | ----------- |
| `shell`   | [`AdminShell`](/api/rx-admin/interfaces/AdminShell.md)&lt;`T`&gt; | 外壳。      |

## Returns

[`ShellCommand`](/api/rx-admin/interfaces/ShellCommand.md)[]

命令列表（文案按当前语言翻译）。
