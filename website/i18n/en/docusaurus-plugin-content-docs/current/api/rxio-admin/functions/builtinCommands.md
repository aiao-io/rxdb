# builtinCommands()

```ts
function builtinCommands<T>(shell): ShellCommand[];
```

Defined in: [shell/builtins.ts:34](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/shell/builtins.ts#L34)

外壳内置的命令面板命令。

## Type Parameters

| Type Parameter                    |
| --------------------------------- |
| <a id="type-parameter-t"></a> `T` |

## Parameters

| Parameter | Type                                                                | Description |
| --------- | ------------------------------------------------------------------- | ----------- |
| `shell`   | [`AdminShell`](/api/rxio-admin/interfaces/AdminShell.md)&lt;`T`&gt; | 外壳。      |

## Returns

[`ShellCommand`](/api/rxio-admin/interfaces/ShellCommand.md)[]

命令列表（文案按当前语言翻译）。
