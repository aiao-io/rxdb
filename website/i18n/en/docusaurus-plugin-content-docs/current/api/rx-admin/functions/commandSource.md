# commandSource()

```ts
function commandSource(commands): PaletteSource;
```

Defined in: [rx-admin/src/shell/builtins.ts:88](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/shell/builtins.ts#L88)

命令来源。

## Parameters

| Parameter  | Type                                                                        | Description                                      |
| ---------- | --------------------------------------------------------------------------- | ------------------------------------------------ |
| `commands` | () => readonly [`ShellCommand`](/api/rx-admin/interfaces/ShellCommand.md)[] | 命令读取函数，每次打开面板时重新读取以跟随语言。 |

## Returns

[`PaletteSource`](/api/rx-admin/interfaces/PaletteSource.md)

同步来源。
