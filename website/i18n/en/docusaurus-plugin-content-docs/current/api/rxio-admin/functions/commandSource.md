# commandSource()

```ts
function commandSource(commands): PaletteSource;
```

Defined in: [shell/builtins.ts:88](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/shell/builtins.ts#L88)

命令来源。

## Parameters

| Parameter  | Type                                                                          | Description                                      |
| ---------- | ----------------------------------------------------------------------------- | ------------------------------------------------ |
| `commands` | () => readonly [`ShellCommand`](/api/rxio-admin/interfaces/ShellCommand.md)[] | 命令读取函数，每次打开面板时重新读取以跟随语言。 |

## Returns

[`PaletteSource`](/api/rxio-admin/interfaces/PaletteSource.md)

同步来源。
