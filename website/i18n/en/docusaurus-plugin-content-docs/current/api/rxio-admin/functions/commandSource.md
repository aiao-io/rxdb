# commandSource()

```ts
function commandSource(commands): PaletteSource;
```

Defined in: [shell/builtins.ts:88](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/shell/builtins.ts#L88)

命令来源。

## Parameters

| Parameter  | Type                                                                          | Description                                      |
| ---------- | ----------------------------------------------------------------------------- | ------------------------------------------------ |
| `commands` | () => readonly [`ShellCommand`](/api/rxio-admin/interfaces/ShellCommand.md)[] | 命令读取函数，每次打开面板时重新读取以跟随语言。 |

## Returns

[`PaletteSource`](/api/rxio-admin/interfaces/PaletteSource.md)

同步来源。
